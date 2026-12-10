// ==================== APP BOOTSTRAPPER (LOADS HTML VIEW PARTIALS + INITIALIZES SYSTEM) ====================
const APP_ASSET_VER = '20261211a';
const VIEW_PARTIALS = [
  'views/public.html',
  'views/student-portal.html',
  'views/executive-portal.html',
  'views/admin-portal.html',
  'views/tutor-portal.html',
  'views/modals.html',
];

async function bootApp() {
  const root = document.getElementById('app-root');
  try {
    const [htmlList] = await Promise.all([
      Promise.all(
        VIEW_PARTIALS.map(async (url) => {
          const res = await fetch(`${url}?v=${APP_ASSET_VER}`, { cache: 'no-store' });
          if (!res.ok) throw new Error(`โหลดไฟล์ ${url} ไม่สำเร็จ (HTTP ${res.status})`);
          return res.text();
        })
      ),
      typeof loadRuntimeConfig === 'function' ? loadRuntimeConfig() : Promise.resolve(),
    ]);
    root.innerHTML = htmlList.join('\n');
  } catch (err) {
    console.error('[Reanchill Boot Error]', err);
    root.innerHTML = `
      <div style="max-width:560px;margin:48px auto;padding:24px;background:#fff;border-radius:16px;border:1.5px solid #fecaca;font-family:'Prompt',sans-serif;">
        <h2 style="color:#b91c1c;margin:0 0 8px;">ไม่สามารถโหลดส่วนประกอบของหน้าเว็บได้</h2>
        <p style="color:#4b5563;font-size:0.9rem;margin:0 0 12px;">กรุณาเปิดเว็บไซต์ผ่าน Local Server (เช่น <code>python -m http.server 8080</code>) หรือผ่าน GitHub Pages แทนการเปิดไฟล์ HTML โดยตรง</p>
        <pre style="background:#fef2f2;padding:10px;border-radius:8px;font-size:0.78rem;overflow:auto;">${String(err.message || err)}</pre>
      </div>`;
    return;
  }

  // Bind signature pad & run startup renderers
  initSignaturePad();
  hydrateMascots();
  applyHomepageCms();
  renderPublicRateTable();
  renderPublicNews();
  renderHallOfFame();
  startHofAutoRotate();
  setCourseCat('online');
  renderPublicCareers();
  renderShop('publicShopGrid');
  renderSocialShowcase();
  renderSocialLinks();
  refreshIcons();
}

document.addEventListener('DOMContentLoaded', bootApp);
