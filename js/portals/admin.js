// ==================== ADMIN PORTAL (STUDENT LIFECYCLE, REAL-TIME ALERTS, SLIPS, CMS) ====================
function switchAdminTab(tab, btn) { document.querySelectorAll('.admin-view').forEach(e => e.style.display = 'none'); document.getElementById('admin_' + tab).style.display = 'block'; if (btn) { document.querySelectorAll('#portal_admin .sb-item').forEach(b => b.classList.remove('active')); btn.classList.add('active'); } closePortalDrawers(); renderAdminPortal(); }
function switchCmsSubTab(sub, btn) { document.querySelectorAll('.cms-sub-view').forEach(e => e.style.display = 'none'); document.getElementById('cmsSub_' + sub).style.display = 'block'; document.querySelectorAll('#admin_cms .subtab-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); refreshIcons(); }
function switchBookSubTab(sub, btn) { document.querySelectorAll('.book-sub-view').forEach(e => e.style.display = 'none'); document.getElementById('bookSub_' + sub).style.display = 'block'; document.querySelectorAll('#admin_books .subtab-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); refreshIcons(); }

function hlCmsZone(zone) {
  const labels = { hero: 'โซน 1: แบนเนอร์ Hero ด้านบนสุด', news: 'โซน 2 (ขาว): ข่าวสาร & กิจกรรม', hof: 'โซน 3 (ครีม Doodle): อวดลูกศิษย์', courses: 'โซน 4 (ขาว): คอร์สเรียน', bookvid: 'โซน 5 (ครีม Doodle): คลิปแนะนำหนังสือ', shop: 'โซน 6 (ขาว): ร้านหนังสือ', careers: 'โซน 7 (ครีม Doodle): แนะแนวอาชีพ', support: 'โซน 8 (ขาว): โซเชียล & แจ้งปัญหา', footer: 'โซน 9: ท้ายเว็บ (Footer)' };
  document.querySelectorAll('.cms-zone').forEach(z => z.classList.remove('hl'));
  const el = document.getElementById('cmsPv_' + zone);
  if (el) el.classList.add('hl');
  if (document.getElementById('cmsActiveZoneLabel')) cmsActiveZoneLabel.textContent = 'กำลังแก้ไข: ' + (labels[zone] || zone);
}
function livePreviewCms() {
  if (!document.getElementById('pvHeroTitle')) return;
  pvHeroBadge.textContent = edCmsHeroBadge.value; pvHeroTitle.textContent = edCmsHeroTitle.value;
  pvHeroSlogan.textContent = edCmsHeroSlogan.value; pvHeroDesc.textContent = edCmsHeroDesc.value;
  pvBullet1.textContent = edCmsBullet1.value; pvBullet2.textContent = edCmsBullet2.value;
  pvNewsTitle.textContent = edCmsNewsTitle.value; pvHofTitle.textContent = edCmsHofTitle.value;
  pvCoursesTitle.textContent = edCmsCoursesTitle.value;
  if (document.getElementById('pvBookVidTitle')) pvBookVidTitle.textContent = edCmsBookVidTitle.value;
  pvCareersTitle.textContent = edCmsCareersTitle.value;
  pvShopTitle.textContent = edCmsShopTitle.value; pvSupportMsg.textContent = edCmsSupportMsg.value;
  pvPhone.textContent = edCmsPhone.value; pvFooterDesc.textContent = edCmsFooterDesc.value;
}
function fmtThaiDateTimeNow() {
  const d = new Date();
  const thM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${d.getDate()} ${thM[d.getMonth()]} ${d.getFullYear()} เวลา ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`;
}

function loadCmsEditorValues() {
  if (!document.getElementById('edCmsHeroBadge')) return;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('edCmsPageTitle', homepageCms.pageTitle || document.title);
  setVal('edCmsHeroBadge', homepageCms.heroBadge);
  setVal('edCmsHeroTitle', homepageCms.heroTitle);
  setVal('edCmsHeroSlogan', homepageCms.heroSlogan);
  setVal('edCmsHeroVideoTitle', homepageCms.heroVideoTitle);
  setVal('edCmsHeroVideoUrl', homepageCms.heroVideoUrl);
  setVal('edCmsHeroDesc', homepageCms.heroDesc);
  setVal('edCmsHeroCtaPrimary', homepageCms.heroCtaPrimary);
  setVal('edCmsHeroCtaSecondary', homepageCms.heroCtaSecondary);
  setVal('edCmsBullet1', homepageCms.bullet1);
  setVal('edCmsBullet2', homepageCms.bullet2);
  setVal('edCmsNewsTitle', homepageCms.newsTitle);
  setVal('edCmsNewsSub', homepageCms.newsSub);
  setVal('edCmsHofTitle', homepageCms.hofTitle);
  setVal('edCmsHofSub', homepageCms.hofSub);
  setVal('edCmsCoursesTitle', homepageCms.coursesTitle);
  setVal('edCmsCoursesSub', homepageCms.coursesSub);
  setVal('edCmsBookVidTitle', homepageCms.bookVidTitle);
  setVal('edCmsBookVidSub', homepageCms.bookVidSub);
  setVal('edCmsBookVidUrl', homepageCms.bookVidUrl);
  setVal('edCmsShopTitle', homepageCms.shopTitle);
  setVal('edCmsShopSub', homepageCms.shopSub);
  setVal('edCmsCareersTitle', homepageCms.careersTitle);
  setVal('edCmsCareersSub', homepageCms.careersSub);
  setVal('edCmsSocialTitle', homepageCms.socialTitle);
  setVal('edCmsSocialSub', homepageCms.socialSub);
  setVal('edCmsSupportTitle', homepageCms.supportTitle);
  setVal('edCmsPhone', homepageCms.phone);
  setVal('edCmsSupportMsg', homepageCms.supportMsg);
  setVal('edCmsFooterDesc', homepageCms.footerDesc);
  setVal('edCmsLinkLine', socialLinks.line);
  setVal('edCmsLinkFb', socialLinks.fb);
  setVal('edCmsFbPostUrl', socialLinks.fbPostUrl || '');
  setVal('edCmsLinkYt', socialLinks.yt);
  setVal('edCmsYtChannelId', socialLinks.ytChannelId || '');
  setVal('edCmsYtFeaturedVideos', Array.isArray(socialLinks.ytFeaturedVideos) ? socialLinks.ytFeaturedVideos.map(v => typeof v === 'string' ? v : (v.url || '')).filter(Boolean).join('\n') : '');
  setVal('edCmsLinkTiktok', socialLinks.tiktok);
  setVal('edCmsLinkIg', socialLinks.ig);
  livePreviewCms();
}

function saveHomepageCms() {
  const oldSummary = `${homepageCms.heroTitle} • โทร ${homepageCms.phone}`;
  const getVal = (id, fallback) => { const el = document.getElementById(id); return el ? el.value.trim() : fallback; };
  homepageCms.pageTitle = getVal('edCmsPageTitle', homepageCms.pageTitle);
  homepageCms.heroBadge = getVal('edCmsHeroBadge', homepageCms.heroBadge);
  homepageCms.heroTitle = getVal('edCmsHeroTitle', homepageCms.heroTitle);
  homepageCms.heroSlogan = getVal('edCmsHeroSlogan', homepageCms.heroSlogan);
  homepageCms.heroVideoTitle = getVal('edCmsHeroVideoTitle', homepageCms.heroVideoTitle);
  homepageCms.heroVideoUrl = getVal('edCmsHeroVideoUrl', homepageCms.heroVideoUrl);
  homepageCms.heroDesc = getVal('edCmsHeroDesc', homepageCms.heroDesc);
  homepageCms.heroCtaPrimary = getVal('edCmsHeroCtaPrimary', homepageCms.heroCtaPrimary);
  homepageCms.heroCtaSecondary = getVal('edCmsHeroCtaSecondary', homepageCms.heroCtaSecondary);
  homepageCms.bullet1 = getVal('edCmsBullet1', homepageCms.bullet1);
  homepageCms.bullet2 = getVal('edCmsBullet2', homepageCms.bullet2);
  homepageCms.newsTitle = getVal('edCmsNewsTitle', homepageCms.newsTitle);
  homepageCms.newsSub = getVal('edCmsNewsSub', homepageCms.newsSub);
  homepageCms.hofTitle = getVal('edCmsHofTitle', homepageCms.hofTitle);
  homepageCms.hofSub = getVal('edCmsHofSub', homepageCms.hofSub);
  homepageCms.coursesTitle = getVal('edCmsCoursesTitle', homepageCms.coursesTitle);
  homepageCms.coursesSub = getVal('edCmsCoursesSub', homepageCms.coursesSub);
  homepageCms.bookVidTitle = getVal('edCmsBookVidTitle', homepageCms.bookVidTitle);
  homepageCms.bookVidSub = getVal('edCmsBookVidSub', homepageCms.bookVidSub);
  homepageCms.bookVidUrl = getVal('edCmsBookVidUrl', homepageCms.bookVidUrl);
  homepageCms.shopTitle = getVal('edCmsShopTitle', homepageCms.shopTitle);
  homepageCms.shopSub = getVal('edCmsShopSub', homepageCms.shopSub);
  homepageCms.careersTitle = getVal('edCmsCareersTitle', homepageCms.careersTitle);
  homepageCms.careersSub = getVal('edCmsCareersSub', homepageCms.careersSub);
  homepageCms.socialTitle = getVal('edCmsSocialTitle', homepageCms.socialTitle);
  homepageCms.socialSub = getVal('edCmsSocialSub', homepageCms.socialSub);
  homepageCms.supportTitle = getVal('edCmsSupportTitle', homepageCms.supportTitle);
  homepageCms.phone = getVal('edCmsPhone', homepageCms.phone) || '061-620-0690';
  homepageCms.supportMsg = getVal('edCmsSupportMsg', homepageCms.supportMsg);
  homepageCms.footerDesc = getVal('edCmsFooterDesc', homepageCms.footerDesc);
  socialLinks.line = getVal('edCmsLinkLine', socialLinks.line) || socialLinks.line;
  socialLinks.fb = getVal('edCmsLinkFb', socialLinks.fb) || socialLinks.fb;
  socialLinks.fbPostUrl = getVal('edCmsFbPostUrl', '');
  socialLinks.yt = getVal('edCmsLinkYt', socialLinks.yt) || socialLinks.yt;
  socialLinks.ytChannelId = getVal('edCmsYtChannelId', '');
  const rawYtLines = getVal('edCmsYtFeaturedVideos', '');
  socialLinks.ytFeaturedVideos = rawYtLines
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  if (typeof _ytAutoFeedCache !== 'undefined') _ytAutoFeedCache = null;
  socialLinks.tiktok = getVal('edCmsLinkTiktok', socialLinks.tiktok) || socialLinks.tiktok;
  socialLinks.ig = getVal('edCmsLinkIg', socialLinks.ig) || socialLinks.ig;
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'แก้ไขข้อความและลิงก์หน้าเพจหลัก (CMS)', oldSummary, `${homepageCms.heroTitle} • โทร ${homepageCms.phone}`);
  applyHomepageCms(); renderAdminPortal(); showToast('อัปเดตข้อความและลิงก์หน้าเว็บหลักทั้งหมดเรียบร้อยแล้ว!');
}

const CMS_SECTION_LABELS = {
  news: { name: 'ประชาสัมพันธ์ & ข่าวสารล่าสุด', desc: 'ประกาศรอบรับสมัคร โปรโมชัน และข่าวจาก LINE OA' },
  halloffame: { name: 'อวดลูกศิษย์ (ความสำเร็จของลูกศิษย์)', desc: 'การ์ดผลงานสอบติดหมุนทีละ 3 รูป' },
  courses: { name: 'หลักสูตรคอร์สเรียน & ตารางราคา', desc: 'สายนักเรียน ป.6–ม.6, สายสอบราชการ, สายสอบวิศวะ, เรียนสด On-site' },
  'book-video': { name: 'คลิปแนะนำหนังสือ & วิธีใช้รหัสสอบ', desc: 'วิดีโอแนะนำหนังสือสรุปพิมพ์สีและขั้นตอน 3 ขั้น' },
  shop: { name: 'ร้านหนังสือสรุปพิมพ์สี', desc: 'พรีวิวแนวตั้ง + ปุ่มสั่งซื้อหนังสือ' },
  careers: { name: 'แนะแนวอาชีพ (มหาลัย & เกณฑ์คัดเลือก)', desc: 'ข้อมูลอาชีพ มหาวิทยาลัยที่เปิดสอน คุณสมบัติ TCAS และวันเวลาอัปเดต' },
  'social-showcase': { name: 'ช่องทางโซเชียล (Facebook / YouTube) & แถบติดต่อ', desc: 'ฟีดเพจ Facebook, คลิป YouTube และแถบแจ้งปัญหา LINE OA / โทรศัพท์' }
};

function renderCmsLayoutManager() {
  const box = document.getElementById('cmsLayoutManagerList');
  if (!box) return;
  const order = Array.isArray(homepageCms.sectionOrder) && homepageCms.sectionOrder.length
    ? homepageCms.sectionOrder
    : ['news', 'halloffame', 'courses', 'book-video', 'shop', 'careers', 'social-showcase'];
  homepageCms.sectionOrder = order;
  const hidden = homepageCms.hiddenSections || {};
  box.innerHTML = order.map((secId, idx) => {
    const meta = CMS_SECTION_LABELS[secId] || { name: secId, desc: '' };
    const isHidden = Boolean(hidden[secId]);
    return `<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; padding:11px 14px; border-radius:12px; border:1.5px solid ${isHidden ? '#e5e7eb' : '#c7d2fe'}; background:${isHidden ? '#f9fafb' : '#ffffff'}; opacity:${isHidden ? '0.68' : '1'};">
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="badge ${isHidden ? 'b-gray' : 'b-blue'}" style="min-width:28px; justify-content:center;">${idx + 1}</span>
        <div>
          <strong style="color:var(--blue-deep);">${escHtml(meta.name)}</strong>
          <div style="font-size:0.75rem; color:var(--gray-muted);">${escHtml(meta.desc)}</div>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-sm btn-outline" ${idx === 0 ? 'disabled' : ''} onclick="moveHomepageSection('${secId}', -1)"><i data-lucide="arrow-up"></i> เลื่อนขึ้น</button>
        <button class="btn btn-sm btn-outline" ${idx === order.length - 1 ? 'disabled' : ''} onclick="moveHomepageSection('${secId}', 1)"><i data-lucide="arrow-down"></i> เลื่อนลง</button>
        <button class="btn btn-sm ${isHidden ? 'btn-green' : 'btn-orange'}" onclick="toggleHomepageSection('${secId}')">${isHidden ? 'เปิดแสดง' : 'ซ่อนบล็อกนี้'}</button>
      </div>
    </div>`;
  }).join('');
  refreshIcons();
}

function moveHomepageSection(secId, delta) {
  const order = [...(homepageCms.sectionOrder || ['news', 'halloffame', 'courses', 'book-video', 'shop', 'careers', 'social-showcase'])];
  const idx = order.indexOf(secId);
  const next = idx + delta;
  if (idx < 0 || next < 0 || next >= order.length) return;
  [order[idx], order[next]] = [order[next], order[idx]];
  homepageCms.sectionOrder = order;
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  applyHomepageLayout();
  renderCmsLayoutManager();
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'จัดเรียงลำดับบล็อกหน้าเว็บหลัก', '-', order.join(' → '));
  showToast('สลับตำแหน่งบล็อกบนหน้าเว็บหลักเรียบร้อยแล้ว!');
}

function toggleHomepageSection(secId) {
  homepageCms.hiddenSections = homepageCms.hiddenSections || {};
  homepageCms.hiddenSections[secId] = !homepageCms.hiddenSections[secId];
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  applyHomepageLayout();
  renderCmsLayoutManager();
  const stateLabel = homepageCms.hiddenSections[secId] ? 'ซ่อนชั่วคราว' : 'เปิดแสดง';
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `เปลี่ยนสถานะบล็อกหน้าหลัก (${secId})`, '-', stateLabel);
  showToast(`ตั้งค่าบล็อกนี้เป็น "${stateLabel}" เรียบร้อย!`);
}

function resetHomepageLayout() {
  homepageCms.sectionOrder = ['news', 'halloffame', 'courses', 'book-video', 'shop', 'careers', 'social-showcase'];
  homepageCms.hiddenSections = {};
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  applyHomepageLayout();
  renderCmsLayoutManager();
  showToast('รีเซ็ตลำดับหน้าจอหลักกลับเป็นค่าเริ่มต้นแล้ว');
}

function clearAdminCareerForm() {
  if (!document.getElementById('admCareerEditId')) return;
  admCareerEditId.value = '';
  admCareerTitle.value = '';
  admCareerCat.value = '';
  admCareerTrack.value = 'online';
  admCareerDesc.value = '';
  admCareerSubjects.value = '';
  admCareerYt.value = socialLinks.yt || '';
  admCareerUnis.value = '';
  admCareerQuals.value = '';
  admCareerPath.value = '';
}

function editAdminCareer(id) {
  const cr = careers.find((x, i) => (x.id || ('CR_' + i)) === id);
  if (!cr) return;
  admCareerEditId.value = cr.id || id;
  admCareerTitle.value = cr.title || '';
  admCareerCat.value = cr.category || '';
  admCareerTrack.value = cr.recommendedTrack || 'online';
  admCareerDesc.value = cr.desc || '';
  admCareerSubjects.value = cr.subjects || '';
  admCareerYt.value = cr.yt || '';
  admCareerUnis.value = (cr.universities || []).join('\n');
  admCareerQuals.value = (cr.qualifications || []).join('\n');
  admCareerPath.value = cr.careerPath || '';
  showToast(`โหลดข้อมูล "${cr.title}" ขึ้นฟอร์มแก้ไขแล้ว`);
}

function saveAdminCareer() {
  const title = admCareerTitle.value.trim();
  if (!title) return showToast('กรุณากรอกชื่ออาชีพก่อนบันทึก');
  const category = admCareerCat.value.trim() || 'แนะแนวอาชีพ';
  const recommendedTrack = admCareerTrack.value || 'online';
  const desc = admCareerDesc.value.trim() || 'ข้อมูลแนะแนวเส้นทางอาชีพและสาขาที่เกี่ยวข้อง';
  const subjects = admCareerSubjects.value.trim() || 'คณิตศาสตร์, วิทยาศาสตร์, ภาษาอังกฤษ';
  const yt = admCareerYt.value.trim() || socialLinks.yt;
  const universities = admCareerUnis.value.split('\n').map(s => s.trim()).filter(Boolean);
  const qualifications = admCareerQuals.value.split('\n').map(s => s.trim()).filter(Boolean);
  const careerPath = admCareerPath.value.trim();
  const updatedAt = fmtThaiDateTimeNow();
  const editId = admCareerEditId.value.trim();

  if (editId) {
    const idx = careers.findIndex((x, i) => (x.id || ('CR_' + i)) === editId);
    if (idx >= 0) {
      careers[idx] = { ...careers[idx], id: editId, title, category, recommendedTrack, desc, subjects, yt, universities, qualifications, careerPath, updatedAt };
      logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `แก้ไขข้อมูลแนะแนวอาชีพ: ${title}`, '-', `อัปเดตเมื่อ ${updatedAt} (${universities.length} มหาลัย)`);
    }
  } else {
    const newId = 'CR' + Date.now().toString().slice(-4);
    careers.unshift({
      id: newId, title, category, recommendedTrack, desc, subjects, yt, universities, qualifications, careerPath, updatedAt,
      img: makeCover(title.slice(0, 18), category, '#39345c', '#d77e00')
    });
    logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `เพิ่มแนะแนวอาชีพใหม่: ${title}`, '-', `อัปเดตเมื่อ ${updatedAt}`);
  }
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  clearAdminCareerForm();
  renderPublicCareers();
  renderAdminCareersManager();
  showToast(`บันทึกข้อมูลอาชีพ "${title}" พร้อมลงเวลาอัปเดต (${updatedAt}) แล้ว!`);
}

function deleteAdminCareer(id) {
  const idx = careers.findIndex((x, i) => (x.id || ('CR_' + i)) === id);
  if (idx < 0) return;
  const removed = careers.splice(idx, 1)[0];
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'ลบข้อมูลแนะแนวอาชีพ', removed.title, 'ลบแล้ว');
  renderPublicCareers();
  renderAdminCareersManager();
  showToast('ลบรายการแนะแนวอาชีพแล้ว');
}

function renderAdminCareersManager() {
  const box = document.getElementById('adminCareersList');
  if (!box) return;
  box.innerHTML = careers.map((cr, idx) => {
    const cid = cr.id || ('CR_' + idx);
    return `<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; padding:11px 14px; border:1px solid #e6e7ef; border-radius:12px; background:#fff;">
      <div style="flex:1; min-width:220px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:4px;">
          <span class="badge b-yellow">${escHtml(cr.category || 'แนะแนวอาชีพ')}</span>
          <strong style="color:var(--blue-deep);">${escHtml(cr.title)}</strong>
        </div>
        <div style="font-size:0.78rem; color:var(--gray-mid);">มหาลัยที่ระบุ: ${(cr.universities || []).length} แห่ง • เกณฑ์คัดเลือก: ${(cr.qualifications || []).length} ข้อ • <strong style="color:var(--blue);">อัปเดต: ${escHtml(cr.updatedAt || '-')}</strong></div>
      </div>
      <div style="display:flex; gap:6px;">
        <button class="btn btn-sm btn-yellow" onclick="editAdminCareer('${cid}')">แก้ไข</button>
        <button class="btn btn-sm btn-outline" style="color:var(--red);" onclick="deleteAdminCareer('${cid}')">ลบ</button>
      </div>
    </div>`;
  }).join('');
}

function onPickManualLedgerStudent() {
  const sel = document.getElementById('admManStuPick');
  if (!sel || !sel.value) return;
  const s = students.find(x => x.id === sel.value);
  if (!s) return;
  if (document.getElementById('admManCustomer')) admManCustomer.value = `${s.nick} (${s.full} • ${s.grade})`;
  if (document.getElementById('admManCat')) admManCat.value = s.mode === 'onsite' ? 'onsite' : 'online';
}

function adminRecordManualLedger() {
  const type = admManType.value;
  const bizCat = admManCat.value;
  const method = admManMethod.value;
  const customer = admManCustomer.value.trim() || 'ลูกค้าหน้าร้าน (Walk-in)';
  const date = admManDate.value || nowStamp().slice(0, 10);
  const title = admManTitle.value.trim();
  const amount = Number(admManAmount.value || 0);
  const issueReceipt = Boolean(admManIssueReceipt && admManIssueReceipt.checked);
  if (!title || amount <= 0) return showToast('กรุณากรอกรายละเอียดรายการและจำนวนเงินที่ถูกต้อง');

  const m = bizCatMeta[bizCat] || bizCatMeta.onsite;
  const txId = 'TXM' + Date.now().toString().slice(-5);
  const fullTitle = `${customer}: ${title}`;
  ledger.unshift({
    id: txId,
    date,
    type,
    bizCat,
    taxTag: type === 'income' ? m.taxTag : ('expense_' + bizCat),
    title: fullTitle,
    amount,
    method,
    billImg: ''
  });

  accountingEditHistory.unshift({
    id: 'AE' + Date.now(),
    time: nowStamp(),
    actor: 'แอดมินเมย์',
    txId,
    reason: 'แอดมินลงบัญชีรับชำระหน้าร้าน/คอร์สสดด้วยตนเอง (ไม่ต้องแนบสลิป)',
    oldVal: '-',
    newVal: `${type === 'income' ? '+' : '-'}${fmtBaht(amount)} (${m.short} • ${method})`
  });

  if (type === 'income') {
    pendingSlips.unshift({
      id: 'MAN-' + Date.now().toString().slice(-4),
      stuNick: customer,
      stuFull: customer,
      username: '-',
      parentInfo: method,
      item: title,
      bizCat,
      slipDate: date,
      slipTime: nowStamp().slice(11, 16),
      amount,
      status: 'approved',
      rejectReason: '',
      pdpaAccepted: true,
      reviewedBy: 'แอดมินเมย์ (ลงบัญชีเอง • ไม่แนบสลิป)',
      reviewedAt: nowStamp(),
      slipImg: makeCover('รับชำระหน้าร้าน', `${customer} • ${fmtBaht(amount)}`, '#059669', '#39345c')
    });
    if (issueReceipt) {
      receiptCounter++;
      receiptHistory.unshift({
        no: `RC-2026-${receiptCounter}`,
        date,
        payer: customer,
        item: title,
        bizCat,
        amount,
        discount: 0,
        net: amount,
        method,
        note: 'แอดมินลงบัญชีรับชำระหน้าร้าน (ไม่ต้องแนบสลิป)'
      });
    }
  }

  logAudit('แอดมินเมย์', 'สลิป/การเงิน', `แอดมินลงบัญชีเอง (${type === 'income' ? 'รายรับ' : 'รายจ่าย'})`, '-', `${fullTitle} • ${fmtBaht(amount)} (${method})`);
  admManTitle.value = '';
  admManAmount.value = '';
  renderAdminPortal();
  if (typeof renderExecPortal === 'function') renderExecPortal();
  showToast(`บันทึกลงบัญชี ${fmtBaht(amount)} เรียบร้อยแล้ว (ซิงค์เข้าบัญชีผู้บริหาร${type === 'income' && issueReceipt ? 'และประวัติใบเสร็จ' : ''}ทันที!)`);
}

function renderAdminManualLedgerList() {
  const pick = document.getElementById('admManStuPick');
  if (pick) {
    const prev = pick.value;
    pick.innerHTML = '<option value="">-- พิมพ์ชื่อลูกค้า/นักเรียนเอง --</option>' +
      students.map(s => `<option value="${s.id}">${escHtml(s.nick)} — ${escHtml(s.full)} (${escHtml(s.grade)} • ${s.mode === 'onsite' ? 'เรียนสด' : 'Online'})</option>`).join('');
    pick.value = prev;
  }
  const box = document.getElementById('adminManualLedgerRecent');
  if (!box) return;
  const recent = ledger.filter(tx => String(tx.id).startsWith('TXM') || String(tx.method || '').includes('เคาน์เตอร์') || String(tx.method || '').includes('แอดมิน')).slice(0, 4);
  if (!recent.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div style="font-size:0.75rem; font-weight:700; color:#065f46; margin-top:4px;">รายการที่แอดมินลงบัญชีล่าสุด:</div>` +
    recent.map(tx => `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.78rem; padding:7px 10px; border-radius:8px; background:#fff; border:1px solid #d1fae5;">
      <div><strong>${escHtml(tx.title)}</strong> <span style="color:var(--gray-muted);">• ${fmtThaiYMD(tx.date)} • ${escHtml(tx.method)}</span></div>
      <strong style="color:${tx.type === 'income' ? 'var(--green)' : 'var(--red)'};">${tx.type === 'income' ? '+' : '-'}${fmtBaht(tx.amount)}</strong>
    </div>`).join('');
}

function adminSaveHof() {
  const name = hofName.value.trim(), caption = hofCaption.value.trim();
  if (!name || !caption) return showToast('กรุณากรอกชื่อลูกศิษย์และข้อความอวดลูกศิษย์');
  const fin = img => { hallOfFame.unshift({ id: 'HOF' + Date.now(), name, badge: hofBadge.value.trim() || 'ผลงานดีเด่น', caption, img: img || makeHofPhoto(name.slice(0, 2), hofBadge.value.trim() || 'ผลงานดีเด่น', caption.slice(0, 24), '#39345c', '#d77e00') }); logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'เพิ่มผลงานอวดลูกศิษย์', '-', `${name}: ${caption}`); hofName.value = ''; hofBadge.value = ''; hofCaption.value = ''; hofImgFile.value = ''; hofSlideIdx = 0; renderHallOfFame(); renderAdminPortal(); showToast('เพิ่มลงกระดานอวดลูกศิษย์เรียบร้อย!'); };
  if (hofImgFile.files && hofImgFile.files[0]) { const r = new FileReader(); r.onload = e => fin(e.target.result); r.readAsDataURL(hofImgFile.files[0]); } else fin('');
}
function deleteHof(i) { const h = hallOfFame.splice(i, 1)[0]; logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'ลบรายการอวดลูกศิษย์', h.name, 'ลบแล้ว'); renderHallOfFame(); renderAdminPortal(); }

function applyAdminOnsiteVisibility() {
  const active = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const toggleOpt = (selId, val, fallbackVal) => {
    const sel = document.getElementById(selId);
    if (!sel) return;
    Array.from(sel.options).forEach(o => {
      if (o.value === val) {
        o.hidden = !active;
        o.disabled = !active;
      }
    });
    if (!active && sel.value === val && fallbackVal !== undefined) sel.value = fallbackVal;
  };

  // Dashboard KPI & Manual Ledger
  const kpiTut = document.getElementById('admKpiTutorsCard');
  if (kpiTut) kpiTut.style.display = active ? '' : 'none';
  const manHead = document.getElementById('admManHeading');
  if (manHead) {
    manHead.innerHTML = active
      ? '<i data-lucide="wallet" style="vertical-align:-3px;"></i> แอดมินลงบัญชี / บันทึกรับชำระเงินเอง (สำหรับคอร์สสดหน้าร้าน หรือลูกค้าที่ไม่ได้แนบสลิปผ่านเว็บ)'
      : '<i data-lucide="wallet" style="vertical-align:-3px;"></i> แอดมินลงบัญชี / บันทึกรับชำระเงินเอง (กรณีลูกค้าไม่ได้แนบสลิปผ่านหน้าเว็บ)';
  }
  const manTitle = document.getElementById('admManTitle');
  if (manTitle) {
    manTitle.placeholder = active
      ? 'เช่น ค่าเรียนสด On-site คณิต ป.6 ประจำเดือน ธ.ค. (ชำระหน้าร้าน)'
      : 'เช่น ค่าคอร์สออนไลน์ คณิต ป.6 หรือ สั่งซื้อหนังสือสรุป';
  }
  toggleOpt('admManCat', 'onsite', 'online');

  // Courses & Previews & Rate Table Editor
  const rateCard = document.getElementById('adminOnsiteRateEditorCard');
  if (rateCard) rateCard.style.display = active ? '' : 'none';
  toggleOpt('admCCat', 'onsite', 'online');
  toggleOpt('pvFilterTrack', 'onsite', 'all');

  // Docs & Receipts (NEVER show On-site receipt options or On-site Application PDF when Non-Active!)
  const appCard = document.getElementById('adminOnsiteAppFormCard');
  if (appCard) appCard.style.display = active ? '' : 'none';
  const docsGrid = document.getElementById('adminDocsTopGrid');
  if (docsGrid) docsGrid.style.gridTemplateColumns = active ? '' : '1fr';
  toggleOpt('recCat', 'onsite', 'online');
  toggleOpt('recHistCatFilter', 'onsite', 'all');
  const recItemEl = document.getElementById('recItem');
  if (!active && recItemEl && /on-site|เรียนสด/i.test(recItemEl.value)) {
    recItemEl.value = 'คอร์สออนไลน์ คณิต & วิทย์ ป.6 (เตรียมเข้า ม.1)';
  }
  const recDiscLbl = document.getElementById('recDiscountLabel');
  if (recDiscLbl) recDiscLbl.textContent = active ? 'ส่วนลดติวเตอร์ลา (บาท)' : 'ส่วนลด (บาท)';
  const navDocs = document.getElementById('admNavDocs');
  if (navDocs) {
    navDocs.innerHTML = active
      ? '<i data-lucide="receipt"></i> ใบเสร็จ (ประวัติ) &amp; ใบสมัคร PDF'
      : '<i data-lucide="receipt"></i> ใบเสร็จรับเงิน (ประวัติ PDF)';
  }

  // Students & Direct On-site
  const onsiteBanner = document.getElementById('adminOnsiteStatusBanner');
  if (onsiteBanner) onsiteBanner.style.display = active ? '' : 'none';
  const btnDirect = document.getElementById('btnAdmDirectOnsite');
  if (btnDirect) btnDirect.style.display = active ? '' : 'none';
  const stuTitle = document.getElementById('admStuSectionTitle');
  if (stuTitle) {
    stuTitle.textContent = active
      ? 'ระบบบริหารจัดการสถานะนักเรียน (กำลังเรียน / พักเรียน / ออกแล้ว / ยกเลิก & รหัสสอบ On-site)'
      : 'ระบบบริหารจัดการสถานะนักเรียน (กำลังเรียน / พักเรียน / ออกแล้ว / ยกเลิก)';
  }
  toggleOpt('esMode', 'onsite', 'online');
  toggleOpt('bcAudience', 'onsite', 'linked');
  toggleOpt('calEvType', 'tutor', 'admin');
}

function renderSlipHistoryTable() {
  if (!document.getElementById('slipHistoryTable')) return;
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const baseSlips = pendingSlips.map((sl, idx) => ({ sl, idx })).filter(({ sl }) => onsiteOk || sl.bizCat !== 'onsite');
  const years = [...new Set(baseSlips.map(({ sl }) => (sl.slipDate || '2026').slice(0, 4)))].sort().reverse();
  const prevY = slipHistYear.value || 'all';
  slipHistYear.innerHTML = '<option value="all">ทุกปี</option>' + years.map(y => `<option value="${y}">ปี ${y}</option>`).join('');
  slipHistYear.value = years.includes(prevY) || prevY === 'all' ? prevY : 'all';

  const prevD = slipHistDay.value || 'all';
  slipHistDay.innerHTML = '<option value="all">ทุกวัน</option>' + Array.from({ length: 31 }, (_, i) => { const dd = String(i + 1).padStart(2, '0'); return `<option value="${dd}">วันที่ ${i + 1}</option>`; }).join('');
  slipHistDay.value = prevD;

  const fy = slipHistYear.value, fm = slipHistMonth.value, fd = slipHistDay.value, fs = slipHistStatus.value;
  const filtered = baseSlips.filter(({ sl }) => {
    const [y, m, d] = (sl.slipDate || '2026-12-09').split('-');
    return (fy === 'all' || y === fy) && (fm === 'all' || m === fm) && (fd === 'all' || d === fd) && (fs === 'all' || sl.status === fs);
  });

  slipHistoryTable.innerHTML = `<thead><tr><th>วัน / เดือน / ปี</th><th>รหัส / หมวด</th><th>ผู้โอน &amp; รายการ</th><th>ยอดโอน</th><th>สถานะ &amp; ผู้ตรวจ</th><th>รายละเอียด</th></tr></thead>
  <tbody>${filtered.length ? filtered.map(({ sl, idx }) => {
    const m = bizCatMeta[sl.bizCat] || bizCatMeta.online;
    const stBadge = sl.status === 'pending' ? '<span class="badge b-yellow">รอตรวจ</span>' : (sl.status === 'approved' ? '<span class="badge b-green">อนุมัติแล้ว</span>' : `<span class="badge b-red">ไม่อนุมัติ</span>`);
    return `<tr>
      <td><strong>${fmtThaiYMD(sl.slipDate)}</strong><div style="font-size:0.74rem; color:var(--gray-muted);">เวลา ${sl.slipTime} น.</div></td>
      <td><strong>${sl.id}</strong><div><span class="badge ${m.badge}">${m.short}</span></div></td>
      <td><strong>${escHtml(sl.stuNick)}</strong><div style="font-size:0.76rem; color:var(--gray-muted);">${escHtml(sl.item)}</div></td>
      <td style="font-weight:700; color:${m.color};">${fmtBaht(sl.amount)}</td>
      <td>${stBadge}<div style="font-size:0.72rem; color:var(--gray-muted); margin-top:2px;">${escHtml(sl.reviewedBy || '-')} ${sl.reviewedAt && sl.reviewedAt !== '-' ? '• ' + sl.reviewedAt : ''}</div></td>
      <td><button class="btn btn-sm btn-outline" onclick="openSlipDetail(${idx})"><i data-lucide="eye"></i> ดูสลิป</button></td>
    </tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center; color:var(--gray-muted);">ไม่พบสลิปตามวัน/เดือน/ปีที่เลือก</td></tr>'}</tbody>`;
  refreshIcons();
}

function renderBookOrdersTable() {
  if (!document.getElementById('adminBookOrdersTable')) return;
  const f = bookOrderStatusFilter.value, rows = f === 'all' ? bookOrders : bookOrders.filter(o => o.status === f);
  adminBookOrdersTable.innerHTML = `<thead><tr><th>ออเดอร์ / วันที่</th><th>ผู้สั่งซื้อ &amp; ที่อยู่จัดส่ง</th><th>หนังสือ / ยอด</th><th>รหัสคลังข้อสอบ</th><th>เลขพัสดุ &amp; สถานะ</th></tr></thead>
  <tbody>${rows.map(o => `<tr>
    <td><strong>${escHtml(o.id)}</strong><div style="font-size:0.74rem; color:var(--gray-muted);">${fmtThaiYMD(o.date)}</div></td>
    <td><strong>${escHtml(o.buyer)}</strong> (${escHtml(o.phone)})<div style="font-size:0.75rem; color:var(--gray-mid); max-width:240px;">${escHtml(o.address)}</div></td>
    <td><div style="font-size:0.8rem; font-weight:600;">${escHtml(o.bookName)}</div><strong style="color:var(--green);">${fmtBaht(o.amount)}</strong></td>
    <td><span class="badge b-green" style="font-family:monospace;">${escHtml(o.bookCode)}</span><div style="font-size:0.72rem; color:var(--gray-muted); margin-top:3px;">${o.codeRedeemed ? 'ใช้ปลดล็อกแล้ว' : 'ยังไม่ถูกใช้'}</div></td>
    <td><div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;"><input class="form-control" style="width:128px; padding:5px 8px; font-size:0.76rem;" id="trk_${o.id}" value="${escHtml(o.tracking)}" placeholder="เลขพัสดุ EMS" /><select class="form-control" style="width:auto; padding:5px 8px; font-size:0.76rem;" id="st_${o.id}"><option value="pending" ${o.status === 'pending' ? 'selected' : ''}>รอตรวจสลิป</option><option value="packing" ${o.status === 'packing' ? 'selected' : ''}>กำลังแพ็ก</option><option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>จัดส่งแล้ว</option></select><button class="btn btn-sm btn-green" onclick="updateBookOrder('${o.id}')">บันทึก</button></div></td>
  </tr>`).join('')}</tbody>`;
}
function updateBookOrder(ordId) {
  const o = bookOrders.find(x => x.id === ordId); if (!o) return;
  const oldV = `สถานะ: ${o.status} • พัสดุ: ${o.tracking || '-'}`;
  o.tracking = document.getElementById('trk_' + ordId).value.trim(); o.status = document.getElementById('st_' + ordId).value;
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `อัปเดตออเดอร์ ${o.id} (${o.buyer})`, oldV, `สถานะ: ${o.status} • พัสดุ: ${o.tracking || '-'}`);
  renderBookOrdersTable(); renderAuditLogs(); showToast(`อัปเดตออเดอร์ ${o.id} และบันทึกประวัติแล้ว`);
}

function renderReceiptHistoryTable() {
  if (!document.getElementById('receiptHistoryTable')) return;
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const baseReceipts = receiptHistory.filter(r => onsiteOk || r.bizCat !== 'onsite');
  const years = [...new Set(baseReceipts.map(r => (r.date || '2026').slice(0, 4)))].sort().reverse();
  const prevY = recHistYearFilter.value || 'all';
  recHistYearFilter.innerHTML = '<option value="all">ทุกปี</option>' + years.map(y => `<option value="${y}">ปี ${y}</option>`).join('');
  recHistYearFilter.value = years.includes(prevY) || prevY === 'all' ? prevY : 'all';

  const prevD = recHistDayFilter.value || 'all';
  recHistDayFilter.innerHTML = '<option value="all">ทุกวัน</option>' + Array.from({ length: 31 }, (_, i) => { const dd = String(i + 1).padStart(2, '0'); return `<option value="${dd}">วันที่ ${i + 1}</option>`; }).join('');
  recHistDayFilter.value = prevD;

  const fy = recHistYearFilter.value, fm = recHistMonthFilter.value, fd = recHistDayFilter.value, cf = recHistCatFilter.value, q = recHistSearch.value.trim().toLowerCase();
  const list = baseReceipts.filter(r => {
    const [y, m, d] = (r.date || '2026-12-09').split('-');
    return (fy === 'all' || y === fy) && (fm === 'all' || m === fm) && (fd === 'all' || d === fd) && (cf === 'all' || r.bizCat === cf) && (!q || `${r.no} ${r.payer} ${r.item}`.toLowerCase().includes(q));
  });
  receiptHistoryTable.innerHTML = `<thead><tr><th>เลขที่ใบเสร็จ</th><th>วัน / เดือน / ปี</th><th>หมวดหมู่</th><th>ผู้ชำระเงิน &amp; รายการ</th><th>ยอดสุทธิ</th><th>พิมพ์ซ้ำ</th></tr></thead>
  <tbody>${list.length ? list.map(r => {
    const m = bizCatMeta[r.bizCat] || bizCatMeta.onsite;
    return `<tr><td><strong>${escHtml(r.no)}</strong></td><td><strong>${fmtThaiYMD(r.date)}</strong><div style="font-size:0.72rem; color:var(--gray-muted);">${r.date}</div></td><td><span class="badge ${m.badge}">${m.short}</span></td><td><strong>${escHtml(r.payer)}</strong><div style="font-size:0.76rem; color:var(--gray-muted);">${escHtml(r.item)} ${r.discount > 0 ? `(ส่วนลด -${fmtBaht(r.discount)})` : ''}</div></td><td style="font-weight:700; color:${m.color};">${fmtBaht(r.net)}</td><td><button class="btn btn-sm btn-outline" onclick="openReceiptFromHistory('${r.no}')"><i data-lucide="printer"></i> PDF</button></td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center; color:var(--gray-muted);">ไม่พบประวัติใบเสร็จตามวัน/เดือน/ปีที่เลือก</td></tr>'}</tbody>`;
  refreshIcons();
}

function renderCalendarHistory() {
  if (!document.getElementById('calendarHistoryList')) return;
  calendarHistoryList.innerHTML = calendarHistory.length ? calendarHistory.map(ch => `<div style="border:1px solid #e6e7ef; border-radius:10px; padding:9px 12px; background:#fff; font-size:0.81rem;">
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
      <div><span class="badge b-orange">${escHtml(ch.action)}</span> <strong style="margin-left:4px;">${escHtml(ch.actor)}</strong></div>
      <span style="font-size:0.74rem; color:var(--gray-muted);">${ch.time}</span>
    </div>
    <div class="audit-diff"><span class="audit-old">เดิม: ${escHtml(ch.oldVal)}</span><span>→</span><span class="audit-new">ใหม่: ${escHtml(ch.newVal)}</span></div>
  </div>`).join('') : '<div style="font-size:0.82rem; color:var(--gray-muted);">ยังไม่มีประวัติการแก้ไขปฏิทิน</div>';
}

function confirmDeleteCalEvent(evId) {
  const idx = calendarEvents.findIndex(e => e.id === evId); if (idx < 0) return;
  const ev = calendarEvents[idx];
  if (!confirm(`ต้องการลบนัดหมาย "${ev.title}" (${ev.date} ${ev.time}) ออกจากปฏิทินหรือไม่?`)) return;
  calendarEvents.splice(idx, 1);
  calendarHistory.unshift({ id: 'CH' + Date.now(), time: nowStamp(), actor: 'แอดมินเมย์', action: 'ลบนัดหมายปฏิทิน', oldVal: `${ev.date} ${ev.time} • ${ev.title} (${ev.owner})`, newVal: 'ลบออกจากปฏิทินแล้ว' });
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'ลบนัดหมายปฏิทิน', `${ev.date} ${ev.time} ${ev.title}`, 'ลบแล้ว');
  renderAdminPortal(); showToast('ลบนัดหมายและบันทึกประวัติปฏิทินแล้ว');
}

