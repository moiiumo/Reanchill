/**
 * Cloudflare Pages Function: GET /api/health
 * ตรวจสอบสถานะการเชื่อมต่อระหว่าง Cloudflare Pages กับ Supabase REST API
 */
export async function onRequestGet(context) {
  const env = context.env || {};
  const supabaseUrl = (env.SUPABASE_URL || 'https://djkylgbfirrrvbuioljq.supabase.co').replace(/\/+$/, '');
  const supabaseRestUrl = (env.SUPABASE_REST_URL || `${supabaseUrl}/rest/v1`).replace(/\/+$/, '');
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || '').trim();

  const payload = {
    ok: true,
    service: 'reanchill-cloudflare-pages',
    timestamp: new Date().toISOString(),
    supabaseRestUrl,
    configured: Boolean(supabaseAnonKey),
    supabaseReachable: false,
    supabaseStatus: null,
  };

  if (supabaseAnonKey) {
    try {
      const res = await fetch(`${supabaseRestUrl}/site_settings?select=key&limit=1`, {
        method: 'GET',
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          Accept: 'application/json',
        },
      });
      payload.supabaseStatus = res.status;
      payload.supabaseReachable = res.ok;
    } catch (err) {
      payload.ok = false;
      payload.error = String(err.message || err);
    }
  }

  return new Response(JSON.stringify(payload, null, 2), {
    status: payload.ok ? 200 : 502,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
