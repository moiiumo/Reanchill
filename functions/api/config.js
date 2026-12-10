/**
 * Cloudflare Pages Function: GET /api/config
 * ส่งค่าการเชื่อมต่อสาธารณะ (Supabase URL + Publishable/Anon Key + สถานะ LINE OA) ให้ฝั่ง Frontend
 * หมายเหตุความปลอดภัย: ไม่ส่ง SUPABASE_SERVICE_ROLE_KEY หรือ LINE_CHANNEL_SECRET / LINE_CHANNEL_ACCESS_TOKEN ออกฝั่ง Browser เด็ดขาด
 */
export async function onRequestGet(context) {
  const env = context.env || {};
  const supabaseUrl = (env.SUPABASE_URL || 'https://djkylgbfirrrvbuioljq.supabase.co').replace(/\/+$/, '');
  const supabaseRestUrl = (env.SUPABASE_REST_URL || `${supabaseUrl}/rest/v1`).replace(/\/+$/, '');
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || '').trim();
  const lineConfigured = Boolean((env.LINE_CHANNEL_ACCESS_TOKEN || '').trim() && (env.LINE_CHANNEL_SECRET || '').trim());
  const lineBasicId = (env.LINE_OA_BASIC_ID || '').trim();

  return new Response(
    JSON.stringify({
      supabaseUrl,
      supabaseRestUrl,
      supabaseAnonKey,
      configured: Boolean(supabaseAnonKey),
      lineConfigured,
      lineBasicId,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