function quickChangeStudentStatus(stuId, newStatus) {
  const s = students.find(x => x.id === stuId); if (!s) return;
  const oldLabel = (stuStatusMeta[s.status] || { label: s.status }).label;
  const newLabel = (stuStatusMeta[newStatus] || { label: newStatus }).label;
  s.status = newStatus;
  logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', `เปลี่ยนสถานะนักเรียน ${s.nick}`, oldLabel, newLabel);
  renderAdminPortal();
  showToast(`อัปเดตสถานะ "${s.nick}" เป็น "${newLabel}" และบันทึกประวัติแล้ว`);
}

function renderAdminPortal() {
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  applyAdminOnsiteVisibility();
  const visibleStudents = students.filter(s => onsiteOk || s.mode !== 'onsite');
  const visibleCourses = courses.filter(c => onsiteOk || c.cat !== 'onsite');
  admKpiStudents.textContent = visibleStudents.filter(s => s.status === 'active').length + ' คน';
  admKpiTutors.textContent = tutors.length + ' คน';
  admKpiSlips.textContent = pendingSlips.filter(s => s.status === 'pending' && (onsiteOk || s.bizCat !== 'onsite')).length + ' รายการ';
  admKpiBooks.textContent = `${shopBooks.length} เล่ม / ${bookOrders.length} ออเดอร์`;
  renderAdminNotifs();

  const pendOnly = pendingSlips.map((sl, i) => ({ sl, i })).filter(({ sl }) => sl.status === 'pending' && (onsiteOk || sl.bizCat !== 'onsite'));
  pendingSlipsList.innerHTML = pendOnly.length ? pendOnly.map(({ sl, i }) => {
    const m = bizCatMeta[sl.bizCat] || bizCatMeta.online;
    return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px; border:1px solid var(--yellow); border-radius:12px; background:var(--yellow-bg);">
      <div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:3px;"><span class="badge ${m.badge}">${m.short}</span><strong>${escHtml(sl.stuNick)}</strong> — ${escHtml(sl.item)} <span class="badge b-yellow">รอตรวจสอบ</span></div>
        <div style="font-size:0.78rem; color:var(--gray-muted);">โอนวันที่ ${fmtThaiYMD(sl.slipDate)} เวลา ${sl.slipTime} น. • <strong>${fmtBaht(sl.amount)}</strong></div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-sm btn-outline" onclick="openSlipDetail(${i})"><i data-lucide="eye"></i> ดูรายละเอียดสลิป</button>
        <button class="btn btn-sm btn-green" onclick="approveSlip(${i})">อนุมัติ</button>
        <button class="btn btn-sm btn-red" onclick="rejectSlip(${i})">ไม่อนุมัติ</button>
      </div>
    </div>`;
  }).join('') : '<div style="font-size:0.84rem; color:var(--green); font-weight:600;">ตรวจสลิปที่รอค้างครบทุกรายการแล้ว (ดูประวัติทั้งหมดได้จากตารางด้านล่าง)</div>';

  renderSlipHistoryTable();
  loadCmsEditorValues();
  if (document.getElementById('adminHofList')) {
    adminHofList.innerHTML = hallOfFame.map((h, i) => `<div class="card"><img src="${h.img}" class="card-cover" style="height:110px;"/><div class="card-body"><span class="badge b-yellow">${escHtml(h.badge)}</span><div style="font-weight:700; font-size:0.86rem; margin:4px 0;">${escHtml(h.name)}</div><div style="font-size:0.76rem; color:var(--gray-muted); margin-bottom:8px;">${escHtml(h.caption)}</div><button class="btn btn-sm btn-red" onclick="deleteHof(${i})">ลบ</button></div></div>`).join('');
  }
  editMakeupPolicyText.value = rateTableConfig.makeupPolicy; editSingleChapterRate.value = rateTableConfig.singleChapter;
  adminRateRowsEditor.innerHTML = rateTableConfig.rows.map((r, i) => `<div style="display:grid; grid-template-columns:1.2fr 1fr 1fr 1fr; gap:6px;"><input class="form-control" id="rt_l_${i}" value="${escHtml(r.level)}"/><input class="form-control" id="rt_m_${i}" value="${escHtml(r.math)}"/><input class="form-control" id="rt_s_${i}" value="${escHtml(r.sci)}"/><input class="form-control" id="rt_e_${i}" value="${escHtml(r.eng)}"/></div>`).join('');
  adminCourseList.innerHTML = visibleCourses.map((c) => {
    const i = courses.indexOf(c);
    const lesson = getCourseLessonData(c.id, c.name);
    const pCnt = lesson.parts ? lesson.parts.length : 0;
    const pv = getCoursePreviewData(c.id, c);
    const hasRealPv = Boolean(pv && (pv.url || '').trim());
    const pvBadge = !pv.enabled
      ? '<span class="badge b-gray" style="font-size:0.66rem;">ปิดพรีวิว</span>'
      : (hasRealPv ? '<span class="badge b-green" style="font-size:0.66rem;">✓ มีคลิปพรีวิวจริง</span>' : '<span class="badge b-yellow" style="font-size:0.66rem;">รอใส่คลิปพรีวิว</span>');
    return `<div class="card"><img src="${c.img}" class="card-cover" style="height:105px;"/><div class="card-body">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; flex-wrap:wrap; margin-bottom:4px;">
        <div style="display:flex; gap:4px; flex-wrap:wrap;">
          <span class="badge b-blue" style="font-size:0.66rem;">${pCnt} พาร์ท</span>
          ${pvBadge}
        </div>
        <strong style="font-size:0.78rem; color:var(--orange);">${escHtml(c.price)}</strong>
      </div>
      <div style="font-weight:700; font-size:0.86rem; margin-bottom:6px;">${escHtml(c.name)}</div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        <button class="btn btn-sm btn-orange" onclick="openCoursePreviewsManager('${c.id}')"><i data-lucide="play-circle"></i> พรีวิว</button>
        <button class="btn btn-sm btn-blue" onclick="openCourseVideosManager('${c.id}')"><i data-lucide="film"></i> คลิป (${pCnt})</button>
        <button class="btn btn-sm btn-yellow" onclick="editCourse('${c.id}')">แก้ไข</button>
        <button class="btn btn-sm btn-red" onclick="deleteCourse(${i})">ลบ</button>
      </div>
    </div></div>`;
  }).join('');
  renderAdminCoursePreviewsManager();
  renderAdminCourseVideos();
  renderBookOrdersTable();
  adminBookList.innerHTML = shopBooks.map((b, i) => {
    const st = Number(b.stock ?? 0), out = st <= 0;
    return `<div class="card" style="${out ? 'border-color:#fecaca;' : ''}">
      <div style="position:relative;"><img src="${b.img}" class="card-cover" style="height:110px;"/>${out ? '<div class="book-soldout-ribbon"><span class="book-soldout-pill" style="font-size:0.74rem; padding:4px 10px;">หนังสือหมดแล้ว</span></div>' : ''}</div>
      <div class="card-body">
        <div style="display:flex; justify-content:space-between; gap:5px; flex-wrap:wrap;">
          <span class="badge b-green">${b.price} บ.</span>
          <span class="badge ${out ? 'b-red' : (st <= 5 ? 'b-yellow' : 'b-blue')}">${out ? 'หนังสือหมดแล้ว (0 เล่ม)' : 'คงเหลือ ' + st + ' เล่ม'}</span>
        </div>
        <div style="font-weight:700; font-size:0.86rem; margin:6px 0;">${escHtml(b.name)}</div>
        <div class="stock-inline-ctrl" style="margin-bottom:8px; padding:7px; background:#f8f9fc; border-radius:9px; border:1px solid #e6e7ef;">
          <input type="number" id="admBookQty_${b.id}" class="form-control stock-inline-input" value="20" min="1" title="ระบุจำนวนเล่มที่ต้องการเพิ่มหรือปรับ" />
          <button class="btn btn-sm btn-green" onclick="adjustBookStockCustom('${b.id}', 1)" title="เพิ่มสต็อกตามจำนวนที่กรอก">+ เพิ่มสต็อก</button>
          <button class="btn btn-sm btn-outline" onclick="setBookStockCustom('${b.id}')" title="ตั้งค่าสต็อกให้เท่ากับตัวเลขที่กรอก">ตั้งค่า</button>
          <button class="btn btn-sm btn-red" onclick="markBookOutOfStock('${b.id}')" title="ตั้งสถานะหนังสือหมด (0 เล่ม)">หมด (0)</button>
        </div>
        <div style="display:flex; gap:6px;"><button class="btn btn-sm btn-outline" onclick="openBookPreview('${b.id}')">พรีวิวแนวตั้ง</button><button class="btn btn-sm btn-red" onclick="deleteBook(${i})">ลบ</button></div>
      </div>
    </div>`;
  }).join('');
  if (document.getElementById('adminNewsList')) adminNewsList.innerHTML = newsItems.map((n, i) => `<div class="card"><img src="${n.img}" class="card-cover" style="height:100px;"/><div class="card-body"><div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span class="badge ${n.source === 'LINE OA' ? 'b-green' : 'b-blue'}">${escHtml(n.source || 'เว็บ')}</span><span style="font-size:0.72rem; color:var(--gray-muted);">${n.date}</span></div><div style="font-weight:700; font-size:0.86rem; margin-bottom:6px;">${escHtml(n.title)}</div><button class="btn btn-sm btn-red" onclick="deleteNews(${i})">ลบข่าว</button></div></div>`).join('');
  adminTutorList.innerHTML = tutors.map((t, i) => {
    const pic = t.photo || makeStudentAvatar(t.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);
    return `<div class="card"><div class="card-body">
      <div style="display:flex; gap:12px; align-items:flex-start; margin-bottom:8px;">
        <img src="${pic}" alt="${escHtml(t.nick)}" style="width:60px; height:60px; border-radius:50%; object-fit:cover; border:2.5px solid var(--orange); flex-shrink:0; background:#fff;" />
        <div style="flex:1; min-width:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="color:var(--blue-deep); font-size:0.96rem;">${escHtml(t.nick)}</strong>
            <span class="badge b-orange">฿${Number(t.hourlyRate || 350).toLocaleString()}/ชม.</span>
          </div>
          <div style="font-size:0.8rem; color:var(--gray-dark);">${escHtml(t.full)} • โทร ${escHtml(t.phone || '-')}</div>
          <div style="font-size:0.75rem; color:var(--gray-muted); margin-top:2px;">${escHtml(t.spec || '-')} • ${escHtml(t.bio || '-')}</div>
        </div>
      </div>
      <div style="font-size:0.76rem; color:var(--gray-mid); background:#f8fafc; padding:7px 10px; border-radius:8px; margin-bottom:8px;">
        <div><strong>บัตร ปชช.:</strong> ${escHtml(t.idCard || '-')} • <strong>บัญชี:</strong> ${escHtml(t.bankName || '-')} ${escHtml(t.bankAcc || '')}</div>
        <div><strong>เหมา:</strong> ${fmtBaht(t.basePay)}/ห้อง (เกิน ${t.threshold} คน +${fmtBaht(t.bonusPerHead)}/คน)</div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:10px;">
        <button type="button" class="badge ${t.resumeFile ? 'b-green' : 'b-gray'}" style="border:none; cursor:pointer;" onclick="openTutorDocFile('${t.id}','resumeFile')">📄 Resume ${t.resumeFile ? '✓' : 'ยังไม่แนบ'}</button>
        <button type="button" class="badge ${t.idCardFile ? 'b-green' : 'b-gray'}" style="border:none; cursor:pointer;" onclick="openTutorDocFile('${t.id}','idCardFile')">🪪 สำเนาบัตร ${t.idCardFile ? '✓' : 'ยังไม่แนบ'}</button>
        ${t.extraDocFile ? `<button type="button" class="badge b-blue" style="border:none; cursor:pointer;" onclick="openTutorDocFile('${t.id}','extraDocFile')">🎓 เอกสารเสริม ✓</button>` : ''}
        <span class="badge ${t.contractSigned ? 'b-blue' : 'b-red'}">${t.contractSigned ? '✓ ลงนามสัญญาแล้ว' : 'รอลงนามสัญญา'}</span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-yellow" onclick="editTutor('${t.id}')"><i data-lucide="pen"></i> แก้ไข</button>
        <button type="button" class="btn btn-sm btn-blue" onclick="generateTutorContractPDF('${t.id}')"><i data-lucide="file-text"></i> สัญญา (PDF)</button>
        <button type="button" class="btn btn-sm btn-outline" style="color:var(--red);" onclick="deleteTutor(${i})">เอาออก</button>
      </div>
    </div></div>`;
  }).join('');

  // Admin Student Lifecycle KPIs & Roster
  if (document.getElementById('adminStuStatusKpis')) {
    const cAct = students.filter(s => s.status === 'active').length;
    const cPau = students.filter(s => s.status === 'paused').length;
    const cLeft = students.filter(s => s.status === 'left' || s.status === 'cancelled').length;
    const cCash = students.filter(s => s.payChannel === 'cash_counter').length;
    adminStuStatusKpis.innerHTML = `
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">กำลังเรียนอยู่</div><div style="font-size:1.45rem; font-weight:700; color:var(--green);">${cAct} คน</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">พักการเรียนชั่วคราว</div><div style="font-size:1.45rem; font-weight:700; color:var(--orange);">${cPau} คน</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">ออกแล้ว / ยกเลิกสมัคร</div><div style="font-size:1.45rem; font-weight:700; color:var(--red);">${cLeft} คน</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">รับเงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จ)</div><div style="font-size:1.45rem; font-weight:700; color:var(--blue-deep);">${cCash} คน</div></div></div>`;
  }
  const stF = document.getElementById('admStuStatusFilter') ? admStuStatusFilter.value : 'all';
  const pyF = document.getElementById('admStuPayFilter') ? admStuPayFilter.value : 'all';
  const stuFiltered = visibleStudents.filter(s => (stF === 'all' || s.status === stF) && (pyF === 'all' || (s.payChannel || 'bank_transfer') === pyF));
  adminStudentRoster.innerHTML = stuFiltered.length ? stuFiltered.map(s => {
    const rm = onsiteOk ? onsiteRooms.find(r => r.id === s.roomId) : null;
    const mkCnt = onsiteOk ? studentMakeupRecords.filter(m => m.stuId === s.id).length : 0;
    const sm = stuStatusMeta[s.status] || stuStatusMeta.active;
    const isCash = s.payChannel === 'cash_counter';
    return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px; border:1px solid #e6e7ef; border-radius:13px; background:#fff;">
      <div style="display:flex; align-items:center; gap:11px; flex:1; min-width:240px;">
        <img src="${s.photo || makeStudentAvatar(s.nick, '#e0e7ff', '#c7d2fe', '#39345c', false)}" alt="${escHtml(s.nick)}" style="width:48px; height:48px; border-radius:50%; object-fit:cover; border:2px solid #e2e4ee; flex-shrink:0;" />
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;"><strong>${escHtml(s.nick)}</strong> ${onsiteOk && s.examCode ? `<span class="badge b-orange" style="font-family:monospace;">รหัสสอบ ${escHtml(s.examCode)}</span>` : ''} <span style="font-size:0.78rem; color:var(--gray-muted);">(${escHtml(s.grade)} • ${escHtml(s.school)})</span></div>
          <div style="margin-top:4px; display:flex; gap:5px; flex-wrap:wrap;">
            <span class="badge ${sm.badge}">${sm.label}</span>
            <span class="badge ${isCash ? 'b-yellow' : 'b-blue'}">${isCash ? 'เงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จ)' : 'โอนผ่านบัญชีธนาคาร'}</span>
            <span class="badge b-gray">${rm ? escHtml(rm.label) : (s.mode === 'ocsc' ? 'สายสอบราชการ' : s.mode === 'special' ? 'สายสอบวิศวะ' : 'ออนไลน์')}</span>
            ${mkCnt > 0 ? `<span class="badge b-red">ชดเชยออนไลน์ ${mkCnt} รายการ</span>` : ''}
          </div>
          ${s.statusNote && s.statusNote !== '-' ? `<div style="font-size:0.73rem; color:var(--gray-muted); margin-top:3px;">หมายเหตุ: ${escHtml(s.statusNote)}</div>` : ''}
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <select class="form-control" style="width:auto; padding:5px 8px; font-size:0.75rem;" onchange="quickChangeStudentStatus('${s.id}', this.value)" title="เปลี่ยนสถานะการเรียนทันที">
          <option value="active" ${s.status === 'active' ? 'selected' : ''}>กำลังเรียนอยู่</option>
          <option value="paused" ${s.status === 'paused' ? 'selected' : ''}>พักการเรียน</option>
          <option value="left" ${s.status === 'left' ? 'selected' : ''}>ออกแล้ว/จบแล้ว</option>
          <option value="cancelled" ${s.status === 'cancelled' ? 'selected' : ''}>ยกเลิกสมัคร</option>
        </select>
        <button class="btn btn-sm btn-yellow" onclick="openEditStudentModal('${s.id}')">แก้ไข</button>
        ${onsiteOk && s.mode === 'onsite' ? `<button class="btn btn-sm btn-orange" onclick="openMakeupPage('${s.id}')"><i data-lucide="layers"></i> ชดเชย</button>` : ''}
        ${onsiteOk && s.mode === 'onsite' ? `<button class="btn btn-sm btn-outline" onclick="generateOnsiteAppPDF('${s.id}')"><i data-lucide="file-text"></i> ใบสมัคร</button>` : ''}
        <button class="btn btn-sm btn-blue" onclick="quickOpenReceiptForStudent('${s.id}')"><i data-lucide="printer"></i> ใบเสร็จ</button>
      </div>
    </div>`;
  }).join('') : '<div style="text-align:center; padding:18px; color:var(--gray-muted);">ไม่พบรายชื่อนักเรียนตามตัวกรองที่เลือก</div>';

  if (document.getElementById('recStuSelect')) {
    recStuSelect.innerHTML = visibleStudents.map(s => `<option value="${s.id}">${escHtml(s.nick)} (${escHtml(s.grade)})</option>`).join('');
    appFormStuSelect.innerHTML = students.filter(s => s.mode === 'onsite').map(s => `<option value="${s.id}">${escHtml(s.nick)} — ${escHtml(s.full)} (${escHtml(s.grade)})</option>`).join('');
  }
  if (typeof renderExecExamBank === 'function') renderExecExamBank();
  renderAdminOnsiteStatusBanner(); renderAdminManualLedgerList(); renderCmsLayoutManager(); renderAdminCareersManager(); renderReceiptHistoryTable(); renderParentFeedbackLists(); renderAuditLogs(); renderGoogleCalendar('adminGcalContainer', true); renderCalendarHistory(); if (typeof renderAdminLineOaHub === 'function') renderAdminLineOaHub(); refreshIcons();
}

