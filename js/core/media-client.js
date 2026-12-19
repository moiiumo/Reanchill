// ==================== CLOUDFLARE R2 MEDIA CLIENT (SINGLE + CHUNKED MULTIPART VIDEO UPLOAD + SIGNED STREAMING) ====================
// เชื่อมต่อกับ Worker API (/api/media/*) อัตโนมัติเมื่อขึ้นระบบ Cloudflare Workers + R2
// และ fallback เป็น Local ObjectURL/DataURL อัตโนมัติเมื่อรันทดสอบบนเครื่อง (python -m http.server)

const ReanchillMedia = (() => {
  const MULTIPART_THRESHOLD_BYTES = 8 * 1024 * 1024; // >= 8 MB -> ใช้ R2 Multipart Upload อัตโนมัติ (รองรับไฟล์วิดีโอ 1GB+)
  const MULTIPART_CHUNK_BYTES = 8 * 1024 * 1024;     // R2 กำหนดขั้นต่ำ 5 MB ต่อ part (ยกเว้น part สุดท้าย)
  const UPLOAD_KEY_STORAGE = 'reanchill_r2_upload_key';

  function isReady() {
    return typeof REANCHILL_CONFIG !== 'undefined' && Boolean(REANCHILL_CONFIG.r2Configured);
  }

  function getUploadKey() {
    try {
      return (localStorage.getItem(UPLOAD_KEY_STORAGE) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function setUploadKey(key) {
    try {
      const clean = String(key || '').trim();
      if (clean) localStorage.setItem(UPLOAD_KEY_STORAGE, clean);
      else localStorage.removeItem(UPLOAD_KEY_STORAGE);
    } catch (_) {}
  }

  function buildAuthHeaders(extra = {}) {
    const key = getUploadKey();
    return {
      ...(key ? { 'X-Reanchill-Upload-Key': key } : {}),
      ...extra,
    };
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = (e) => resolve(e.target.result);
      r.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
      r.readAsDataURL(file);
    });
  }

  async function uploadSingle(file, { category, entityId, onProgress }) {
    const form = new FormData();
    form.append('file', file, file.name || 'upload.bin');
    form.append('category', category || 'docs');
    form.append('entityId', entityId || 'general');

    if (typeof onProgress === 'function') onProgress(20);
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      headers: buildAuthHeaders(),
      body: form,
    });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || `อัปโหลดไม่สำเร็จ (HTTP ${res.status})`);
    }
    if (typeof onProgress === 'function') onProgress(100);
    return {
      ok: true,
      mode: 'r2',
      key: data.key,
      url: data.url,
      signedUrl: data.signedUrl || data.url,
      size: data.size || file.size,
    };
  }

  async function uploadMultipart(file, { category, entityId, onProgress }) {
    const createRes = await fetch('/api/media/multipart?action=create', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        category: category || 'videos',
        entityId: entityId || 'course',
        filename: file.name || 'lecture.mp4',
        contentType: file.type || 'video/mp4',
      }),
    });
    const created = await createRes.json().catch(() => ({ ok: false, error: `HTTP ${createRes.status}` }));
    if (!createRes.ok || !created.ok) {
      throw new Error(created.error || `เริ่มต้น Multipart Upload ไม่สำเร็จ (HTTP ${createRes.status})`);
    }

    const { key, uploadId } = created;
    const totalParts = Math.ceil(file.size / MULTIPART_CHUNK_BYTES);
    const completedParts = [];

    try {
      for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
        const start = (partNumber - 1) * MULTIPART_CHUNK_BYTES;
        const end = Math.min(file.size, start + MULTIPART_CHUNK_BYTES);
        const chunk = file.slice(start, end);

        const partUrl = `/api/media/multipart?action=part&key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}&partNumber=${partNumber}`;
        const partRes = await fetch(partUrl, {
          method: 'PUT',
          headers: buildAuthHeaders({ 'Content-Type': 'application/octet-stream' }),
          body: chunk,
        });
        const partData = await partRes.json().catch(() => ({ ok: false, error: `HTTP ${partRes.status}` }));
        if (!partRes.ok || !partData.ok) {
          throw new Error(partData.error || `อัปโหลดพาร์ทที่ ${partNumber}/${totalParts} ไม่สำเร็จ`);
        }
        completedParts.push({ partNumber: partData.partNumber, etag: partData.etag });
        if (typeof onProgress === 'function') {
          onProgress(Math.min(96, Math.round((partNumber / totalParts) * 95)));
        }
      }

      const compRes = await fetch('/api/media/multipart?action=complete', {
        method: 'POST',
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ key, uploadId, parts: completedParts }),
      });
      const compData = await compRes.json().catch(() => ({ ok: false, error: `HTTP ${compRes.status}` }));
      if (!compRes.ok || !compData.ok) {
        throw new Error(compData.error || 'รวมไฟล์ Multipart ไม่สำเร็จ');
      }
      if (typeof onProgress === 'function') onProgress(100);
      return {
        ok: true,
        mode: 'r2',
        key: compData.key,
        url: compData.url,
        signedUrl: compData.signedUrl || compData.url,
        size: compData.size || file.size,
      };
    } catch (err) {
      // Cleanup incomplete multipart upload on R2 so no orphan parts remain
      fetch('/api/media/multipart?action=abort', {
        method: 'POST',
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ key, uploadId }),
      }).catch(() => {});
      throw err;
    }
  }

  /**
   * อัปโหลดไฟล์เข้า Cloudflare R2 อัตโนมัติ (ถ้ายังไม่ต่อ R2 จะ fallback เป็น Local URL ให้ทันที)
   * @param {File} file
   * @param {{ category?: 'videos'|'previews'|'slips'|'books'|'docs', entityId?: string, localFallbackMode?: 'objectUrl'|'dataUrl', onProgress?: (pct:number)=>void }} opts
   */
  async function uploadFile(file, opts = {}) {
    if (!file) return { ok: false, error: 'ไม่มีไฟล์' };
    const category = opts.category || 'docs';
    const entityId = opts.entityId || 'general';
    const localFallbackMode = opts.localFallbackMode || (category === 'slips' ? 'dataUrl' : 'objectUrl');

    if (isReady()) {
      if (file.size >= MULTIPART_THRESHOLD_BYTES) {
        return uploadMultipart(file, { category, entityId, onProgress: opts.onProgress });
      }
      return uploadSingle(file, { category, entityId, onProgress: opts.onProgress });
    }

    // Local development fallback (python -m http.server without R2 Worker)
    if (typeof opts.onProgress === 'function') opts.onProgress(100);
    const localUrl = localFallbackMode === 'dataUrl' ? await readFileAsDataUrl(file) : URL.createObjectURL(file);
    return {
      ok: true,
      mode: 'local-fallback',
      key: '',
      url: localUrl,
      signedUrl: localUrl,
      size: file.size,
    };
  }

  /**
   * แปลงลิงก์ /api/media/videos/... ให้เป็น Signed URL อัตโนมัติเมื่อเปิดใช้งาน MEDIA_SIGNING_SECRET
   */
  async function resolvePlayableUrl(rawUrl, ttlSeconds = 14400) {
    const url = String(rawUrl || '').trim();
    if (!url) return '';
    if (!isReady() || !REANCHILL_CONFIG.r2SignedUrls) return url;
    if (!url.startsWith('/api/media/videos/') && !url.startsWith('/api/media/slips/')) return url;
    if (url.includes('sig=')) return url;

    try {
      const res = await fetch('/api/media/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, ttlSeconds }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.ok && data.url) return data.url;
    } catch (_) {}
    return url;
  }

  return {
    isReady,
    getUploadKey,
    setUploadKey,
    uploadFile,
    resolvePlayableUrl,
  };
})();
