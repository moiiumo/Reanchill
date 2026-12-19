/**
 * Cloudflare Worker Endpoint: GET /api/health & Daily Keep-Alive Helper
 * ตรวจสอบสถานะการเชื่อมต่อระหว่าง Cloudflare Worker, Cloudflare R2 และ Supabase REST API
 */
export async function pingSupabaseHealth(env = {}) {
  const supabaseUrl = (env.SUPABASE_URL || 'https://djkylgbfirrrvbuioljq.supabase.co').replace(/\/+$/, '');
  const supabaseRestUrl = (env.SUPABASE_REST_URL || `${supabaseUrl}/rest/v1`).replace(/\/+$/, '');
  const apiKey = (env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '').trim();

  const result = {
    supabaseRestUrl,
    configured: Boolean(apiKey),
    supabaseReachable: false,
    supabaseStatus: null,
    error: null,
  };

  if (!apiKey) return result;

  try {
    const isOpaque = apiKey.startsWith('sb_');
    const headers = {
      apikey: apiKey,
      Accept: 'application/json',
      ...(isOpaque ? {} : { Authorization: `Bearer ${apiKey}` }),
    };
    const res = await fetch(`${supabaseRestUrl}/site_settings?select=key&limit=1`, {
      method: 'GET',
      headers,
    });
    result.supabaseStatus = res.status;
    result.supabaseReachable = res.ok;
    if (!res.ok) {
      result.error = `HTTP ${res.status}`;
    }
  } catch (err) {
    result.error = String(err && err.message ? err.message : err);
  }
  return result;
}

export async function onRequestGet(context) {
  const env = context.env || {};
  const sb = await pingSupabaseHealth(env);
  const r2Configured = Boolean(env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.put === 'function');

  const payload = {
    ok: !sb.error,
    service: 'reanchill-cloudflare-worker',
    timestamp: new Date().toISOString(),
    supabaseRestUrl: sb.supabaseRestUrl,
    configured: sb.configured,
    supabaseReachable: sb.supabaseReachable,
    supabaseStatus: sb.supabaseStatus,
    r2Configured,
    r2SignedUrls: Boolean((env.MEDIA_SIGNING_SECRET || '').trim()),
    keepAliveCron: '0 1 * * *',
    ...(sb.error ? { error: sb.error } : {}),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: payload.ok ? 200 : 502,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
