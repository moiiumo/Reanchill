/**
 * Cloudflare R2 Media Storage & Streaming API for Reanchill (เรียนชิว ติวเพลิน)
 *
 * รองรับครบวงจร:
 * - GET  /api/media/status           -> ตรวจสถานะ R2 Bucket Binding
 * - POST /api/media/upload           -> อัปโหลดไฟล์ขนาดเล็ก/กลาง (สลิป, รูปปก, PDF, คลิปสั้น <= 50MB)
 * - POST|PUT /api/media/multipart    -> อัปโหลดวิดีโอคอร์สขนาดใหญ่ (100MB - 5GB+) แบบแบ่ง Chunk 8MB (R2 Multipart)
 * - POST /api/media/sign             -> ออกลิงก์ HMAC-SHA256 แบบมีวันหมดอายุ (เมื่อตั้ง MEDIA_SIGNING_SECRET)
 * - GET|HEAD /api/media/<key>        -> สตรีมวิดีโอรองรับ HTTP Range (206 Partial Content กรอเวลาได้ลื่น) + เสิร์ฟ PDF/สลิป
 * - DELETE /api/media/<key>          -> ลบไฟล์จาก R2 (ต้องมี Upload Key เมื่อตั้ง MEDIA_UPLOAD_SECRET)
 */

const ALLOWED_CATEGORIES = new Set(['videos', 'previews', 'slips', 'books', 'docs']);
const PRIVATE_CATEGORIES = new Set(['videos', 'slips']);
const ADMIN_ONLY_CATEGORIES = new Set(['videos', 'previews', 'books', 'docs']);

const CATEGORY_MIME_PREFIXES = {
  videos: ['video/'],
  previews: ['video/'],
  slips: ['image/'],
  books: ['application/pdf', 'image/'],
  docs: ['application/pdf', 'image/'],
};

const CATEGORY_SINGLE_MAX_BYTES = {
  videos: 95 * 1024 * 1024,
  previews: 95 * 1024 * 1024,
  slips: 10 * 1024 * 1024,
  books: 50 * 1024 * 1024,
  docs: 25 * 1024 * 1024,
};

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function sanitizeSegment(str, fallback = 'file') {
  const cleaned = String(str || '')
    .normalize('NFKC')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 80);
  return cleaned || fallback;
}

