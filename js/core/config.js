// ==================== RUNTIME CONFIGURATION (CLOUDFLARE PAGES + SUPABASE) ====================
// ค่าเริ่มต้นชี้ไปยัง Supabase Project ของเรียนชิว ติวเพลิน และดึงค่า Publishable/Anon Key
// อัตโนมัติจาก Cloudflare Pages Function (/api/config) เพื่อไม่ให้ฝังคีย์ลับไว้ใน Git

const REANCHILL_CONFIG = {
  supabaseUrl: 'https://djkylgbfirrrvbuioljq.supabase.co',
  supabaseRestUrl: 'https://djkylgbfirrrvbuioljq.supabase.co/rest/v1',
  supabaseAnonKey: '', // ตั้งค่าใน Cloudflare Environment Variable (SUPABASE_ANON_KEY) หรือ localStorage('reanchill_sb_anon_key')
  configLoadedFromServer: false,
};

function isSupabaseConfigured() {
  return Boolean(REANCHILL_CONFIG.supabaseRestUrl && REANCHILL_CONFIG.supabaseAnonKey);
}

/**
 * โหลดค่า Runtime Config จาก Cloudflare Pages Function (/api/config)
 * หากเปิดแบบ Local static (python -m http.server) จะ fallback เป็นค่า localStorage/Demo อัตโนมัติโดยไม่เกิด Error
 */
async function loadRuntimeConfig() {
  // 1. รองรับการตั้งค่า Anon Key ชั่วคราวตอนทดสอบบนเครื่องผ่าน localStorage
  try {
    const localKey = localStorage.getItem('reanchill_sb_anon_key');
    if (localKey) REANCHILL_CONFIG.supabaseAnonKey = localKey.trim();
  } catch (_) {}

  // 2. ลองดึงค่าจาก Cloudflare Pages Function (/api/config)
  try {
    const res = await fetch('/api/config', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        if (data.supabaseUrl) REANCHILL_CONFIG.supabaseUrl = String(data.supabaseUrl).replace(/\/+$/, '');
        if (data.supabaseRestUrl) {
          REANCHILL_CONFIG.supabaseRestUrl = String(data.supabaseRestUrl).replace(/\/+$/, '');
        } else if (data.supabaseUrl) {
          REANCHILL_CONFIG.supabaseRestUrl = `${REANCHILL_CONFIG.supabaseUrl}/rest/v1`;
        }
        if (data.supabaseAnonKey) REANCHILL_CONFIG.supabaseAnonKey = String(data.supabaseAnonKey).trim();
        REANCHILL_CONFIG.configLoadedFromServer = true;
      }
    }
  } catch (_) {
    // ไม่เป็นไร — ทำงานต่อในโหมด Local/Demo ได้ทันที
  }

  return REANCHILL_CONFIG;
}
