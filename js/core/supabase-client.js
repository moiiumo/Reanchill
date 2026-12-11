// ==================== SUPABASE REST API CLIENT (ZERO-DEPENDENCY) ====================
// เชื่อมต่อตรงไปยัง https://djkylgbfirrrvbuioljq.supabase.co/rest/v1/
// รองรับ Graceful Fallback: หากยังไม่ได้ใส่ SUPABASE_ANON_KEY ระบบจะไม่พังและทำงานต่อบน Local State ได้ปกติ

const SupabaseAPI = (() => {
  function getHeaders(extra = {}) {
    const key = REANCHILL_CONFIG.supabaseAnonKey;
    const isOpaqueKey = String(key || '').startsWith('sb_');
    return {
      apikey: key,
      ...(isOpaqueKey ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
      ...extra,
    };
  }

  function buildUrl(table, queryParams = '') {
    const base = REANCHILL_CONFIG.supabaseRestUrl.replace(/\/+$/, '');
    const qs = queryParams ? (queryParams.startsWith('?') ? queryParams : `?${queryParams}`) : '';
    return `${base}/${encodeURIComponent(table)}${qs}`;
  }

  async function request(method, table, { query = '', body = null, prefer = '' } = {}) {
    if (!isSupabaseConfigured()) {
      return { ok: false, skipped: true, reason: 'SUPABASE_ANON_KEY not configured yet', data: null };
    }
    const headers = getHeaders(prefer ? { Prefer: prefer } : {});
    try {
      const res = await fetch(buildUrl(table, query), {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
      if (!res.ok) {
        console.warn(`[SupabaseAPI ${method} ${table}] HTTP ${res.status}`, data);
        return { ok: false, status: res.status, error: data, data: null };
      }
      return { ok: true, status: res.status, data };
    } catch (err) {
      console.warn(`[SupabaseAPI ${method} ${table}] Network error`, err);
      return { ok: false, error: String(err.message || err), data: null };
    }
  }

  return {
    isReady: isSupabaseConfigured,

    select(table, query = 'select=*') {
      return request('GET', table, { query });
    },

    insert(table, rows, returnRepresentation = true) {
      return request('POST', table, {
        body: rows,
        prefer: returnRepresentation ? 'return=representation' : 'return=minimal',
      });
    },

    upsert(table, rows, onConflict = '') {
      const query = onConflict ? `on_conflict=${encodeURIComponent(onConflict)}` : '';
      return request('POST', table, {
        query,
        body: rows,
        prefer: 'resolution=merge-duplicates,return=representation',
      });
    },

    update(table, filterQuery, patch) {
      return request('PATCH', table, {
        query: filterQuery,
        body: patch,
        prefer: 'return=representation',
      });
    },

    remove(table, filterQuery) {
      return request('DELETE', table, {
        query: filterQuery,
        prefer: 'return=minimal',
      });
    },

    async healthCheck() {
      if (!isSupabaseConfigured()) {
        return { ok: false, mode: 'demo-local', endpoint: REANCHILL_CONFIG.supabaseRestUrl };
      }
      const res = await this.select('site_settings', 'select=key&limit=1');
      return {
        ok: res.ok,
        mode: res.ok ? 'supabase-live' : 'supabase-error',
        endpoint: REANCHILL_CONFIG.supabaseRestUrl,
        status: res.status,
      };
    },

    // --- Domain Sync Helpers (เรียกใช้งานอัตโนมัติแบบ Non-blocking เมื่อต่อ Supabase แล้ว) ---
    async syncVideoProgress(studentUsername, courseId, partId, rec) {
      if (!isSupabaseConfigured()) return;
      return this.upsert(
        'student_video_progress',
        {
          student_username: studentUsername,
          course_id: courseId,
          part_id: partId,
          watched_sec: Math.floor(rec.watchedSec || 0),
          duration_sec: Math.floor(rec.durationSec || 1500),
          completed: Boolean(rec.completed),
          completed_at: rec.completed ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        },
        'student_username,course_id,part_id'
      );
    },

    async syncAuditLog(actor, module, action, oldVal, newVal) {
      if (!isSupabaseConfigured()) return;
      return this.insert(
        'audit_logs',
        {
          actor,
          module,
          action,
          old_value: String(oldVal ?? ''),
          new_value: String(newVal ?? ''),
        },
        false
      );
    },

    async syncBookOrder(orderObj) {
      if (!isSupabaseConfigured()) return;
      return this.insert(
        'book_orders',
        {
          id: orderObj.id,
          book_id: orderObj.bookId,
          book_name: orderObj.bookName,
          qty: Number(orderObj.qty || 1),
          total_amount: Number(orderObj.total || 0),
          buyer_name: orderObj.buyer,
          buyer_phone: orderObj.phone,
          shipping_address: orderObj.address,
          unlock_code: orderObj.code,
          status: 'pending',
        },
        false
      );
    },
  };
})();
