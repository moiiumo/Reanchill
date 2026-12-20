// ==================== CORE UTILITIES, MASCOTS, SVG GENERATORS & SHARED RENDERERS ====================

const MASCOT_HAPPY_URI = "assets/images/mascot-happy.webp";
const MASCOT_SCI_URI = "assets/images/mascot-sci.webp";
function hydrateMascots() {
  document.querySelectorAll('img[data-mascot="happy"]').forEach(img => { img.src = MASCOT_HAPPY_URI; });
  document.querySelectorAll('img[data-mascot="sci"]').forEach(img => { img.src = MASCOT_SCI_URI; });
}
function escXml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function escHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function makeCover(title, sub, c1, c2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="600" height="320" fill="url(#g)"/>
    <circle cx="520" cy="60" r="95" fill="rgba(255,255,255,0.12)"/>
    <circle cx="90" cy="270" r="80" fill="rgba(255,255,255,0.08)"/>
    <text x="36" y="150" font-family="Prompt, sans-serif" font-size="29" font-weight="700" fill="#ffffff">${escXml(title)}</text>
    <text x="36" y="196" font-family="Prompt, sans-serif" font-size="18" fill="rgba(255,255,255,0.92)">${escXml(sub)}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function makeStudentAvatar(nick, bg1, bg2, shirt, isGirl) {
  const label = (nick || 'นร').replace(/^น้อง|^คุณ/, '').slice(0, 6);
  const hair = isGirl
    ? `<path d="M56 76 C56 34, 144 34, 144 76 L150 132 C142 138, 134 134, 132 114 L68 114 C66 134, 58 138, 50 132 Z" fill="#2c2538"/>`
    : `<path d="M58 76 C58 34, 142 34, 142 76 C130 56, 70 56, 58 76 Z" fill="#2c2538"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="200" height="200" rx="100" fill="url(#ag)"/>
    <path d="M40 200 C46 154, 154 154, 160 200 Z" fill="${shirt}"/>
    <rect x="86" y="124" width="28" height="28" rx="12" fill="#f6cfb2"/>
    ${hair}
    <circle cx="100" cy="88" r="38" fill="#fbd8be"/>
    <circle cx="86" cy="86" r="4.2" fill="#2d2638"/>
    <circle cx="114" cy="86" r="4.2" fill="#2d2638"/>
    <circle cx="77" cy="96" r="5" fill="#f5a39e" opacity="0.55"/>
    <circle cx="123" cy="96" r="5" fill="#f5a39e" opacity="0.55"/>
    <path d="M89 102 Q100 112 111 102" fill="none" stroke="#8a4b3c" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="34" y="166" width="132" height="24" rx="12" fill="rgba(255,255,255,0.9)"/>
    <text x="100" y="183" text-anchor="middle" font-family="Prompt, sans-serif" font-size="13" font-weight="700" fill="#39345c">${escXml(label)}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function makeHofPhoto(initials, title, sub, c1, c2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320">
    <defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="520" height="320" fill="url(#hg)"/>
    <circle cx="445" cy="62" r="78" fill="rgba(255,255,255,0.12)"/>
    <circle cx="260" cy="118" r="56" fill="rgba(255,255,255,0.22)" stroke="#fed190" stroke-width="4"/>
    <text x="260" y="132" text-anchor="middle" font-family="Prompt, sans-serif" font-size="36" font-weight="700" fill="#ffffff">${escXml(initials)}</text>
    <text x="260" y="218" text-anchor="middle" font-family="Prompt, sans-serif" font-size="22" font-weight="700" fill="#fed190">${escXml(title)}</text>
    <text x="260" y="252" text-anchor="middle" font-family="Prompt, sans-serif" font-size="15" fill="#ffffff">${escXml(sub)}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function makePortraitPage(pageNo, bookTitle, heading, bullets, c1, c2) {
  const itemsSvg = (bullets || []).map((line, i) => `
    <rect x="34" y="${210 + i * 68}" width="352" height="54" rx="10" fill="#fff8f1" stroke="#e9dfd5" stroke-width="1.5"/>
    <circle cx="54" cy="${237 + i * 68}" r="9" fill="${c1}"/>
    <text x="54" y="${241 + i * 68}" text-anchor="middle" font-family="Prompt, sans-serif" font-size="11" font-weight="700" fill="#fff">${i + 1}</text>
    <text x="74" y="${242 + i * 68}" font-family="Prompt, sans-serif" font-size="13.5" fill="#333042">${escXml(line)}</text>
  `).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="594">
    <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="420" height="594" fill="#ffffff"/>
    <rect width="420" height="142" fill="url(#pg)"/>
    <text x="28" y="38" font-family="Prompt, sans-serif" font-size="12" fill="rgba(255,255,255,0.85)">เรียนชิว ติวเพลิน • ตัวอย่างหนังสือแนวตั้ง (A4)</text>
    <text x="28" y="78" font-family="Prompt, sans-serif" font-size="20" font-weight="700" fill="#ffffff">${escXml(bookTitle)}</text>
    <text x="28" y="112" font-family="Prompt, sans-serif" font-size="14" fill="#fed190">${escXml(heading)}</text>
    <text x="34" y="185" font-family="Prompt, sans-serif" font-size="15" font-weight="700" fill="${c1}">สรุปประเด็นสำคัญในหน้านี้</text>
    ${itemsSvg}
    <rect x="34" y="510" width="352" height="44" rx="10" fill="#f2f1f8"/>
    <text x="210" y="537" text-anchor="middle" font-family="Prompt, sans-serif" font-size="12" font-weight="600" fill="#39345c">หน้าตัวอย่างที่ ${pageNo} • เรียนชิว ติวเพลิน</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function toggleMobileMenu(force) { const d = document.getElementById('mobileDrawer'); if (typeof force === 'boolean') d.classList.toggle('open', force); else d.classList.toggle('open'); }
function openPortalDrawer(sbId) { document.getElementById(sbId).classList.add('drawer-open'); document.getElementById('sidebarBackdrop').classList.add('open'); }
function closePortalDrawers() { document.querySelectorAll('.sidebar').forEach(s => s.classList.remove('drawer-open')); document.getElementById('sidebarBackdrop').classList.remove('open'); }
function togglePortalSidebar(portalId, btnId) {
  const el = document.getElementById(portalId); if (!el) return;
  const collapsed = el.classList.toggle('sb-collapsed');
  const btn = document.getElementById(btnId);
  if (btn) btn.innerHTML = collapsed ? '<i data-lucide="panel-left-open"></i> แสดงแถบซ้าย' : '<i data-lucide="panel-left-close"></i> ซ่อนแถบซ้าย';
  refreshIcons();
}
function refreshIcons() { if (window.lucide) lucide.createIcons(); }

// ==================== FORMATTING, TOAST, MODAL & AUDIT HELPERS ====================

function nowStamp() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function logAudit(actor, module, action, oldVal, newVal) {
  auditLogs.unshift({ id: 'AU' + Date.now(), time: nowStamp(), actor, module, action, oldVal: oldVal || '-', newVal: newVal || '-' });
  if (typeof SupabaseAPI !== 'undefined' && SupabaseAPI.isReady()) {
    SupabaseAPI.syncAuditLog(actor, module, action, oldVal || '-', newVal || '-');
  }
}
function showToast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3800); }
function fmtBaht(n) { return '฿' + Number(n || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 }); }
function fmtSec(s) { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
  if (id === 'coursePreviewModal') {
    const stage = document.getElementById('cpvPlayerStage');
    if (stage && typeof ReanchillYTPlayer !== 'undefined') ReanchillYTPlayer.destroyAllIn(stage);
    if (stage) stage.innerHTML = '';
  }
  if (id === 'registerModal') {
    const wrap = document.getElementById('regCoursePreviewPlayerWrap');
    if (wrap && typeof ReanchillYTPlayer !== 'undefined') ReanchillYTPlayer.destroyAllIn(wrap);
    if (wrap) { wrap.innerHTML = ''; wrap.style.display = 'none'; }
  }
  if (id === 'docPrintModal') {
    const body = document.getElementById('docPrintBody');
    if (body) body.classList.remove('omr-print-host');
  }
}
function addDaysIso(baseIso, days) {
  const dt = new Date((baseIso || '2026-12-09') + 'T00:00:00');
  dt.setDate(dt.getDate() + Number(days || 14));
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}
function fmtThaiYMD(iso) {
  if (!iso || iso.length < 10) return iso || '-';
  const [y, m, d] = iso.slice(0, 10).split('-');
  const thM = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${Number(d)} ${thM[Number(m)] || m} ${y}`;
}


// ==================== SHARED GOOGLE CALENDAR RENDERER ====================

function renderGoogleCalendar(id, allowDelete) {
  const el = document.getElementById(id); if (!el) return;
  const dows = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  let cells = '<div class="gcal-cell empty"></div>'.repeat(2);
  for (let d = 1; d <= 31; d++) {
    const iso = `2026-12-${String(d).padStart(2, '0')}`;
    const evs = calendarEvents.filter(e => e.date === iso);
    cells += `<div class="gcal-cell ${d === 9 ? 'today' : ''}"><div class="gcal-date"><span class="${d === 9 ? 'gcal-today-dot' : ''}">${d}</span></div>${evs.map(ev => `<div class="gcal-event gcal-ev-${ev.type}" onclick="${allowDelete ? `confirmDeleteCalEvent('${ev.id}')` : `showToast('${ev.date} ${ev.time} • ${escHtml(ev.title)} (${escHtml(ev.owner)})')`}" title="${allowDelete ? 'คลิกเพื่อลบ/ดูรายละเอียด' : ''}">${ev.time} ${escHtml(ev.title)}</div>`).join('')}</div>`;
  }
  cells += '<div class="gcal-cell empty"></div>'.repeat(2);
  el.innerHTML = `<div class="gcal-wrap"><div class="gcal-toolbar"><strong>ธันวาคม 2026 (ซิงค์ ผู้บริหาร • แอดมิน • ติวเตอร์)</strong><div style="display:flex; gap:6px; flex-wrap:wrap;"><span class="badge b-blue">สอน On-site</span><span class="badge b-orange">สายสอบวิศวะ/พิเศษ</span><span class="badge b-gray">งานแอดมิน</span></div></div><div class="table-scroll"><div class="gcal-grid">${dows.map(x => `<div class="gcal-dow">${x}</div>`).join('')}${cells}</div></div></div>`;
}

// ==================== PARENT FEEDBACK & AUDIT LOG ====================
function openParentFeedbackModal(preTutorId, preParentName) { pfTutorSelect.innerHTML = tutors.map(t => `<option value="${t.id}">${escHtml(t.nick)} (${escHtml(t.spec)})</option>`).join(''); if (preTutorId) pfTutorSelect.value = preTutorId; if (preParentName) pfParentName.value = preParentName; setParentFeedbackStars(5); parentFeedbackModal.classList.add('open'); refreshIcons(); }
function setParentFeedbackStars(n) { parentFeedbackStars = n; document.querySelectorAll('#pfStarBar .star-btn').forEach((b, i) => b.classList.toggle('lit', i < n)); }
function submitParentFeedback() { const comment = pfComment.value.trim(); if (!comment) return showToast('กรุณากรอกความคิดเห็นหรือข้อเสนอแนะ'); const t = tutors.find(x => x.id === pfTutorSelect.value); parentFeedbacks.unshift({ id: 'PF' + Date.now(), date: nowStamp().slice(0, 10), parentName: pfParentName.value.trim() || 'ผู้ปกครอง (LINE OA)', tutorId: t ? t.id : '', tutorNick: t ? t.nick : '-', stars: parentFeedbackStars, comment, source: 'LINE OA (หลังรับรายงานติวเตอร์)' }); logAudit('ผู้ปกครอง (LINE OA)', 'ติวเตอร์/ค่าตอบแทน', `ส่ง Feedback ถึง ${t ? t.nick : '-'}`, '-', `ความพึงพอใจ ${parentFeedbackStars}/5 ดาว (เฉพาะแอดมิน/ผู้บริหารเห็น)`); pfComment.value = ''; closeModal('parentFeedbackModal'); renderParentFeedbackLists(); showToast('ส่งผลประเมินเข้า LINE OA ถึงแอดมินและผู้บริหารเรียบร้อย'); }
function renderParentFeedbackLists() {
  const html = parentFeedbacks.map(f => `<div style="border:1.5px solid #fecaca; background:#fff; border-radius:12px; padding:12px;"><div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;"><div><span class="badge b-green">${escHtml(f.source)}</span> <strong style="color:var(--blue-deep);">${escHtml(f.tutorNick)}</strong> <span style="font-size:0.78rem; color:var(--gray-muted);">• จาก ${escHtml(f.parentName)}</span></div><div style="display:flex; align-items:center; gap:8px;"><span class="badge b-yellow">${'★'.repeat(f.stars)}${'☆'.repeat(5 - f.stars)} (${f.stars}/5)</span><span style="font-size:0.75rem; color:var(--gray-muted);">${fmtThaiYMD(f.date)}</span></div></div><p style="font-size:0.84rem; color:var(--gray-dark);">"${escHtml(f.comment)}"</p></div>`).join('');
  if (document.getElementById('adminParentFeedbackList')) adminParentFeedbackList.innerHTML = html;
  if (document.getElementById('execParentFeedbackList')) execParentFeedbackList.innerHTML = html;
}
function renderAuditLogs() {
  const mod = document.getElementById('auditFilterModule') ? auditFilterModule.value : 'all', q = document.getElementById('auditSearch') ? auditSearch.value.trim().toLowerCase() : '';
  const filtered = auditLogs.filter(a => (mod === 'all' || a.module === mod) && (!q || `${a.action} ${a.oldVal} ${a.newVal} ${a.actor}`.toLowerCase().includes(q)));
  const renderHtml = (list) => list.length ? list.map(a => `<div style="border:1px solid #e6e7ef; border-radius:12px; padding:11px 13px; background:#fff;"><div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;"><div><span class="badge b-blue">${escHtml(a.module)}</span> <strong style="font-size:0.86rem; margin-left:4px;">${escHtml(a.action)}</strong></div><div style="font-size:0.75rem; color:var(--gray-muted);">โดย <strong>${escHtml(a.actor)}</strong> • ${a.time}</div></div><div class="audit-diff"><span class="audit-old">เดิม: ${escHtml(a.oldVal)}</span><span>→</span><span class="audit-new">ใหม่: ${escHtml(a.newVal)}</span></div></div>`).join('') : '<div style="color:var(--gray-muted); font-size:0.84rem;">ไม่พบประวัติที่ตรงเงื่อนไข</div>';
  if (document.getElementById('adminAuditLogList')) adminAuditLogList.innerHTML = renderHtml(filtered);
  if (document.getElementById('execAuditLogList')) execAuditLogList.innerHTML = renderHtml(auditLogs);
}