function onSelectReceiptStudent() { const s = students.find(x => x.id === recStuSelect.value); if (!s) return; const credit = tutorAbsenceCredits.find(c => c.actionType === 'discount_next_month' && c.affectedStudents.includes(s.id)); if (credit) { recDiscount.value = credit.amountPerStu; recNote.value = `หักส่วนลดกรณี ${credit.tutorNick} ลาสอนวันที่ ${credit.date}`; } else { recDiscount.value = 0; recNote.value = ''; } }
function quickOpenReceiptForStudent(stuId) { switchAdminTab('docs'); recStuSelect.value = stuId; onSelectReceiptStudent(); }
function openSlipDetail(i) {
  const sl = pendingSlips[i]; if (!sl) return; const m = bizCatMeta[sl.bizCat] || bizCatMeta.online;
  slipDetailBody.innerHTML = `
    <div style="text-align:center; margin-bottom:12px;"><img src="${sl.slipImg}" style="max-width:100%; max-height:240px; border-radius:12px; border:1px solid var(--gray-border);"/></div>
    <table class="doc-print-table">
      <tr><th style="width:32%;">รหัสสลิป</th><td>${sl.id} • <span class="badge ${m.badge}">${m.label}</span></td></tr>
      <tr><th>ผู้สมัคร / บัญชี</th><td><strong>${escHtml(sl.stuFull || sl.stuNick)}</strong> (${escHtml(sl.stuNick)}) ${sl.username && sl.username !== '-' ? '• User: <code>' + escHtml(sl.username) + '</code>' : ''}</td></tr>
      <tr><th>ผู้ปกครอง / ติดต่อ</th><td>${escHtml(sl.parentInfo || '-')}</td></tr>
      <tr><th>รายการที่ชำระ</th><td>${escHtml(sl.item)}</td></tr>
      <tr><th>วัน-เวลาโอน &amp; ยอดเงิน</th><td>${fmtThaiYMD(sl.slipDate)} เวลา ${sl.slipTime} น. • <strong style="color:var(--blue);">${fmtBaht(sl.amount)}</strong></td></tr>
      <tr><th>ผู้ตรวจสอบ &amp; สถานะ</th><td><strong>${sl.status === 'pending' ? 'รอตรวจสอบ' : (sl.status === 'approved' ? 'อนุมัติแล้ว' : 'ไม่อนุมัติ (' + escHtml(sl.rejectReason) + ')')}</strong> (${escHtml(sl.reviewedBy || '-')} ${sl.reviewedAt && sl.reviewedAt !== '-' ? '• ' + sl.reviewedAt : ''})</td></tr>
    </table>
    ${sl.status === 'pending' ? `<div class="form-group"><label>เหตุผลกรณีไม่อนุมัติ</label><input id="slipRejectReasonInput" class="form-control" placeholder="เช่น ยอดโอนไม่ครบ / สลิปไม่ชัดเจน / สลิปซ้ำ" /></div><div style="display:flex; gap:8px; flex-wrap:wrap;"><button class="btn btn-green" style="flex:1;" onclick="approveSlip(${i}); closeModal('slipDetailModal');"><i data-lucide="check"></i> อนุมัติ &amp; ลงบัญชีอัตโนมัติ</button><button class="btn btn-red" style="flex:1;" onclick="rejectSlip(${i}, document.getElementById('slipRejectReasonInput').value); closeModal('slipDetailModal');"><i data-lucide="x-circle"></i> ไม่อนุมัติสลิปนี้</button></div>` : `<button class="btn btn-blue" style="width:100%;" onclick="closeModal('slipDetailModal'); openReceiptForSlip(${i});"><i data-lucide="printer"></i> พิมพ์ใบเสร็จรับเงิน (PDF)</button>`}`;
  slipDetailModal.classList.add('open'); refreshIcons();
}
function approveSlip(i) {
  const sl = pendingSlips[i]; if (!sl) return;
  const prev = sl.status; sl.status = 'approved'; sl.reviewedBy = 'แอดมินเมย์'; sl.reviewedAt = nowStamp();
  const m = bizCatMeta[sl.bizCat] || bizCatMeta.online;
  ledger.unshift({ id: 'TX' + Date.now(), date: sl.slipDate, type: 'income', bizCat: sl.bizCat || 'online', taxTag: m.taxTag, title: `${sl.stuNick}: ${sl.item}`, amount: sl.amount, method: 'PromptPay / โอนเงิน', billImg: sl.slipImg });
  logAudit('แอดมินเมย์', 'สลิป/การเงิน', `อนุมัติสลิป ${sl.id} (${sl.stuNick})`, `สถานะ: ${prev}`, `สถานะ: approved (+${fmtBaht(sl.amount)} หมวด ${m.short})`);
  renderAdminPortal(); showToast('อนุมัติสลิป เปิดสิทธิ์ และเก็บไว้ในประวัติสลิปเรียบร้อย');
}
function rejectSlip(i, reasonFromModal) {
  const sl = pendingSlips[i]; if (!sl) return;
  const reason = (reasonFromModal !== undefined ? reasonFromModal : prompt('ระบุเหตุผลที่ไม่อนุมัติสลิปนี้:', 'ยอดโอนไม่ตรงกับราคาคอร์ส'));
  if (reason === null) return;
  const prev = sl.status; sl.status = 'rejected'; sl.rejectReason = reason.trim() || 'สลิปไม่ผ่านการตรวจสอบ'; sl.reviewedBy = 'แอดมินเมย์'; sl.reviewedAt = nowStamp();
  logAudit('แอดมินเมย์', 'สลิป/การเงิน', `ไม่อนุมัติสลิป ${sl.id} (${sl.stuNick})`, `สถานะ: ${prev}`, `สถานะ: rejected (${sl.rejectReason})`);
  renderAdminPortal(); showToast(`ปฏิเสธสลิป ${sl.id} และบันทึกไว้ในประวัติสลิปแล้ว`);
}
function saveRateTableEdits() { const oldSummary = `${rateTableConfig.rows[0].level}: ${rateTableConfig.rows[0].math}`; rateTableConfig.makeupPolicy = editMakeupPolicyText.value; rateTableConfig.singleChapter = editSingleChapterRate.value; rateTableConfig.rows.forEach((r, i) => { r.level = document.getElementById('rt_l_' + i).value; r.math = document.getElementById('rt_m_' + i).value; r.sci = document.getElementById('rt_s_' + i).value; r.eng = document.getElementById('rt_e_' + i).value; }); logAudit('แอดมินเมย์', 'คอร์ส/ราคา', 'แก้ไขตารางอัตราค่าบริการเรียนสด', oldSummary, `${rateTableConfig.rows[0].level}: ${rateTableConfig.rows[0].math}`); renderPublicRateTable(); renderAdminPortal(); showToast('อัปเดตตารางราคาขึ้นหน้าเว็บและบันทึกประวัติแล้ว'); }
function switchCourseSubTab(sub, btn) {
  document.querySelectorAll('.course-sub-view').forEach(e => e.style.display = 'none');
  document.getElementById('courseSub_' + sub).style.display = 'block';
  document.querySelectorAll('#admin_courses .subtab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sub === 'videos') renderAdminCourseVideos();
  if (sub === 'previews') renderAdminCoursePreviewsManager();
  refreshIcons();
}
function openCourseVideosManager(courseId) {
  switchCourseSubTab('videos', document.getElementById('courseSubBtn_videos'));
  if (document.getElementById('cvCourseSelect')) {
    renderAdminCourseVideos(courseId);
  }
}
function openCoursePreviewsManager(courseId) {
  switchCourseSubTab('previews', document.getElementById('courseSubBtn_previews'));
  renderAdminCoursePreviewsManager(courseId);
}

// ==================== SYSTEMATIC COURSE VIDEO PREVIEW MANAGER (ADMIN) ====================
let _adminSelectedPreviewCourseId = '';
let _adminPreviewUploadBlobUrl = '';

function renderAdminCoursePreviewsManager(forceCourseId) {
  const listEl = document.getElementById('adminPreviewCourseList');
  const kpiEl = document.getElementById('adminPreviewKpis');
  if (!listEl) return;

  const trackLabels = { online: 'สายนักเรียน Online', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ', onsite: 'เรียนสด On-site' };
  const trackBadges = { online: 'b-blue', ocsc: 'b-red', special: 'b-yellow', onsite: 'b-orange' };

  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const visibleCoursePool = courses.filter(c => onsiteOk || c.cat !== 'onsite');
  const allStats = visibleCoursePool.map(c => ({ c, pv: getCoursePreviewData(c.id, c) }));
  const totalCnt = allStats.length;
  const realCnt = allStats.filter(x => Boolean((x.pv.url || '').trim())).length;
  const missingCnt = allStats.filter(x => x.pv.enabled && !(x.pv.url || '').trim()).length;
  const enabledCnt = allStats.filter(x => x.pv.enabled).length;

  if (kpiEl) {
    kpiEl.innerHTML = `
      <div class="card"><div class="card-body"><div style="font-size:0.75rem; color:var(--gray-muted);">คอร์สทั้งหมดในระบบ</div><div style="font-size:1.45rem; font-weight:700; color:var(--blue-deep);">${totalCnt} คอร์ส</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.75rem; color:var(--gray-muted);">ใส่คลิปพรีวิวจริงแล้ว</div><div style="font-size:1.45rem; font-weight:700; color:var(--green);">${realCnt} คอร์ส</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.75rem; color:var(--gray-muted);">เปิดพรีวิวแต่รอใส่คลิปจริง</div><div style="font-size:1.45rem; font-weight:700; color:var(--orange);">${missingCnt} คอร์ส</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.75rem; color:var(--gray-muted);">เปิดแสดงพรีวิวบนหน้าเว็บ/สมัคร</div><div style="font-size:1.45rem; font-weight:700; color:var(--blue);">${enabledCnt} คอร์ส</div></div></div>`;
  }

  const tf = document.getElementById('pvFilterTrack') ? pvFilterTrack.value : 'all';
  const sf = document.getElementById('pvFilterStatus') ? pvFilterStatus.value : 'all';
  const q = document.getElementById('pvFilterSearch') ? pvFilterSearch.value.trim().toLowerCase() : '';

  const filtered = allStats.filter(({ c, pv }) => {
    const hasReal = Boolean((pv.url || '').trim());
    if (tf !== 'all' && c.cat !== tf) return false;
    if (sf === 'has_real' && !hasReal) return false;
    if (sf === 'missing_real' && hasReal) return false;
    if (sf === 'disabled' && pv.enabled) return false;
    if (q && !`${c.name} ${pv.title || ''} ${c.gradeTag || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (forceCourseId && courses.some(c => c.id === forceCourseId)) {
    _adminSelectedPreviewCourseId = forceCourseId;
  } else if (!_adminSelectedPreviewCourseId || !courses.some(c => c.id === _adminSelectedPreviewCourseId)) {
    _adminSelectedPreviewCourseId = (filtered[0] && filtered[0].c.id) || (courses[0] && courses[0].id) || '';
  }

  listEl.innerHTML = filtered.length ? filtered.map(({ c, pv }) => {
    const isSel = c.id === _adminSelectedPreviewCourseId;
    const hasReal = Boolean((pv.url || '').trim());
    const srcLabel = !hasReal
      ? '<span class="badge b-yellow" style="font-size:0.67rem;">รอใส่คลิปจริง</span>'
      : (extractYoutubeVideoId(pv.url)
        ? '<span class="badge b-green" style="font-size:0.67rem;">✓ YouTube จริง</span>'
        : '<span class="badge b-green" style="font-size:0.67rem;">✓ วิดีโออัปโหลด/MP4</span>');
    return `<div onclick="selectAdminPreviewCourse('${c.id}')" style="cursor:pointer; border:1.5px solid ${isSel ? 'var(--blue)' : '#e6e7ef'}; background:${isSel ? '#f2f4ff' : '#fff'}; border-radius:12px; padding:10px 12px; transition:0.16s;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
        <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
          <span class="badge ${trackBadges[c.cat] || 'b-gray'}" style="font-size:0.66rem;">${escHtml(trackLabels[c.cat] || c.cat)}${c.cat === 'online' && c.gradeTag ? ' ' + escHtml(c.gradeTag) : ''}</span>
          ${srcLabel}
          <span class="badge ${pv.enabled ? 'b-blue' : 'b-gray'}" style="font-size:0.66rem;">${pv.enabled ? 'เปิดแสดง' : 'ปิดซ่อน'}</span>
        </div>
        <button type="button" class="btn btn-sm ${pv.enabled ? 'btn-outline' : 'btn-green'}" style="padding:2px 8px; font-size:0.7rem;" onclick="event.stopPropagation(); toggleCoursePreviewEnabledQuick('${c.id}')">
          ${pv.enabled ? 'ปิดพรีวิว' : 'เปิดพรีวิว'}
        </button>
      </div>
      <div style="font-weight:700; font-size:0.84rem; color:var(--blue-deep);">${escHtml(c.name)}</div>
      <div style="font-size:0.74rem; color:var(--gray-muted); margin-top:2px;">${escHtml(pv.title || '-')} • ยาว ${escHtml(pv.duration || '04:30')} • อัปเดต ${escHtml(pv.updatedAt || '-')}</div>
    </div>`;
  }).join('') : '<div style="text-align:center; padding:22px; color:var(--gray-muted); border:1px dashed #cbd5e1; border-radius:12px;">ไม่พบคอร์สตามเงื่อนไขที่กรอง</div>';

  if (_adminSelectedPreviewCourseId) {
    loadAdminPreviewEditor(_adminSelectedPreviewCourseId);
  }
  refreshIcons();
}

function selectAdminPreviewCourse(courseId) {
  _adminSelectedPreviewCourseId = courseId;
  _adminPreviewUploadBlobUrl = '';
  if (document.getElementById('pvEdFile')) pvEdFile.value = '';
  renderAdminCoursePreviewsManager(courseId);
}

function loadAdminPreviewEditor(courseId) {
  const c = courses.find(x => x.id === courseId);
  if (!c || !document.getElementById('pvEdCourseId')) return;
  const pv = getCoursePreviewData(c.id, c);
  const trackLabels = { online: 'สายนักเรียน Online', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ', onsite: 'เรียนสด On-site' };
  pvEdCourseId.value = c.id;
  pvEdTrackBadge.textContent = `${trackLabels[c.cat] || c.cat} • ${c.price}`;
  pvEdCourseHeading.textContent = c.name;
  pvEdEnabled.checked = Boolean(pv.enabled);
  pvEdTitle.value = pv.title || `ตัวอย่างการสอน: ${c.name}`;
  pvEdDuration.value = pv.duration || '04:30';
  pvEdHighlights.value = pv.highlights || '';
  pvEdUrl.value = pv.url || '';
  renderAdminPreviewLivePlayer();
}

async function onSelectAdminPreviewVideoFile(fileInput) {
  const f = fileInput && fileInput.files && fileInput.files[0];
  if (!f) return;
  const cid = document.getElementById('pvEdCourseId') ? (pvEdCourseId.value || 'preview') : 'preview';
  if (typeof ReanchillMedia !== 'undefined' && ReanchillMedia.isReady()) {
    showToast(`กำลังอัปโหลดคลิปพรีวิว "${f.name}" เข้า Cloudflare R2...`);
    try {
      const uploaded = await ReanchillMedia.uploadFile(f, { category: 'previews', entityId: cid });
      _adminPreviewUploadBlobUrl = uploaded.url;
      pvEdUrl.value = uploaded.url;
      renderAdminPreviewLivePlayer();
      showToast(`อัปโหลดคลิปพรีวิว "${f.name}" เข้า Cloudflare R2 สำเร็จ! กดปุ่มบันทึกเพื่อเผยแพร่`);
      return;
    } catch (err) {
      showToast(`อัปโหลดคลิปพรีวิวเข้า R2 ไม่สำเร็จ: ${err.message}`);
      return;
    }
  }
  _adminPreviewUploadBlobUrl = URL.createObjectURL(f);
  pvEdUrl.value = _adminPreviewUploadBlobUrl;
  renderAdminPreviewLivePlayer();
  showToast(`โหลดไฟล์คลิปพรีวิว "${f.name}" พร้อมพรีวิวแล้ว — กดปุ่มบันทึกเพื่อเผยแพร่ขึ้นหน้าเว็บ`);
}

function renderAdminPreviewLivePlayer() {
  const stage = document.getElementById('pvEdLivePlayer');
  const cid = document.getElementById('pvEdCourseId') ? pvEdCourseId.value : '';
  if (!stage || !cid) return;
  const draftUrl = (pvEdUrl.value || '').trim();
  const ytId = extractYoutubeVideoId(draftUrl);
  if (ytId) {
    stage.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1" style="width:100%; height:220px; border:none; display:block;" allowfullscreen></iframe>`;
  } else if (draftUrl && (draftUrl.startsWith('blob:') || draftUrl.startsWith('data:video/') || draftUrl.startsWith('/api/media/') || /\.(mp4|webm|ogg|mov)(\?|$)/i.test(draftUrl))) {
    stage.innerHTML = `<video src="${escHtml(draftUrl)}" controls playsinline style="width:100%; max-height:220px; background:#000; display:block;"></video>`;
  } else {
    stage.innerHTML = `<div style="padding:20px 14px; text-align:center; color:#fde68a; font-size:0.79rem; background:#1e293b;">ยังไม่ได้ใส่ลิงก์ YouTube หรืออัปโหลดไฟล์ MP4 — วางลิงก์ด้านบนเพื่อทดสอบเล่นคลิปจริงก่อนบันทึก</div>`;
  }
}

function copyPart1UrlToCoursePreview() {
  const cid = pvEdCourseId.value;
  if (!cid) return;
  const lesson = courseVideoLibrary[cid];
  const part1 = lesson && lesson.parts && lesson.parts.find(p => (p.url || '').trim());
  if (!part1) return showToast('คอร์สนี้ยังไม่มีพาร์ทวิดีโอที่แนบลิงก์จริงไว้ในแท็บ "อัปโหลดวิดีโอบทเรียน"');
  pvEdUrl.value = part1.url;
  if (!pvEdTitle.value.trim()) pvEdTitle.value = `ตัวอย่าง: ${part1.title}`;
  renderAdminPreviewLivePlayer();
  showToast(`ดึงลิงก์วิดีโอจาก "${part1.label}" มาใส่ในช่องพรีวิวแล้ว! กดบันทึกได้เลย`);
}

function saveAdminCoursePreview() {
  const cid = pvEdCourseId.value;
  const c = courses.find(x => x.id === cid);
  if (!c) return showToast('กรุณาเลือกคอร์สก่อนบันทึก');
  const pv = getCoursePreviewData(c.id, c);
  const oldSummary = `${pv.enabled ? 'เปิด' : 'ปิด'} • ${pv.url ? 'มีคลิปจริง' : 'ยังไม่มีคลิป'}`;
  const url = (pvEdUrl.value || '').trim();
  const sourceType = extractYoutubeVideoId(url) ? 'youtube' : (url.startsWith('blob:') ? 'upload' : (url ? 'mp4' : 'demo'));

  coursePreviewLibrary[c.id] = {
    enabled: Boolean(pvEdEnabled.checked),
    title: pvEdTitle.value.trim() || `ตัวอย่างการสอน: ${c.name}`,
    duration: pvEdDuration.value.trim() || '04:30',
    highlights: pvEdHighlights.value.trim() || c.desc,
    url,
    sourceType,
    updatedAt: fmtThaiDateTimeNow()
  };
  if (typeof persistCoursePreviews === 'function') persistCoursePreviews();
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `อัปเดตคลิปพรีวิวคอร์ส (${c.name})`, oldSummary, `${pvEdEnabled.checked ? 'เปิด' : 'ปิด'} • ${url ? sourceType : 'ไม่มีลิงก์'}`);
  setCourseCat(currentCourseCat, currentCourseGradeFilter);
  renderAdminPortal();
  renderAdminCoursePreviewsManager(c.id);
  showToast(`บันทึกคลิปพรีวิวคอร์ส "${c.name}" ซิงค์ขึ้นหน้าเว็บและหน้าสมัครเรียนเรียบร้อย!`);
}

function clearAdminCoursePreviewUrl() {
  if (!document.getElementById('pvEdUrl')) return;
  pvEdUrl.value = '';
  if (document.getElementById('pvEdFile')) pvEdFile.value = '';
  _adminPreviewUploadBlobUrl = '';
  renderAdminPreviewLivePlayer();
  showToast('ล้างลิงก์คลิปพรีวิวในฟอร์มแล้ว (กดบันทึกเพื่อยืนยัน)');
}

function toggleCoursePreviewEnabledQuick(courseId) {
  const c = courses.find(x => x.id === courseId);
  if (!c) return;
  const pv = getCoursePreviewData(c.id, c);
  pv.enabled = !pv.enabled;
  pv.updatedAt = fmtThaiDateTimeNow();
  if (typeof persistCoursePreviews === 'function') persistCoursePreviews();
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `สลับแสดงคลิปพรีวิว (${c.name})`, pv.enabled ? 'ปิด' : 'เปิด', pv.enabled ? 'เปิดแสดง' : 'ปิดซ่อน');
  setCourseCat(currentCourseCat, currentCourseGradeFilter);
  renderAdminPortal();
  renderAdminCoursePreviewsManager(courseId);
  showToast(`${pv.enabled ? 'เปิด' : 'ปิด'}แสดงคลิปพรีวิวคอร์ส "${c.name}" เรียบร้อย`);
}

function previewEditingCourseAsVisitor() {
  const cid = document.getElementById('pvEdCourseId') ? pvEdCourseId.value : _adminSelectedPreviewCourseId;
  if (!cid) return;
  openCoursePreviewModal(cid);
}

// ==================== ADMIN DIRECT ON-SITE ENROLLMENT (WHEN ON-SITE IS NON-ACTIVE ON PUBLIC WEB) ====================
function renderAdminOnsiteStatusBanner() {
  const badge = document.getElementById('admOnsiteModeBadge');
  const desc = document.getElementById('admOnsiteModeDesc');
  const banner = document.getElementById('adminOnsiteStatusBanner');
  if (!badge || !desc) return;
  const isActive = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  badge.className = 'badge ' + (isActive ? 'b-green' : 'b-red');
  badge.textContent = isActive ? 'คอร์สสดหน้าเว็บ: Active' : 'คอร์สสดหน้าเว็บ: Non-Active (ซ่อนจากเว็บ)';
  desc.textContent = isActive
    ? 'ผู้บริหารเปิดแสดงคอร์สสดบนหน้าเว็บอยู่ • แอดมินยังสามารถกดสมัครนักเรียนคอร์สสด Walk-in / LINE OA เพิ่มเข้าเรียนโดยตรงที่นี่ได้เช่นกัน'
    : 'ผู้บริหารตั้งค่าซ่อนคอร์สสดจากหน้าเว็บหลักแล้ว • เมื่อมีน้องทักสอบถามเข้ามา แอดมินกดปุ่ม "สมัครนักเรียนคอร์สสดโดยตรง" เพื่อเพิ่มเข้าเรียน เจนรหัส OMR และลงบัญชีได้ทันที';
  if (banner) {
    banner.style.borderColor = isActive ? '#bbf7d0' : '#fdba74';
  }
}

function openAdminDirectOnsiteModal() {
  const onsiteCourses = courses.filter(c => c.cat === 'onsite');
  adoCourseSelect.innerHTML = onsiteCourses.length
    ? onsiteCourses.map(c => `<option value="${c.id}" data-price="${escHtml(c.price)}" data-grade="${escHtml(c.gradeTag || 'ป.6')}">${escHtml(c.name)} (${escHtml(c.price)})</option>`).join('')
    : '<option value="C_ON1">เรียนสด On-site ป.6 เตรียมสอบเข้า ม.1 (1,200 บ./เดือน)</option>';
  adoRoomSelect.innerHTML = onsiteRooms.map(r => `<option value="${r.id}">${escHtml(r.label)}</option>`).join('');
  adoNick.value = '';
  adoFull.value = '';
  adoSchool.value = '';
  adoParent.value = '';
  adoAllergy.value = 'ไม่มี';
  adoExamCode.value = generateNextExamCode();
  adoDate.value = nowStamp().slice(0, 10);
  adoNote.value = 'สมัครผ่านแอดมินโดยตรง (Admin Direct)';
  onChangeAdminDirectOnsiteCourse();
  adminDirectOnsiteModal.classList.add('open');
  refreshIcons();
}

function onChangeAdminDirectOnsiteCourse() {
  const opt = adoCourseSelect && adoCourseSelect.options[adoCourseSelect.selectedIndex];
  if (!opt) return;
  const parsed = Number(String(opt.getAttribute('data-price') || '1200').replace(/[^0-9]/g, '')) || 1200;
  if (document.getElementById('adoAmount')) adoAmount.value = parsed;
}

function submitAdminDirectOnsiteEnroll() {
  const nick = adoNick.value.trim();
  const full = adoFull.value.trim() || nick;
  if (!nick) return showToast('กรุณากรอกชื่อเล่นนักเรียน');
  const courseObj = courses.find(c => c.id === adoCourseSelect.value);
  const courseName = courseObj ? courseObj.name : 'คอร์สเรียนสด On-site';
  const roomId = adoRoomSelect.value || (onsiteRooms[0] && onsiteRooms[0].id) || 'RM1';
  const grade = adoGrade.value || 'ป.6';
  const school = adoSchool.value.trim() || 'นครปฐม';
  const parent = adoParent.value.trim() || '-';
  const allergy = adoAllergy.value.trim() || 'ไม่มี';
  const examCode = (adoExamCode.value || '').replace(/[^0-9]/g, '').slice(0, 4) || generateNextExamCode();
  const payChannel = adoPayChannel.value || 'bank_transfer';
  const amount = Math.max(0, Number(adoAmount.value || 0));
  const date = adoDate.value || nowStamp().slice(0, 10);
  const note = adoNote.value.trim() || 'สมัครคอร์สสดโดยตรงผ่านแอดมิน';
  const stuId = 'S' + Date.now().toString().slice(-5);

  students.unshift({
    id: stuId,
    examCode,
    nick,
    full,
    grade,
    school,
    parent,
    allergy,
    mode: 'onsite',
    roomId,
    status: 'active',
    payChannel,
    statusNote: note,
    stars: 5,
    pdpa: true,
    photo: makeStudentAvatar(nick, '#ffedd5', '#fed7aa', '#9a3412', false)
  });

  let createdUsername = '';
  if (adoCreateAccount && adoCreateAccount.checked) {
    createdUsername = 'rc_onsite_' + examCode;
    if (!registeredAccounts.some(a => a.user === createdUsername)) {
      registeredAccounts.push({
        user: createdUsername,
        pass: '123456',
        role: 'student',
        name: nick,
        email: `${createdUsername}@reanchill.ac.th`,
        phone: parent.replace(/[^0-9-]/g, '') || '080-000-0000'
      });
    }
  }

  const methodText = payChannel === 'cash_counter'
    ? 'รับชำระเงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จ)'
    : 'โอนผ่านบัญชี / LINE OA (แอดมินรับสมัครโดยตรง)';

  if (adoRecordLedger && adoRecordLedger.checked && amount > 0) {
    const txId = 'TXD' + Date.now().toString().slice(-5);
    ledger.unshift({
      id: txId,
      date,
      type: 'income',
      bizCat: 'onsite',
      taxTag: 'onsite_tuition',
      title: `${nick}: ${courseName} (สมัครผ่านแอดมินโดยตรง)`,
      amount,
      method: methodText,
      billImg: ''
    });
    receiptCounter++;
    receiptHistory.unshift({
      no: `RC-2026-${receiptCounter}`,
      date,
      payer: `${full} (${nick} ${grade})`,
      item: `${courseName} [รหัสสอบ OMR: ${examCode}]`,
      bizCat: 'onsite',
      amount,
      discount: 0,
      net: amount,
      method: methodText,
      note
    });
  }

  logAudit(
    'แอดมินเมย์',
    'นักเรียน/ชดเชย',
    `สมัครนักเรียนคอร์สสดโดยตรง (Admin Direct): ${nick}`,
    '-',
    `${courseName} • ห้อง ${roomId} • รหัสสอบ OMR ${examCode}${amount > 0 ? ' • ' + fmtBaht(amount) : ''}`
  );
  closeModal('adminDirectOnsiteModal');
  renderAdminPortal();
  if (typeof renderExecPortal === 'function') renderExecPortal();
  showToast(`เพิ่ม "${nick}" เข้าคอร์สสดเรียบร้อย! รหัสสอบ OMR: ${examCode}${createdUsername ? ` • บัญชี: ${createdUsername} / 123456` : ''}`);
}
function editCourse(id) {
  const c = courses.find(x => x.id === id);
  const lesson = getCourseLessonData(c.id, c.name);
  admEditCourseId.value = c.id; admCName.value = c.name; admCCat.value = c.cat;
  admCPrice.value = c.price; admCSchedule.value = c.schedule; admCDesc.value = c.desc;
  if (document.getElementById('admCLessonIntro')) admCLessonIntro.value = lesson.intro || '';
  showToast('โหลดข้อมูลคอร์สขึ้นฟอร์มแก้ไขแล้ว');
}
function adminSaveCourse() {
  const n = admCName.value.trim(); if (!n) return showToast('กรอกชื่อคอร์ส');
  const introText = (document.getElementById('admCLessonIntro') ? admCLessonIntro.value.trim() : '');
  const fin = img => {
    let savedId = admEditCourseId.value;
    if (savedId) {
      const c = courses.find(x => x.id === savedId), oldV = `${c.name} (${c.price})`;
      Object.assign(c, { name: n, cat: admCCat.value, price: admCPrice.value, schedule: admCSchedule.value, desc: admCDesc.value });
      if (img) c.img = img;
      if (introText) getCourseLessonData(c.id, n).intro = introText;
      logAudit('แอดมินเมย์', 'คอร์ส/ราคา', 'แก้ไขข้อมูลคอร์ส', oldV, `${n} (${admCPrice.value})`);
    } else {
      savedId = 'C' + Date.now();
      courses.unshift({ id: savedId, cat: admCCat.value, gradeTag: admCCat.value === 'ocsc' ? 'สายสอบราชการ' : (admCCat.value === 'special' ? 'สายสอบวิศวะ' : 'ม.1'), name: n, price: admCPrice.value || '1,600 บ.', schedule: admCSchedule.value || 'เรียนออนไลน์ 365 วัน', desc: admCDesc.value || 'คอร์สเรียนใหม่จากเรียนชิว ติวเพลิน', img: img || makeCover(n.slice(0, 18), admCPrice.value || 'คอร์สใหม่', '#39345c', '#d77e00') });
      courseVideoLibrary[savedId] = { intro: introText || `คำอธิบายคอร์ส "${n}" — เรียนครบทุกพาร์ทตามลำดับ พร้อมทบทวนได้ไม่จำกัด`, parts: [] };
      logAudit('แอดมินเมย์', 'คอร์ส/ราคา', 'สร้างคอร์สเรียนใหม่', '-', `${n} (${admCPrice.value})`);
    }
    admEditCourseId.value = ''; admCName.value = ''; admCDesc.value = '';
    if (document.getElementById('admCLessonIntro')) admCLessonIntro.value = '';
    setCourseCat(currentCourseCat); renderAdminPortal();
    showToast('บันทึกคอร์สเรียนแล้ว! กดแท็บ "อัปโหลดวิดีโอบทเรียน" เพื่อเพิ่ม Part คลิปได้เลย');
  };
  if (admCImg.files && admCImg.files[0]) { const r = new FileReader(); r.onload = e => fin(e.target.result); r.readAsDataURL(admCImg.files[0]); } else fin('');
}

function renderAdminR2StatusBanner() {
  const badge = document.getElementById('adminR2StatusBadge');
  const desc = document.getElementById('adminR2StatusDesc');
  const keyInp = document.getElementById('adminR2UploadKeyInput');
  if (!badge || !desc) return;
  const r2On = typeof ReanchillMedia !== 'undefined' && ReanchillMedia.isReady();
  badge.className = 'badge ' + (r2On ? 'b-green' : 'b-blue');
  badge.innerHTML = r2On
    ? '<i data-lucide="hard-drive"></i> Cloudflare R2: เชื่อมต่อแล้ว (10GB ฟรี • Bandwidth ฿0)'
    : '<i data-lucide="hard-drive"></i> Cloudflare R2: พร้อมใช้งานบน Cloudflare Workers (โหมด Local)';
  desc.textContent = r2On
    ? `อัปโหลดวิดีโอคอร์ส คลิปพรีวิว สลิป และ PDF เข้า R2 อัตโนมัติ (Multipart 8MB/ชิ้น รองรับไฟล์ใหญ่) • Cron กัน Supabase หลับทำงานทุกวัน (${(REANCHILL_CONFIG && REANCHILL_CONFIG.keepAliveCron) || '0 1 * * *'})`
    : 'ตอนนี้เปิดเว็บแบบ Local (ไฟล์จะจำลองบนเครื่อง) — เมื่อ Deploy ขึ้น Cloudflare Workers + ผูก R2 Bucket (reanchill-media) ระบบจะอัปโหลดวิดีโอ/สลิป/PDF ขึ้น R2 จริงอัตโนมัติ';
  if (keyInp && typeof ReanchillMedia !== 'undefined') {
    keyInp.value = ReanchillMedia.getUploadKey();
  }
}

function saveAdminR2UploadKey() {
  const keyInp = document.getElementById('adminR2UploadKeyInput');
  if (!keyInp || typeof ReanchillMedia === 'undefined') return;
  ReanchillMedia.setUploadKey(keyInp.value);
  showToast(keyInp.value.trim() ? 'บันทึก R2 Upload Key ลงเครื่องนี้แล้ว' : 'ล้าง R2 Upload Key แล้ว');
}

function renderAdminCourseVideos(forceCourseId) {
  renderAdminR2StatusBanner();
  if (!document.getElementById('cvCourseSelect')) return;
  const prevId = forceCourseId || cvCourseSelect.value || (courses[0] && courses[0].id);
  cvCourseSelect.innerHTML = courses.map(c => {
    const pCnt = (courseVideoLibrary[c.id] && courseVideoLibrary[c.id].parts) ? courseVideoLibrary[c.id].parts.length : 0;
    return `<option value="${c.id}">[${pCnt} พาร์ท] ${escHtml(c.name)}</option>`;
  }).join('');
  if (courses.some(c => c.id === prevId)) cvCourseSelect.value = prevId;
  const cid = cvCourseSelect.value;
  const cObj = courses.find(c => c.id === cid) || courses[0];
  if (!cObj) return;
  const lesson = getCourseLessonData(cObj.id, cObj.name);
  cvCourseIntro.value = lesson.intro || '';
  cvSelectedCoursePartsBadge.textContent = `${lesson.parts.length} พาร์ทวิดีโอ`;
  cvPartLabel.value = 'Part ' + (lesson.parts.length + 1);
  cvPreviewStage.style.display = 'none';

  cvPartsList.innerHTML = lesson.parts.length ? lesson.parts.map((pt, idx) => `<div style="border:1px solid #e6e7ef; border-radius:11px; padding:10px 12px; background:#fff;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
      <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
        <span class="badge b-orange">${escHtml(pt.label)}</span>
        <span class="badge ${pt.sourceType === 'r2' ? 'b-green' : (pt.sourceType === 'upload' ? 'b-green' : (pt.sourceType === 'url' ? 'b-blue' : 'b-gray'))}">${pt.sourceType === 'r2' ? '☁️ Cloudflare R2' : (pt.sourceType === 'upload' ? 'ไฟล์วิดีโออัปโหลด' : (pt.sourceType === 'url' ? 'ลิงก์วิดีโอ' : 'คลิปจำลอง'))}</span>
        <span style="font-size:0.72rem; color:var(--gray-muted);">${escHtml(pt.duration || '25:00')}</span>
      </div>
      <div style="display:flex; gap:4px;">
        <button class="btn btn-sm btn-outline" style="padding:3px 7px;" onclick="moveCourseVideoPart('${cObj.id}', ${idx}, -1)" title="เลื่อนขึ้น">▲</button>
        <button class="btn btn-sm btn-outline" style="padding:3px 7px;" onclick="moveCourseVideoPart('${cObj.id}', ${idx}, 1)" title="เลื่อนลง">▼</button>
        <button class="btn btn-sm btn-blue" style="padding:3px 8px;" onclick="previewCourseVideoPart('${cObj.id}', ${idx})"><i data-lucide="play"></i> พรีวิว</button>
        <button class="btn btn-sm btn-red" style="padding:3px 8px;" onclick="deleteCourseVideoPart('${cObj.id}', ${idx})">ลบ</button>
      </div>
    </div>
    <div style="font-weight:700; font-size:0.84rem; color:var(--blue-deep);">${escHtml(pt.title)}</div>
    ${pt.desc ? `<div style="font-size:0.75rem; color:var(--gray-muted); margin-top:2px;">${escHtml(pt.desc)}</div>` : ''}
  </div>`).join('') : '<div style="text-align:center; padding:18px; color:var(--gray-muted); font-size:0.82rem; border:1px dashed #d5d7e5; border-radius:11px;">คอร์สนี้ยังไม่มีพาร์ทวิดีโอ กรอกฟอร์มด้านซ้ายเพื่ออัปโหลด Part 1 ได้เลยครับ</div>';
  refreshIcons();
}

function saveCourseVideoIntro() {
  const cid = cvCourseSelect.value, cObj = courses.find(c => c.id === cid); if (!cObj) return;
  const lesson = getCourseLessonData(cid, cObj.name);
  const oldIntro = lesson.intro || '-';
  lesson.intro = cvCourseIntro.value.trim();
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `อัปเดตคำอธิบายเหนือหัวข้อคอร์ส (${cObj.name})`, oldIntro.slice(0, 40), lesson.intro.slice(0, 50));
  renderStuPlayerForActiveCourse();
  showToast('บันทึกคำอธิบายด้านบนหัวข้อคอร์สเรียบร้อย! (ซิงค์เข้าห้องเรียนนักเรียนทันที)');
}

async function addCourseVideoPart() {
  const cid = cvCourseSelect.value, cObj = courses.find(c => c.id === cid); if (!cObj) return;
  const title = cvPartTitle.value.trim();
  if (!title) return showToast('กรุณากรอกหัวข้อของพาร์ทวิดีโอนี้');
  const lesson = getCourseLessonData(cid, cObj.name);
  const label = cvPartLabel.value.trim() || ('Part ' + (lesson.parts.length + 1));
  const desc = cvPartDesc.value.trim();
  const duration = cvPartDuration.value.trim() || '25:00';
  let url = cvPartUrl.value.trim(), sourceType = url ? 'url' : 'demo';
  let r2Key = '';

  const btn = document.getElementById('btnAddCourseVideoPart');
  const progBox = document.getElementById('cvUploadProgressBox');
  const progLbl = document.getElementById('cvUploadProgressLabel');
  const progPct = document.getElementById('cvUploadProgressPct');
  const progFill = document.getElementById('cvUploadProgressFill');

  if (cvPartFile.files && cvPartFile.files[0]) {
    const file = cvPartFile.files[0];
    if (btn) btn.disabled = true;
    if (progBox) progBox.style.display = 'block';
    if (progLbl) progLbl.textContent = `กำลังอัปโหลด "${file.name}" (${(file.size / 1024 / 1024).toFixed(1)} MB)...`;
    try {
      const res = typeof ReanchillMedia !== 'undefined'
        ? await ReanchillMedia.uploadFile(file, {
            category: 'videos',
            entityId: cid,
            localFallbackMode: 'objectUrl',
            onProgress: (pct) => {
              if (progPct) progPct.textContent = `${pct}%`;
              if (progFill) progFill.style.width = `${pct}%`;
            },
          })
        : { ok: true, mode: 'local-fallback', url: URL.createObjectURL(file), key: '' };
      url = res.url;
      r2Key = res.key || '';
      sourceType = res.mode === 'r2' ? 'r2' : 'upload';
    } catch (err) {
      if (btn) btn.disabled = false;
      if (progBox) progBox.style.display = 'none';
      return showToast(`อัปโหลดวิดีโอไม่สำเร็จ: ${err.message}`);
    }
    if (btn) btn.disabled = false;
    if (progBox) setTimeout(() => { progBox.style.display = 'none'; }, 900);
  }

  lesson.parts.push({ id: 'PT' + Date.now(), label, title, desc, duration, url, r2Key, sourceType });
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `อัปโหลดคลิป ${label} (${cObj.name})`, '-', `${label}: ${title} (${duration}${sourceType === 'r2' ? ' • Cloudflare R2' : ''})`);
  cvPartTitle.value = ''; cvPartDesc.value = ''; cvPartUrl.value = ''; cvPartFile.value = '';
  renderAdminPortal(); renderAdminCourseVideos(cid); renderStuPlayerForActiveCourse();
  showToast(`เพิ่ม "${label}: ${title}" ลงในคอร์ส "${cObj.name}" เรียบร้อย${sourceType === 'r2' ? ' (บันทึกขึ้น Cloudflare R2 แล้ว!)' : '!'}`);
}