function encodeR2KeyForUrl(key) {
  return String(key || '')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function decodeR2KeyFromPath(pathname) {
  const raw = pathname.replace(/^\/api\/media\/+/, '');
  if (!raw || raw.includes('..')) return '';
  try {
    const decoded = raw
      .split('/')
      .map((seg) => decodeURIComponent(seg))
      .join('/');
    if (decoded.includes('..') || decoded.startsWith('/')) return '';
    return decoded;
  } catch (_) {
    return '';
  }
}

function getCategoryFromKey(key) {
  const first = String(key || '').split('/')[0];
  return ALLOWED_CATEGORIES.has(first) ? first : '';
}

function isAllowedMime(category, contentType) {
  const ct = String(contentType || '').toLowerCase().split(';')[0].trim();
  const allowed = CATEGORY_MIME_PREFIXES[category];
  if (!allowed) return false;
  if (!ct || ct === 'application/octet-stream') return true;
  return allowed.some((prefix) => ct === prefix || ct.startsWith(prefix));
}

function buildObjectKey(category, entityId, filename) {
  const safeCat = ALLOWED_CATEGORIES.has(category) ? category : 'docs';
  const safeEntity = sanitizeSegment(entityId || 'general', 'general');
  const safeFile = sanitizeSegment(filename || 'upload.bin', 'upload.bin');
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${safeCat}/${safeEntity}/${stamp}-${rand}-${safeFile}`;
}

function verifyAdminUploadAuth(request, env, category) {
  if (!ADMIN_ONLY_CATEGORIES.has(category)) return true;
  const expected = (env.MEDIA_UPLOAD_SECRET || '').trim();
  if (!expected) return true;
  const provided = (
    request.headers.get('X-Reanchill-Upload-Key') ||
    request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ||
    ''
  ).trim();
  return provided.length > 0 && provided === expected;
}

async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function createSignedMediaPath(key, env, ttlSeconds = 14400) {
  const basePath = `/api/media/${encodeR2KeyForUrl(key)}`;
  const secret = (env.MEDIA_SIGNING_SECRET || '').trim();
  if (!secret) return basePath;
  const exp = Math.floor(Date.now() / 1000) + Math.max(60, Math.min(86400, Number(ttlSeconds || 14400)));
  const sig = await hmacHex(secret, `${key}:${exp}`);
  return `${basePath}?exp=${exp}&sig=${sig}`;
}

async function verifySignedMediaRequest(key, url, env) {
  const secret = (env.MEDIA_SIGNING_SECRET || '').trim();
  if (!secret) return true;
  const category = getCategoryFromKey(key);
  if (!PRIVATE_CATEGORIES.has(category)) return true;

  const exp = Number(url.searchParams.get('exp') || 0);
  const sig = String(url.searchParams.get('sig') || '').trim().toLowerCase();
  if (!exp || !sig || exp < Math.floor(Date.now() / 1000)) return false;

  const expected = await hmacHex(secret, `${key}:${exp}`);
  if (sig.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

function parseHttpRange(rangeHeader, totalSize) {
  if (!rangeHeader || !rangeHeader.startsWith('bytes=')) return null;
  const spec = rangeHeader.slice(6).split(',')[0].trim();
  const [startStr, endStr] = spec.split('-');
  if (startStr === '' && endStr !== '') {
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) return { invalid: true };
    const start = Math.max(0, totalSize - suffix);
    return { start, end: totalSize - 1, length: totalSize - start };
  }
  const start = Number(startStr);
  const end = endStr === '' ? totalSize - 1 : Math.min(totalSize - 1, Number(endStr));
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= totalSize) {
    return { invalid: true };
  }
  return { start, end, length: end - start + 1 };
}

export async function handleMediaRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const method = request.method.toUpperCase();
  const bucket = env && env.MEDIA_BUCKET;

  if (path === '/api/media/status' && method === 'GET') {
    return jsonResponse({
      ok: true,
      r2Configured: Boolean(bucket && typeof bucket.put === 'function'),
      requiresUploadKey: Boolean((env.MEDIA_UPLOAD_SECRET || '').trim()),
      signedUrlsEnabled: Boolean((env.MEDIA_SIGNING_SECRET || '').trim()),
      allowedCategories: Array.from(ALLOWED_CATEGORIES),
    });
  }

  if (!bucket || typeof bucket.put !== 'function') {
    return jsonResponse(
      {
        ok: false,
        error: 'Cloudflare R2 binding (MEDIA_BUCKET) ยังไม่ถูกเชื่อมต่อ กรุณาสร้าง R2 bucket ชื่อ reanchill-media ใน Cloudflare Dashboard',
      },
      503
    );
  }

  // 1. Direct Single-Shot Upload: POST /api/media/upload
  if (path === '/api/media/upload' && method === 'POST') {
    try {
      const ct = (request.headers.get('content-type') || '').toLowerCase();
      let category = 'docs';
      let entityId = 'general';
      let filename = 'upload.bin';
      let fileContentType = 'application/octet-stream';
      let fileBody = null;
      let fileSize = 0;

      if (ct.includes('multipart/form-data')) {
        const form = await request.formData();
        const file = form.get('file');
        if (!file || typeof file === 'string') {
          return jsonResponse({ ok: false, error: 'ไม่พบไฟล์ที่แนบมาในฟิลด์ file' }, 400);
        }
        category = String(form.get('category') || 'docs').trim().toLowerCase();
        entityId = String(form.get('entityId') || 'general').trim();
        filename = file.name || 'upload.bin';
        fileContentType = file.type || 'application/octet-stream';
        fileSize = file.size || 0;
        fileBody = file.stream();
      } else {
        category = String(url.searchParams.get('category') || 'docs').trim().toLowerCase();
        entityId = String(url.searchParams.get('entityId') || 'general').trim();
        filename = String(url.searchParams.get('filename') || 'upload.bin').trim();
        fileContentType = ct || 'application/octet-stream';
        fileSize = Number(request.headers.get('content-length') || 0);
        fileBody = request.body;
      }

      if (!ALLOWED_CATEGORIES.has(category)) {
        return jsonResponse({ ok: false, error: `หมวดหมู่ไฟล์ไม่ถูกต้อง (${category})` }, 400);
      }
      if (!verifyAdminUploadAuth(request, env, category)) {
        return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์อัปโหลด กรุณาระบุ Upload Key ที่ถูกต้อง' }, 401);
      }
      if (!isAllowedMime(category, fileContentType)) {
        return jsonResponse({ ok: false, error: `ชนิดไฟล์ ${fileContentType} ไม่รองรับสำหรับหมวด ${category}` }, 400);
      }
      const maxBytes = CATEGORY_SINGLE_MAX_BYTES[category] || 50 * 1024 * 1024;
      if (fileSize > maxBytes) {
        return jsonResponse(
          { ok: false, error: `ไฟล์ใหญ่เกินขนาด single upload (${Math.round(maxBytes / 1024 / 1024)} MB) กรุณาใช้ Multipart Upload` },
          413
        );
      }

      const key = buildObjectKey(category, entityId, filename);
      const putRes = await bucket.put(key, fileBody, {
        httpMetadata: {
          contentType: fileContentType,
        },
        customMetadata: {
          category,
          entityId: sanitizeSegment(entityId, 'general'),
          originalName: String(filename || '').slice(0, 140),
          uploadedAt: new Date().toISOString(),
        },
      });

      const signedOrPlainUrl = await createSignedMediaPath(key, env, 14400);
      return jsonResponse({
        ok: true,
        key,
        etag: putRes ? putRes.etag : '',
        size: putRes ? putRes.size : fileSize,
        contentType: fileContentType,
        url: `/api/media/${encodeR2KeyForUrl(key)}`,
        signedUrl: signedOrPlainUrl,
      });
    } catch (err) {
      console.error(JSON.stringify({ event: 'r2_upload_error', message: String(err && err.message ? err.message : err) }));
      return jsonResponse({ ok: false, error: `อัปโหลดเข้า R2 ไม่สำเร็จ: ${err.message || err}` }, 500);
    }
  }

  // 2. Chunked Multipart Upload for Large Course Videos (100MB - 5GB+): /api/media/multipart
  if (path === '/api/media/multipart' && (method === 'POST' || method === 'PUT')) {
    const action = String(url.searchParams.get('action') || '').trim().toLowerCase();

    try {
      if (action === 'create' && method === 'POST') {
        const body = await request.json();
        const category = String(body.category || 'videos').trim().toLowerCase();
        const entityId = String(body.entityId || 'course').trim();
        const filename = String(body.filename || 'lecture.mp4').trim();
        const contentType = String(body.contentType || 'video/mp4').trim();

        if (!ALLOWED_CATEGORIES.has(category)) {
          return jsonResponse({ ok: false, error: 'หมวดหมู่ไฟล์ไม่ถูกต้อง' }, 400);
        }
        if (!verifyAdminUploadAuth(request, env, category)) {
          return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์อัปโหลด กรุณาระบุ Upload Key ที่ถูกต้อง' }, 401);
        }
        if (!isAllowedMime(category, contentType)) {
          return jsonResponse({ ok: false, error: `ชนิดไฟล์ ${contentType} ไม่รองรับสำหรับหมวด ${category}` }, 400);
        }

        const key = buildObjectKey(category, entityId, filename);
        const mp = await bucket.createMultipartUpload(key, {
          httpMetadata: { contentType },
          customMetadata: {
            category,
            entityId: sanitizeSegment(entityId, 'course'),
            originalName: filename.slice(0, 140),
            uploadedAt: new Date().toISOString(),
          },
        });
        return jsonResponse({ ok: true, key: mp.key, uploadId: mp.uploadId });
      }

      if (action === 'part' && method === 'PUT') {
        const key = String(url.searchParams.get('key') || '').trim();
        const uploadId = String(url.searchParams.get('uploadId') || '').trim();
        const partNumber = Number(url.searchParams.get('partNumber') || 0);
        const category = getCategoryFromKey(key);

        if (!key || !uploadId || !Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000 || !category) {
          return jsonResponse({ ok: false, error: 'พารามิเตอร์ multipart part ไม่ครบหรือไม่ถูกต้อง' }, 400);
        }
        if (!verifyAdminUploadAuth(request, env, category)) {
          return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์อัปโหลด' }, 401);
        }

        const mp = bucket.resumeMultipartUpload(key, uploadId);
        const uploadedPart = await mp.uploadPart(partNumber, request.body);
        return jsonResponse({
          ok: true,
          partNumber: uploadedPart.partNumber,
          etag: uploadedPart.etag,
        });
      }

      if (action === 'complete' && method === 'POST') {
        const body = await request.json();
        const key = String(body.key || '').trim();
        const uploadId = String(body.uploadId || '').trim();
        const parts = Array.isArray(body.parts) ? body.parts : [];
        const category = getCategoryFromKey(key);

        if (!key || !uploadId || !parts.length || !category) {
          return jsonResponse({ ok: false, error: 'ข้อมูล complete multipart ไม่ครบถ้วน' }, 400);
        }
        if (!verifyAdminUploadAuth(request, env, category)) {
          return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์อัปโหลด' }, 401);
        }

        const mp = bucket.resumeMultipartUpload(key, uploadId);
        const obj = await mp.complete(parts);
        const signedOrPlainUrl = await createSignedMediaPath(key, env, 14400);
        return jsonResponse({
          ok: true,
          key,
          etag: obj ? obj.etag : '',
          size: obj ? obj.size : 0,
          url: `/api/media/${encodeR2KeyForUrl(key)}`,
          signedUrl: signedOrPlainUrl,
        });
      }

      if (action === 'abort' && method === 'POST') {
        const body = await request.json();
        const key = String(body.key || '').trim();
        const uploadId = String(body.uploadId || '').trim();
        const category = getCategoryFromKey(key);
        if (!key || !uploadId || !category) {
          return jsonResponse({ ok: false, error: 'ข้อมูล abort multipart ไม่ครบถ้วน' }, 400);
        }
        if (!verifyAdminUploadAuth(request, env, category)) {
          return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์ยกเลิกอัปโหลด' }, 401);
        }
        const mp = bucket.resumeMultipartUpload(key, uploadId);
        await mp.abort();
        return jsonResponse({ ok: true, aborted: true });
      }

      return jsonResponse({ ok: false, error: `ไม่รองรับ action: ${action}` }, 400);
    } catch (err) {
      console.error(JSON.stringify({ event: 'r2_multipart_error', action, message: String(err && err.message ? err.message : err) }));
      return jsonResponse({ ok: false, error: `Multipart upload ผิดพลาด: ${err.message || err}` }, 500);
    }
  }

  // 3. Issue Time-Limited Signed URL: POST /api/media/sign
  if (path === '/api/media/sign' && method === 'POST') {
    try {
      const body = await request.json();
      let key = String(body.key || '').trim();
      if (!key && body.url) {
        try {
          const parsed = new URL(body.url, url.origin);
          key = decodeR2KeyFromPath(parsed.pathname);
        } catch (_) {}
      }
      const category = getCategoryFromKey(key);
      if (!key || !category) {
        return jsonResponse({ ok: false, error: 'ไม่พบ key ไฟล์ที่ถูกต้อง' }, 400);
      }
      const ttl = Number(body.ttlSeconds || 14400);
      const signedUrl = await createSignedMediaPath(key, env, ttl);
      return jsonResponse({ ok: true, key, url: signedUrl, ttlSeconds: ttl });
    } catch (err) {
      return jsonResponse({ ok: false, error: String(err.message || err) }, 400);
    }
  }

  // 4. Stream / Serve / Delete Object: GET | HEAD | DELETE /api/media/<key>
  const key = decodeR2KeyFromPath(path);
  const category = getCategoryFromKey(key);
  if (!key || !category) {
    return jsonResponse({ ok: false, error: 'ไม่พบไฟล์ที่ร้องขอ' }, 404);
  }

  if (method === 'DELETE') {
    if (!verifyAdminUploadAuth(request, env, category)) {
      return jsonResponse({ ok: false, error: 'ไม่มีสิทธิ์ลบไฟล์' }, 401);
    }
    await bucket.delete(key);
    return jsonResponse({ ok: true, deleted: key });
  }

  if (method === 'GET' || method === 'HEAD') {
    const allowed = await verifySignedMediaRequest(key, url, env);
    if (!allowed) {
      return jsonResponse({ ok: false, error: 'ลิงก์วิดีโอ/ไฟล์หมดอายุหรือไม่มีสิทธิ์เข้าถึง' }, 403);
    }

    const headObj = await bucket.head(key);
    if (!headObj) {
      return new Response('Object Not Found', { status: 404 });
    }

    const isPrivate = PRIVATE_CATEGORIES.has(category);
    const baseHeaders = new Headers();
    headObj.writeHttpMetadata(baseHeaders);
    baseHeaders.set('etag', headObj.httpEtag);
    baseHeaders.set('Accept-Ranges', 'bytes');
    baseHeaders.set(
      'Cache-Control',
      isPrivate ? 'private, no-store' : 'public, max-age=86400'
    );
    if (category === 'videos' || category === 'previews') {
      baseHeaders.set('Content-Disposition', 'inline');
    }

    const rangeHeader = request.headers.get('Range');
    if (method === 'HEAD') {
      baseHeaders.set('Content-Length', String(headObj.size));
      return new Response(null, { status: 200, headers: baseHeaders });
    }

    if (rangeHeader) {
      const parsed = parseHttpRange(rangeHeader, headObj.size);
      if (parsed && parsed.invalid) {
        baseHeaders.set('Content-Range', `bytes */${headObj.size}`);
        return new Response('Range Not Satisfiable', { status: 416, headers: baseHeaders });
      }
      if (parsed) {
        const rangedObj = await bucket.get(key, {
          range: { offset: parsed.start, length: parsed.length },
        });
        if (!rangedObj || !rangedObj.body) {
          return new Response('Object Not Found', { status: 404 });
        }
        baseHeaders.set('Content-Range', `bytes ${parsed.start}-${parsed.end}/${headObj.size}`);
        baseHeaders.set('Content-Length', String(parsed.length));
        return new Response(rangedObj.body, { status: 206, headers: baseHeaders });
      }
    }

    const fullObj = await bucket.get(key);
    if (!fullObj || !fullObj.body) {
      return new Response('Object Not Found', { status: 404 });
    }
    baseHeaders.set('Content-Length', String(fullObj.size));
    return new Response(fullObj.body, { status: 200, headers: baseHeaders });
  }

  return jsonResponse({ ok: false, error: `Method ${method} not allowed` }, 405);
}