function moveCourseVideoPart(cid, idx, delta) {
  const lesson = courseVideoLibrary[cid]; if (!lesson) return;
  const ni = idx + delta;
  if (ni < 0 || ni >= lesson.parts.length) return;
  const tmp = lesson.parts[idx]; lesson.parts[idx] = lesson.parts[ni]; lesson.parts[ni] = tmp;
  lesson.parts.forEach((pt, i) => { pt.label = 'Part ' + (i + 1); });
  renderAdminCourseVideos(cid); renderStuPlayerForActiveCourse();
}

function deleteCourseVideoPart(cid, idx) {
  const lesson = courseVideoLibrary[cid]; if (!lesson) return;
  const rem = lesson.parts.splice(idx, 1)[0];
  lesson.parts.forEach((pt, i) => { pt.label = 'Part ' + (i + 1); });
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `ลบพาร์ทวิดีโอ (${cid})`, `${rem.label}: ${rem.title}`, 'ลบแล้ว');
  renderAdminPortal(); renderAdminCourseVideos(cid); renderStuPlayerForActiveCourse();
  showToast(`ลบ "${rem.label}: ${rem.title}" แล้ว`);
}

function previewCourseVideoPart(cid, idx) {
  const lesson = courseVideoLibrary[cid]; if (!lesson || !lesson.parts[idx]) return;
  const pt = lesson.parts[idx];
  cvPreviewStage.style.display = 'block';
  const ytMatch = (pt.url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) {
    cvPreviewStage.innerHTML = `<div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.78rem;"><strong>พรีวิว: ${escHtml(pt.label)} — ${escHtml(pt.title)}</strong><button class="btn btn-sm btn-outline" style="color:#fff; border-color:#475569; padding:2px 7px;" onclick="cvPreviewStage.style.display='none'">ปิด</button></div><iframe src="https://www.youtube.com/embed/${ytMatch[1]}" style="width:100%; height:220px; border:none; border-radius:8px;" allowfullscreen></iframe>`;
  } else if (pt.url) {
    cvPreviewStage.innerHTML = `<div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.78rem;"><strong>พรีวิวไฟล์อัปโหลด: ${escHtml(pt.label)} — ${escHtml(pt.title)}</strong><button class="btn btn-sm btn-outline" style="color:#fff; border-color:#475569; padding:2px 7px;" onclick="cvPreviewStage.style.display='none'">ปิด</button></div><video src="${escHtml(pt.url)}" controls style="width:100%; max-height:240px; border-radius:8px; background:#000;"></video>`;
  } else {
    cvPreviewStage.innerHTML = `<div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.78rem;"><strong>พรีวิว: ${escHtml(pt.label)} — ${escHtml(pt.title)}</strong><button class="btn btn-sm btn-outline" style="color:#fff; border-color:#475569; padding:2px 7px;" onclick="cvPreviewStage.style.display='none'">ปิด</button></div><div style="padding:18px; text-align:center; background:#1e293b; border-radius:8px; font-size:0.8rem; color:#fde68a;">คลิปจำลองความยาว ${escHtml(pt.duration)} • อัปโหลดไฟล์ MP4 หรือวางลิงก์ YouTube เพื่อเล่นวิดีโอจริง</div>`;
  }
}
function deleteCourse(i) { const c = courses.splice(i, 1)[0]; logAudit('แอดมินเมย์', 'คอร์ส/ราคา', 'ลบคอร์สเรียน', c.name, 'ลบแล้ว'); setCourseCat(currentCourseCat); renderAdminPortal(); }
async function readFiles(fl, max) { const a = []; for (let i = 0; i < Math.min(fl.length, max); i++) { a.push(await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(fl[i]); })); } return a; }
async function adminSaveBook() {
  const n = admBName.value.trim(); if (!n) return showToast('กรอกชื่อหนังสือ');
  const initStock = Math.max(0, Number(document.getElementById('admBStock') ? admBStock.value : 30));
  const bookId = 'SH' + Date.now();
  let coverUrl = '';
  if (admBCover.files && admBCover.files[0]) {
    const up = typeof ReanchillMedia !== 'undefined'
      ? await ReanchillMedia.uploadFile(admBCover.files[0], { category: 'books', entityId: bookId, localFallbackMode: 'dataUrl' }).catch(() => null)
      : null;
    coverUrl = (up && up.url) || (await readFiles(admBCover.files, 1))[0] || '';
  }
  let pdf = '';
  if (admBPdf.files && admBPdf.files[0]) {
    const upPdf = typeof ReanchillMedia !== 'undefined'
      ? await ReanchillMedia.uploadFile(admBPdf.files[0], { category: 'books', entityId: bookId, localFallbackMode: 'objectUrl' }).catch(() => null)
      : null;
    pdf = (upPdf && upPdf.url) || URL.createObjectURL(admBPdf.files[0]);
  }
  const prev = admBPreviews.files.length ? await readFiles(admBPreviews.files, 15) : [];
  shopBooks.unshift({ id: bookId, name: n, price: Number(admBPrice.value || 290), totalPages: Number(admBPages.value || 96), stock: initStock, examSetId: 'EX_P6_MATH', desc: admBDesc.value, img: coverUrl || makeCover(n.slice(0, 18), 'หนังสือพิมพ์สี', '#059669', '#39345c'), pdfUrl: pdf, previews: prev.length ? prev : [makePortraitPage(1, n.slice(0, 22), 'ตัวอย่างหน้าแรกแนวตั้ง', ['สรุปเนื้อหาครบทุกหัวข้อ', 'ภาพประกอบสีชัดเจน', 'แถมรหัสทำข้อสอบออนไลน์ 3 เดือน'], '#059669', '#39345c')] });
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', 'เพิ่มหนังสือใหม่', '-', `${n} (${admBPrice.value} บ. • สต็อก ${initStock} เล่ม)`);
  admBName.value = ''; admBPdf.value = ''; renderShop('publicShopGrid'); renderShop('stuShopGrid'); renderAdminPortal(); showToast(`เพิ่มหนังสือพร้อมสต็อก ${initStock} เล่มแล้ว`);
}
function adjustBookStockCustom(bookId, sign) {
  const b = shopBooks.find(x => x.id === bookId); if (!b) return;
  const inp = document.getElementById('admBookQty_' + bookId);
  const qty = Math.max(1, Number(inp ? inp.value : 1));
  const oldSt = Number(b.stock ?? 0);
  b.stock = Math.max(0, oldSt + sign * qty);
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `ปรับสต็อกหนังสือ ${b.name}`, `คงเหลือ ${oldSt} เล่ม`, `คงเหลือ ${b.stock} เล่ม (+${qty})`);
  renderShop('publicShopGrid'); renderShop('stuShopGrid'); renderAdminPortal();
  showToast(`เพิ่มสต็อก "${b.name}" +${qty} เล่ม (คงเหลือ ${b.stock} เล่ม)`);
}
function setBookStockCustom(bookId) {
  const b = shopBooks.find(x => x.id === bookId); if (!b) return;
  const inp = document.getElementById('admBookQty_' + bookId);
  const newSt = Math.max(0, Number(inp ? inp.value : 0));
  const oldSt = Number(b.stock ?? 0);
  b.stock = newSt;
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `ตั้งค่าสต็อกหนังสือ ${b.name}`, `คงเหลือ ${oldSt} เล่ม`, `คงเหลือ ${newSt} เล่ม`);
  renderShop('publicShopGrid'); renderShop('stuShopGrid'); renderAdminPortal();
  showToast(`ตั้งค่าสต็อก "${b.name}" เป็น ${newSt} เล่มแล้ว`);
}
function markBookOutOfStock(bookId) {
  const b = shopBooks.find(x => x.id === bookId); if (!b) return;
  const oldSt = Number(b.stock ?? 0); b.stock = 0;
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `ตั้งสถานะหนังสือหมด ${b.name}`, `คงเหลือ ${oldSt} เล่ม`, 'หนังสือหมดแล้ว (0 เล่ม)');
  renderShop('publicShopGrid'); renderShop('stuShopGrid'); renderAdminPortal();
  showToast(`อัปเดต "${b.name}" เป็น "หนังสือหมดแล้ว" บนหน้าร้านเรียบร้อย`);
}
function deleteBook(i) { const b = shopBooks.splice(i, 1)[0]; logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', 'ลบหนังสือ', b.name, 'ลบแล้ว'); renderShop('publicShopGrid'); renderAdminPortal(); }
function adminPublishNews(via) { let title, body, tag, videoUrl, source; if (via === 'lineoa') { const raw = lineOaNewsInput.value.trim(); if (!raw) return showToast('กรุณากรอกข้อความประกาศจาก LINE OA'); const clean = raw.replace(/^#ประกาศ\s*/i, ''); title = clean.slice(0, 46) + (clean.length > 46 ? '...' : ''); body = clean; tag = 'ประกาศ LINE OA'; videoUrl = ''; source = 'LINE OA'; lineOaNewsInput.value = ''; } else { title = admNewsTitle.value.trim(); if (!title) return showToast('กรุณากรอกหัวข้อข่าว'); body = admNewsBody.value.trim() || '-'; tag = admNewsTag.value.trim() || 'ประกาศเรียนชิว ติวเพลิน'; videoUrl = admNewsVideo.value.trim(); source = 'เว็บ'; admNewsTitle.value = ''; admNewsBody.value = ''; admNewsVideo.value = ''; } newsItems.unshift({ id: 'N' + Date.now(), date: nowStamp().slice(0, 10), tag, source, title, body, img: makeCover(title.slice(0, 20), source === 'LINE OA' ? 'ซิงค์จาก LINE OA อัตโนมัติ' : tag, source === 'LINE OA' ? '#059669' : '#39345c', '#d77e00'), videoUrl }); logAudit(source === 'LINE OA' ? 'LINE OA Bot' : 'แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `เผยแพร่ข่าวสาร (${source})`, '-', title); renderPublicNews(); renderAdminPortal(); showToast(via === 'lineoa' ? 'ซิงค์ประกาศจาก LINE OA ขึ้นหน้าเว็บหลักเรียบร้อย!' : 'เผยแพร่ข่าวขึ้นหน้าเว็บหลักแล้ว'); }
function deleteNews(i) { const n = newsItems.splice(i, 1)[0]; logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'ลบข่าวสาร', n.title, 'ลบแล้ว'); renderPublicNews(); renderAdminPortal(); }
const TUTORS_STORAGE_KEY = 'reanchill_tutors_v1';
let _tutorPhotoDraftDataUrl = '';
(function hydrateSavedTutors() {
  try {
    const raw = localStorage.getItem(TUTORS_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved) && saved.length) {
      tutors.length = 0;
      saved.forEach((t) => tutors.push(t));
    }
  } catch (_) {}
})();
function persistTutors() {
  try { localStorage.setItem(TUTORS_STORAGE_KEY, JSON.stringify(tutors)); } catch (_) {}
}

function previewTutorPhotoInput(fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (e) => {
    _tutorPhotoDraftDataUrl = e.target.result;
    if (document.getElementById('tPhotoPreview')) tPhotoPreview.src = _tutorPhotoDraftDataUrl;
  };
  r.readAsDataURL(file);
}

function clearTutorForm() {
  if (!document.getElementById('tNick')) return;
  _tutorPhotoDraftDataUrl = '';
  if (document.getElementById('tEditId')) tEditId.value = '';
  ['tNick', 'tFull', 'tIdCard', 'tDob', 'tPhone', 'tEmailLine', 'tAddress', 'tEmergency', 'tSpec', 'tBio', 'tBankName', 'tBankAcc', 'tPhotoFile', 'tResumeFile', 'tIdCardFile', 'tExtraDocFile'].forEach((id) => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  if (document.getElementById('tHourlyRate')) tHourlyRate.value = 350;
  if (document.getElementById('tBasePay')) tBasePay.value = 3500;
  if (document.getElementById('tThreshold')) tThreshold.value = 4;
  if (document.getElementById('tBonusPerHead')) tBonusPerHead.value = 250;
  if (document.getElementById('tContractSigned')) tContractSigned.checked = true;
  if (document.getElementById('tPhotoPreview')) tPhotoPreview.src = 'assets/images/tutor-photo.jpg';
  if (document.getElementById('tResumeCurLabel')) tResumeCurLabel.textContent = '';
  if (document.getElementById('tIdCardCurLabel')) tIdCardCurLabel.textContent = '';
  if (document.getElementById('tExtraDocCurLabel')) tExtraDocCurLabel.textContent = '';
}

function editTutor(id) {
  const t = tutors.find((x) => x.id === id);
  if (!t) return;
  _tutorPhotoDraftDataUrl = t.photo || '';
  if (document.getElementById('tEditId')) tEditId.value = t.id;
  tNick.value = t.nick || '';
  tFull.value = t.full || '';
  if (document.getElementById('tIdCard')) tIdCard.value = t.idCard || '';
  if (document.getElementById('tDob')) tDob.value = t.dob || '';
  tPhone.value = t.phone || '';
  if (document.getElementById('tEmailLine')) tEmailLine.value = [t.email, t.lineId].filter(Boolean).join(' / ');
  if (document.getElementById('tAddress')) tAddress.value = t.address || '';
  if (document.getElementById('tEmergency')) tEmergency.value = t.emergencyContact || '';
  tSpec.value = t.spec || '';
  tBio.value = t.bio || '';
  if (document.getElementById('tHourlyRate')) tHourlyRate.value = t.hourlyRate || 350;
  if (document.getElementById('tBankName')) tBankName.value = t.bankName || '';
  if (document.getElementById('tBankAcc')) tBankAcc.value = t.bankAcc || '';
  tBasePay.value = t.basePay || 3500;
  tThreshold.value = t.threshold || 4;
  tBonusPerHead.value = t.bonusPerHead || 250;
  if (document.getElementById('tContractSigned')) tContractSigned.checked = Boolean(t.contractSigned);
  if (document.getElementById('tPhotoPreview')) tPhotoPreview.src = t.photo || 'assets/images/tutor-photo.jpg';
  if (document.getElementById('tResumeCurLabel')) tResumeCurLabel.textContent = t.resumeFile ? `ไฟล์เดิม: ${t.resumeFile.name}` : '';
  if (document.getElementById('tIdCardCurLabel')) tIdCardCurLabel.textContent = t.idCardFile ? `ไฟล์เดิม: ${t.idCardFile.name}` : '';
  if (document.getElementById('tExtraDocCurLabel')) tExtraDocCurLabel.textContent = t.extraDocFile ? `ไฟล์เดิม: ${t.extraDocFile.name}` : '';
  document.getElementById('admin_tutors')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast(`โหลดประวัติและเอกสารของ ${t.nick} ขึ้นฟอร์มแก้ไขแล้ว`);
}

function readSingleDocFile(inputId) {
  return new Promise((resolve) => {
    const el = document.getElementById(inputId);
    const f = el && el.files && el.files[0];
    if (!f) return resolve(null);
    if (f.size > 1.8 * 1024 * 1024) {
      return resolve({ name: f.name, dataUrl: '', url: URL.createObjectURL(f) });
    }
    const r = new FileReader();
    r.onload = (e) => resolve({ name: f.name, dataUrl: e.target.result });
    r.readAsDataURL(f);
  });
}

async function adminSaveTutor() {
  const n = tNick.value.trim();
  if (!n) return showToast('กรุณากรอกชื่อเล่นติวเตอร์');
  const full = tFull.value.trim() || n;
  const editId = (document.getElementById('tEditId')?.value || '').trim();
  const existing = editId ? tutors.find((x) => x.id === editId) : null;

  const [resumeNew, idCardNew, extraNew] = await Promise.all([
    readSingleDocFile('tResumeFile'),
    readSingleDocFile('tIdCardFile'),
    readSingleDocFile('tExtraDocFile'),
  ]);

  const emailLine = (document.getElementById('tEmailLine')?.value || '').trim();
  const tutorObj = {
    id: existing ? existing.id : ('T' + Date.now().toString().slice(-4)),
    nick: n,
    full,
    idCard: (document.getElementById('tIdCard')?.value || '').trim(),
    dob: (document.getElementById('tDob')?.value || '').trim(),
    phone: tPhone.value.trim(),
    email: emailLine.includes('@') ? emailLine.split('/')[0].trim() : (existing?.email || ''),
    lineId: emailLine.includes('/') ? emailLine.split('/')[1].trim() : emailLine,
    address: (document.getElementById('tAddress')?.value || '').trim(),
    emergencyContact: (document.getElementById('tEmergency')?.value || '').trim(),
    spec: tSpec.value.trim(),
    bio: tBio.value.trim(),
    hourlyRate: Number(document.getElementById('tHourlyRate')?.value || 350),
    bankName: (document.getElementById('tBankName')?.value || '').trim(),
    bankAcc: (document.getElementById('tBankAcc')?.value || '').trim(),
    basePay: Number(tBasePay.value || 3500),
    threshold: Number(tThreshold.value || 4),
    bonusPerHead: Number(tBonusPerHead.value || 250),
    photo: _tutorPhotoDraftDataUrl || existing?.photo || makeStudentAvatar(n, '#e0e7ff', '#c7d2fe', '#39345c', false),
    resumeFile: resumeNew || existing?.resumeFile || null,
    idCardFile: idCardNew || existing?.idCardFile || null,
    extraDocFile: extraNew || existing?.extraDocFile || null,
    contractSigned: Boolean(document.getElementById('tContractSigned')?.checked),
    contractDate: existing?.contractDate || nowStamp().slice(0, 10),
  };

  if (existing) {
    Object.assign(existing, tutorObj);
    logAudit('แอดมินเมย์', 'ติวเตอร์/ค่าตอบแทน', `แก้ไขประวัติ & เอกสารติวเตอร์ (${n})`, '-', `฿${tutorObj.hourlyRate}/ชม. • รูป/Resume/บัตร`);
  } else {
    tutors.push(tutorObj);
    logAudit('แอดมินเมย์', 'ติวเตอร์/ค่าตอบแทน', `รับสมัครติวเตอร์ใหม่ (${n})`, '-', `฿${tutorObj.hourlyRate}/ชม. • Resume: ${tutorObj.resumeFile ? 'แนบแล้ว' : '-'} • บัตร ปชช.: ${tutorObj.idCardFile ? 'แนบแล้ว' : '-'}`);
  }
  persistTutors();
  clearTutorForm();
  renderAdminPortal();
  if (typeof renderTutorPortal === 'function') renderTutorPortal();
  if (typeof renderCurriculumTracker === 'function') renderCurriculumTracker();
  showToast(`บันทึกประวัติ รูปถ่าย และเอกสารของ "${n}" เรียบร้อยแล้ว!`);
}

function openTutorDocFile(tutorId, docKey) {
  const t = tutors.find((x) => x.id === tutorId);
  const doc = t && t[docKey];
  if (!doc) return showToast('ยังไม่ได้แนบเอกสารนี้ — กดปุ่ม "แก้ไข" เพื่ออัปโหลดไฟล์ได้เลย');
  if (doc.dataUrl) {
    if (doc.dataUrl.startsWith('data:image/')) {
      docPrintModalTitle.textContent = `${doc.name} (${t.nick})`;
      docPrintBody.innerHTML = `<div style="text-align:center;"><img src="${doc.dataUrl}" style="max-width:100%; max-height:70vh; border-radius:10px; border:1px solid #cbd5e1;"/></div>`;
      docPrintModal.classList.add('open');
    } else {
      const a = document.createElement('a'); a.href = doc.dataUrl; a.download = doc.name; a.click();
      showToast(`กำลังเปิด/ดาวน์โหลด "${doc.name}"`);
    }
  } else if (doc.url) {
    window.open(doc.url, '_blank');
  } else {
    showToast(`ไฟล์ตัวอย่าง "${doc.name}" — กด "แก้ไข" เพื่ออัปโหลดไฟล์ PDF/รูปจริงของติวเตอร์ได้เลย`);
  }
}

function generateTutorContractPDF(tutorIdOrDraft) {
  let d;
  if (tutorIdOrDraft === 'draft') {
    d = {
      nick: (document.getElementById('tNick')?.value || '').trim() || '..................',
      full: (document.getElementById('tFull')?.value || '').trim() || 'นาย/นางสาว ................................................',
      idCard: (document.getElementById('tIdCard')?.value || '').trim() || '........................................',
      phone: (document.getElementById('tPhone')?.value || '').trim() || '........................',
      address: (document.getElementById('tAddress')?.value || '').trim() || '................................................................................',
      spec: (document.getElementById('tSpec')?.value || '').trim() || 'คณิตศาสตร์ / วิทยาศาสตร์',
      hourlyRate: Number(document.getElementById('tHourlyRate')?.value || 350),
      basePay: Number(document.getElementById('tBasePay')?.value || 3500),
      bankName: (document.getElementById('tBankName')?.value || '').trim() || '........................',
      bankAcc: (document.getElementById('tBankAcc')?.value || '').trim() || '........................',
      photo: _tutorPhotoDraftDataUrl || '',
      contractDate: nowStamp().slice(0, 10),
    };
  } else {
    d = tutors.find((x) => x.id === tutorIdOrDraft) || tutors[0];
  }
  if (!d) return;
  docPrintModalTitle.textContent = `หนังสือสัญญาจ้างสอนพิเศษ (ติวเตอร์) — ${d.nick} (พร้อมพิมพ์ PDF)`;
  docPrintBody.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2.5px solid #39345c; padding-bottom:10px; margin-bottom:12px;">
      <div>
        <div style="font-size:1.22rem; font-weight:800; color:#39345c;">หนังสือสัญญาจ้างสอนพิเศษ (ติวเตอร์รายชั่วโมง)</div>
        <div style="font-size:0.78rem; color:#4b5563;">เรียนชิว ติวเพลิน • ${contactInfo.address} • โทร ${contactInfo.phone}</div>
        <div style="font-size:0.74rem; color:#6b7280; margin-top:2px;">วันที่ทำสัญญา: ${fmtThaiYMD(d.contractDate || nowStamp().slice(0, 10))}</div>
      </div>
      ${d.photo ? `<img src="${d.photo}" style="width:66px; height:82px; object-fit:cover; border:1px solid #94a3b8; border-radius:8px;"/>` : ''}
    </div>
    <table class="doc-print-table">
      <tr><th style="width:24%;">ผู้รับจ้างสอน (ติวเตอร์)</th><td style="width:26%;"><strong>${escHtml(d.full)}</strong> (${escHtml(d.nick)})</td><th style="width:22%;">เลขบัตรประชาชน</th><td>${escHtml(d.idCard || '-')}</td></tr>
      <tr><th>ที่อยู่ตามทะเบียน/ปัจจุบัน</th><td colspan="3">${escHtml(d.address || '-')} • โทร ${escHtml(d.phone || '-')}</td></tr>
      <tr><th>วิชาที่รับผิดชอบสอน</th><td>${escHtml(d.spec || '-')}</td><th>อัตราค่าสอนรายชั่วโมง</th><td><strong style="color:#d03113;">${Number(d.hourlyRate || 350).toLocaleString()} บาท / ชั่วโมง</strong> (หรือเหมา ${fmtBaht(d.basePay || 3500)}/คอร์สตามตกลง)</td></tr>
      <tr><th>บัญชีธนาคารรับค่าตอบแทน</th><td colspan="3">${escHtml(d.bankName || '-')} เลขที่บัญชี <strong>${escHtml(d.bankAcc || '-')}</strong></td></tr>
    </table>
    <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:12px 14px; margin:12px 0; background:#fffaf4; font-size:0.75rem; line-height:1.62; color:#1f2937;">
      <div style="font-weight:800; color:#39345c; font-size:0.83rem; margin-bottom:6px;">ข้อตกลงสัญญาจ้างสอนพิเศษ (เป็นธรรมทั้งสองฝ่ายตามประมวลกฎหมายแพ่งและพาณิชย์)</div>
      <ol style="padding-left:18px; margin:0;">
        <li style="margin-bottom:4px;"><strong>ลักษณะการจ้างและค่าตอบแทนรายชั่วโมง:</strong> ผู้ว่าจ้างตกลงว่าจ้างผู้รับจ้างทำหน้าที่สอนเสริมความรู้แบบกลุ่มเล็ก (ไม่เกิน 7 คน) ในอัตรา <strong>${Number(d.hourlyRate || 350).toLocaleString()} บาท/ชั่วโมง</strong> ตามชั่วโมงสอนจริง (หรืออัตราเหมา/โบนัสที่ตกลงเป็นลายลักษณ์อักษร) โดยผู้ว่าจ้างจะโอนค่าตอบแทนเข้าบัญชีธนาคารข้างต้นครบถ้วนตรงตามรอบการจ่ายทุกเดือน</li>
        <li style="margin-bottom:4px;"><strong>มาตรฐานการสอนและสื่อการสอนส่วนกลาง:</strong> ผู้รับจ้างตกลงใช้ไฟล์ชีทสอนส่วนกลางที่ผู้บริหารจัดเตรียมและส่งมอบให้ เตรียมความพร้อมก่อนสอน เข้าสอนและเลิกสอนตรงเวลา ดูแลนักเรียนด้วยความสุภาพปลอดภัย และส่งรายงานพัฒนาการนักเรียนหลังสอนตามที่กำหนด</li>
        <li style="margin-bottom:4px;"><strong>การลาสอน การมาสาย และความรับผิดชอบเมื่อผิดนัด:</strong> หากผู้รับจ้างจำเป็นต้องลาสอน ต้องแจ้งล่วงหน้าอย่างน้อย <strong>24 ชั่วโมง</strong> (เว้นแต่เจ็บป่วยกะทันหันหรือเหตุสุดวิสัยที่มีหลักฐาน) โดยจะไม่คิดค่าตอบแทนในคาบที่ไม่ได้สอน • กรณีขาดสอนโดยไม่แจ้งล่วงหน้า หรือมาสายเกิน 15 นาทีซ้ำซ้อนโดยไม่มีเหตุอันควร: (1) ตักเตือนเป็นลายลักษณ์อักษร (2) หักค่าตอบแทนตามสัดส่วนเวลาจริงหรือชดเชยส่วนลดที่ผู้ว่าจ้างต้องคืนนักเรียนตามจริง และ (3) หากผิดซ้ำเกิน 3 ครั้ง ผู้ว่าจ้างมีสิทธิ์บอกเลิกสัญญาได้ทันที</li>
        <li style="margin-bottom:4px;"><strong>การรักษาความลับ ลิขสิทธิ์ชีท และข้อห้ามสำคัญ (Non-Disclosure &amp; Non-Solicitation):</strong>
          (ก) ห้ามคัดลอก ส่งต่อ จำหน่าย หรือนำไฟล์ชีทสอนส่วนกลาง ข้อสอบ และข้อมูลนักเรียน/ผู้ปกครอง (ตาม พ.ร.บ. PDPA) ไปใช้เพื่อประโยชน์ส่วนตัวหรือบุคคลภายนอกโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร
          (ข) ห้ามชักชวนหรือรับสอนนักเรียนในสังกัดของผู้ว่าจ้างเป็นการส่วนตัวลับหลังระหว่างมีสัญญาและภายใน 6 เดือนหลังสิ้นสุดสัญญา
          (ค) ห้ามใช้ความรุนแรง ล่วงละเมิด หรือแสดงพฤติกรรมไม่เหมาะสมต่อนักเรียนโดยเด็ดขาด
          <br/><strong>บทลงโทษตามระดับความผิด:</strong> หากฝ่าฝืนข้อ (ก)–(ค) ผู้ว่าจ้างมีสิทธิ์บอกเลิกสัญญาจ้างได้ทันที โดยชำระเฉพาะค่าชั่วโมงที่สอนจริงก่อนวันผิดสัญญา (หักความเสียหายตามจริงที่มีหลักฐาน) และสงวนสิทธิ์เรียกค่าเสียหายทางแพ่งหรือดำเนินคดีตามกฎหมายลิขสิทธิ์ / PDPA / กฎหมายอาญาแล้วแต่กรณี</li>
        <li><strong>สิทธิ์ของติวเตอร์และการยุติสัญญาที่เป็นธรรม:</strong> ผู้รับจ้างมีสิทธิ์ได้รับค่าตอบแทนครบถ้วนตามชั่วโมงที่สอนจริง มีสิทธิ์ขอทราบผลการประเมินและปรับตารางล่วงหน้า สามารถขอยุติสัญญาได้โดยแจ้งล่วงหน้าอย่างน้อย <strong>15 วัน</strong> เพื่อไม่ให้กระทบการเรียนของนักเรียน และสามารถแจ้งขอลบสำเนาเอกสารส่วนบุคคล (Resume/สำเนาบัตร ปชช.) ได้เมื่อสิ้นสุดสัญญาและเคลียร์ยอดค้างชำระครบถ้วนแล้ว</li>
      </ol>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-top:18px; text-align:center; font-size:0.75rem;">
      <div><div style="height:40px;"></div><div>ลงชื่อ ....................................... ผู้รับจ้าง (ติวเตอร์)</div><div style="margin-top:4px;">( ${escHtml(d.full)} )</div><div style="margin-top:3px;">วันที่ ....... / ....... / ...........</div></div>
      <div><div style="height:40px;"></div><div>ลงชื่อ ....................................... ผู้ว่าจ้าง</div><div style="margin-top:4px;">( เรียนชิว ติวเพลิน )</div><div style="margin-top:3px;">วันที่ ${fmtThaiYMD(nowStamp().slice(0, 10))}</div></div>
      <div><div style="height:40px;"></div><div>ลงชื่อ ....................................... พยาน</div><div style="margin-top:4px;">( ................................................. )</div><div style="margin-top:3px;">วันที่ ....... / ....... / ...........</div></div>
    </div>`;
  docPrintModal.classList.add('open');
  refreshIcons();
}
function deleteTutor(i) { const t = tutors.splice(i, 1)[0]; logAudit('แอดมินเมย์', 'ติวเตอร์/ค่าตอบแทน', 'นำติวเตอร์ออก', t.nick, 'ลบแล้ว'); renderAdminPortal(); }

function openEditStudentModal(id) {
  esRoom.innerHTML = '<option value="">-- ออนไลน์ / ไม่ระบุห้อง --</option>' + onsiteRooms.map(r => `<option value="${r.id}">${escHtml(r.label)}</option>`).join('');
  if (id) {
    const s = students.find(x => x.id === id);
    esId.value = s.id; esNick.value = s.nick; esFull.value = s.full; esGrade.value = s.grade;
    esMode.value = s.mode; esStatus.value = s.status; esPayChannel.value = s.payChannel || 'bank_transfer';
    esExamCode.value = s.examCode || (s.mode === 'onsite' ? generateNextExamCode() : '');
    esSchool.value = s.school; esParent.value = s.parent; esAllergy.value = s.allergy;
    esStatusNote.value = s.statusNote || ''; esRoom.value = s.roomId || '';
  } else {
    esId.value = ''; esNick.value = ''; esFull.value = ''; esStatus.value = 'active'; esPayChannel.value = 'bank_transfer';
    esExamCode.value = generateNextExamCode(); esStatusNote.value = '';
  }
  editStudentModal.classList.add('open');
}
function saveEditedStudent() {
  const modeVal = esMode.value;
  let codeVal = (esExamCode.value || '').replace(/[^0-9]/g, '').slice(0, 4);
  if (modeVal === 'onsite' && !codeVal) codeVal = generateNextExamCode();
  const d = { nick: esNick.value.trim() || 'นักเรียนใหม่', full: esFull.value.trim() || esNick.value.trim(), grade: esGrade.value, mode: modeVal, status: esStatus.value, payChannel: esPayChannel.value, examCode: codeVal, school: esSchool.value, parent: esParent.value, allergy: esAllergy.value, statusNote: esStatusNote.value.trim() || '-', roomId: esRoom.value };
  const payLbl = d.payChannel === 'cash_counter' ? 'เงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จ)' : 'โอนผ่านบัญชีธนาคาร';
  const stLbl = (stuStatusMeta[d.status] || { label: d.status }).label;
  if (esId.value) {
    const s = students.find(x => x.id === esId.value), oldV = `${s.nick} (${(stuStatusMeta[s.status] || { label: s.status }).label} • รหัสสอบ ${s.examCode || '-'})`;
    Object.assign(s, d);
    logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', `แก้ไขข้อมูล/สถานะ ${s.nick}`, oldV, `${d.nick} (${stLbl} • ${payLbl} • รหัสสอบ ${d.examCode || '-'})`);
  } else {
    students.unshift({ id: 'S' + Date.now(), ...d, stars: 5, pdpa: true, photo: makeStudentAvatar(d.nick, '#e0e7ff', '#c7d2fe', '#39345c', false) });
    logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', 'เพิ่มนักเรียนใหม่', '-', `${d.nick} (${d.grade} • ${stLbl} • รหัสสอบ ${d.examCode || '-'})`);
  }
  closeModal('editStudentModal'); renderAdminPortal(); showToast('บันทึกข้อมูลนักเรียน รหัสสอบ และลงประวัติแล้ว');
}

// ==================== FULL-PAGE MAKEUP & CALENDAR ADD ====================
function openMakeupPage(stuId) { activeMakeupStuId = stuId; selectedMakeupChapterIds = new Set(); const s = students.find(x => x.id === stuId); if (!s) return; const rm = onsiteRooms.find(r => r.id === s.roomId); mkPageStudentTitle.textContent = `จัดสิทธิ์ชดเชยออนไลน์: ${s.nick} (${s.full})`; mkPageStudentMeta.textContent = `ระดับชั้น ${s.grade} • ${rm ? rm.label : 'On-site'} • นโยบาย: ขาด/ลาเรียนคิดเต็มเดือน และเปิดชดเชยออนไลน์ฟรีแยกสิทธิ์ทีละครั้ง`; mkFilterGrade.value = ['ป.6', 'ม.1', 'ม.2', 'ม.3'].includes(s.grade) ? s.grade : 'all'; mkFilterSubj.value = 'all'; mkSearchInput.value = ''; document.querySelectorAll('.admin-view').forEach(e => e.style.display = 'none'); document.getElementById('admin_makeup_page').style.display = 'block'; renderMakeupStudentHistory(); renderMakeupCatalog(); refreshIcons(); }
function renderMakeupStudentHistory() { const list = studentMakeupRecords.filter(r => r.stuId === activeMakeupStuId); mkStudentHistoryList.innerHTML = list.length ? list.map(r => `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 12px; border:1px solid var(--yellow); background:var(--orange-bg); border-radius:10px;"><div><strong style="font-size:0.86rem; color:#9a3412;">${escHtml(r.title)}</strong><div style="font-size:0.76rem; color:var(--gray-mid);">ขาดเรียนวันที่ ${fmtThaiYMD(r.absenceDate)} • ระยะเวลา ${r.durationDays} วัน (หมดอายุ ${fmtThaiYMD(r.expiryDate)}) ${r.note ? '• ' + escHtml(r.note) : ''}</div></div><div style="display:flex; gap:6px; align-items:center;"><span class="badge b-orange">แยก Slot อิสระ (${r.id})</span><button class="btn btn-sm btn-outline" onclick="removeMakeupRecord('${r.id}')">ยกเลิกสิทธิ์</button></div></div>`).join('') : '<div style="font-size:0.82rem; color:var(--gray-muted);">ยังไม่มีรายการชดเชยออนไลน์ที่เปิดไว้</div>'; }
function renderMakeupCatalog() { const g = mkFilterGrade.value, sub = mkFilterSubj.value, q = mkSearchInput.value.trim().toLowerCase(), activeIds = new Set(studentMakeupRecords.filter(r => r.stuId === activeMakeupStuId).map(r => r.chapterId)); const items = makeupCatalog.filter(ch => (g === 'all' || ch.grade === g) && (sub === 'all' || ch.subj === sub) && (!q || `${ch.title} ${ch.subj} ${ch.grade}`.toLowerCase().includes(q))); mkSelectedCountBadge.textContent = `เลือกแล้ว ${selectedMakeupChapterIds.size} บท`; mkCatalogGrid.innerHTML = items.map(ch => { const isSel = selectedMakeupChapterIds.has(ch.id), hasAct = activeIds.has(ch.id); return `<div class="makeup-chapter-card ${isSel ? 'checked' : ''} ${hasAct && !isSel ? 'has-active' : ''}" onclick="toggleMakeupChapter('${ch.id}')"><input type="checkbox" ${isSel ? 'checked' : ''} style="margin-top:3px; pointer-events:none;"/><div style="flex:1;"><div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:4px;"><span class="badge b-blue">${ch.grade}</span><span class="badge b-gray">${ch.subj}</span>${hasAct ? '<span class="badge b-red">มีสิทธิ์เดิมอยู่</span>' : ''}</div><div style="font-size:0.82rem; font-weight:600; color:var(--gray-dark);">${escHtml(ch.title)}</div></div></div>`; }).join(''); }
function toggleMakeupChapter(chId) { if (selectedMakeupChapterIds.has(chId)) selectedMakeupChapterIds.delete(chId); else selectedMakeupChapterIds.add(chId); renderMakeupCatalog(); }
function confirmFullPageMakeup() { if (!selectedMakeupChapterIds.size) return showToast('กรุณาเลือกอย่างน้อย 1 บทเรียน'); const s = students.find(x => x.id === activeMakeupStuId), absDate = mkAbsenceDate.value || nowStamp().slice(0, 10), days = Math.max(1, Number(mkDurationDays.value || 14)), expIso = addDaysIso(absDate, days), note = mkNoteInput.value.trim(), addedTitles = []; selectedMakeupChapterIds.forEach(chId => { const ch = makeupCatalog.find(c => c.id === chId); if (!ch) return; const fullTitle = `${ch.subj} ${ch.grade} — ${ch.title}`; const rec = { id: 'MK' + Math.floor(1000 + Math.random() * 9000), stuId: activeMakeupStuId, chapterId: ch.id, title: fullTitle, absenceDate: absDate, grantedDate: nowStamp().slice(0, 10), durationDays: days, daysLeft: days, expiryDate: expIso, note }; studentMakeupRecords.unshift(rec); addedTitles.push(fullTitle); if (activeMakeupStuId === 'S01') stuActiveCourses.push({ id: rec.id, cat: 'ชดเชย On-site 14 วัน', title: `${fullTitle} (รอบขาด ${absDate})`, badge: `ชดเชย ${days} วัน`, progress: 0, daysLeft: days, totalDays: days, expiryDate: expIso }); }); logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', `เปิดสิทธิ์ชดเชยออนไลน์ให้ ${s ? s.nick : ''}`, '-', `${addedTitles.length} บท (ขาด ${absDate}, หมดอายุ ${expIso})`); selectedMakeupChapterIds.clear(); mkNoteInput.value = ''; renderMakeupStudentHistory(); renderMakeupCatalog(); showToast(`เปิดสิทธิ์ชดเชยออนไลน์ ${addedTitles.length} บทเรียบร้อย!`); }
function removeMakeupRecord(id) { const idx = studentMakeupRecords.findIndex(r => r.id === id); if (idx >= 0) { const rem = studentMakeupRecords.splice(idx, 1)[0]; logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', 'ยกเลิกสิทธิ์ชดเชยออนไลน์', rem.title, 'ยกเลิกแล้ว'); renderMakeupStudentHistory(); renderMakeupCatalog(); showToast('ยกเลิกสิทธิ์ชดเชยรายการนี้แล้ว'); } }
function addCalendarEvent() {
  if (!calEvTitle.value.trim()) return;
  const ev = { id: 'EV' + Date.now(), date: calEvDate.value, time: calEvTime.value, owner: calEvOwner.value, title: calEvTitle.value.trim(), type: calEvType.value };
  calendarEvents.push(ev);
  calendarHistory.unshift({ id: 'CH' + Date.now(), time: nowStamp(), actor: 'แอดมินเมย์', action: 'เพิ่มนัดหมายปฏิทิน', oldVal: '-', newVal: `${ev.date} ${ev.time} • ${ev.title} (${ev.owner})` });
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'เพิ่มนัดหมายปฏิทินกลาง', '-', `${ev.date} ${ev.time} • ${ev.title}`);
  calEvTitle.value = ''; renderGoogleCalendar('adminGcalContainer', true); renderCalendarHistory(); showToast('เพิ่มลงปฏิทินกลางและบันทึกประวัติแล้ว');
}
