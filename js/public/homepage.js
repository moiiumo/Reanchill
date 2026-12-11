// ==================== PUBLIC TOPBAR TRACK JUMP & CMS ====================
function jumpToCourseTrack(cat) {
  setCourseCat(cat);
  const el = document.getElementById('courses');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const HOMEPAGE_CMS_STORAGE_KEY = 'reanchill_homepage_cms_v1';
let _cmsHydratedFromStorage = false;

function loadSavedHomepageCmsOnce() {
  if (_cmsHydratedFromStorage) return;
  _cmsHydratedFromStorage = true;
  try {
    const raw = localStorage.getItem(HOMEPAGE_CMS_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && saved.homepageCms) Object.assign(homepageCms, saved.homepageCms);
    if (saved && saved.socialLinks) Object.assign(socialLinks, saved.socialLinks);
    if (saved && Array.isArray(saved.careers) && saved.careers.length) careers = saved.careers;
  } catch (_) {}
}

function persistHomepageCms() {
  try {
    localStorage.setItem(HOMEPAGE_CMS_STORAGE_KEY, JSON.stringify({ homepageCms, socialLinks, careers }));
  } catch (_) {}
}

function applyHomepageLayout() {
  const container = document.getElementById('publicSectionsContainer');
  if (!container) return;
  const defaultOrder = ['news', 'halloffame', 'courses', 'book-video', 'shop', 'careers', 'social-showcase'];
  const order = Array.isArray(homepageCms.sectionOrder) && homepageCms.sectionOrder.length ? homepageCms.sectionOrder : defaultOrder;
  const hidden = homepageCms.hiddenSections || {};
  let visibleIdx = 0;
  order.forEach((secId) => {
    const el = document.getElementById(secId);
    if (!el) return;
    container.appendChild(el);
    if (hidden[secId]) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
      el.classList.remove('sec-white', 'sec-cream');
      el.classList.add(visibleIdx % 2 === 0 ? 'sec-white' : 'sec-cream');
      visibleIdx++;
    }
  });
}

function applyHomepageCms() {
  loadSavedHomepageCmsOnce();
  if (homepageCms.pageTitle) document.title = homepageCms.pageTitle;
  contactInfo.phone = homepageCms.phone;
  contactInfo.phoneRaw = homepageCms.phone.replace(/[^0-9]/g, '');
  cmsHeroBadge.innerHTML = `<i data-lucide="sparkles"></i> ${escHtml(homepageCms.heroBadge)}`;
  cmsHeroTitle.textContent = homepageCms.heroTitle;
  cmsHeroSlogan.textContent = homepageCms.heroSlogan;
  cmsHeroDesc.textContent = homepageCms.heroDesc;
  if (document.getElementById('cmsHeroCtaPrimary') && homepageCms.heroCtaPrimary) {
    cmsHeroCtaPrimary.innerHTML = `<i data-lucide="book-open"></i> ${escHtml(homepageCms.heroCtaPrimary)}`;
  }
  if (document.getElementById('cmsHeroCtaSecondary') && homepageCms.heroCtaSecondary) {
    cmsHeroCtaSecondary.innerHTML = `<i data-lucide="file-pen-line"></i> ${escHtml(homepageCms.heroCtaSecondary)}`;
  }
  if (document.getElementById('cmsHeroVideoTitle') && homepageCms.heroVideoTitle) {
    cmsHeroVideoTitle.textContent = homepageCms.heroVideoTitle;
  }
  if (typeof renderHeroVideoStage === 'function') renderHeroVideoStage();
  cmsHeroBullet1.textContent = homepageCms.bullet1;
  cmsHeroBullet2.textContent = homepageCms.bullet2;
  cmsNewsTitle.textContent = homepageCms.newsTitle;
  if (document.getElementById('cmsNewsSub') && homepageCms.newsSub) cmsNewsSub.textContent = homepageCms.newsSub;
  cmsHofTitle.textContent = homepageCms.hofTitle;
  if (document.getElementById('cmsHofSub') && homepageCms.hofSub) cmsHofSub.textContent = homepageCms.hofSub;
  cmsCoursesTitle.textContent = homepageCms.coursesTitle;
  if (document.getElementById('cmsCoursesSub') && homepageCms.coursesSub) cmsCoursesSub.textContent = homepageCms.coursesSub;
  if (document.getElementById('cmsBookVidTitle')) cmsBookVidTitle.textContent = homepageCms.bookVidTitle;
  if (document.getElementById('cmsBookVidSub') && homepageCms.bookVidSub) cmsBookVidSub.textContent = homepageCms.bookVidSub;
  cmsCareersTitle.textContent = homepageCms.careersTitle;
  if (document.getElementById('cmsCareersSub') && homepageCms.careersSub) cmsCareersSub.textContent = homepageCms.careersSub;
  cmsShopTitle.textContent = homepageCms.shopTitle;
  if (document.getElementById('cmsShopSub') && homepageCms.shopSub) cmsShopSub.textContent = homepageCms.shopSub;
  if (document.getElementById('cmsSocialTitle') && homepageCms.socialTitle) cmsSocialTitle.textContent = homepageCms.socialTitle;
  if (document.getElementById('cmsSocialSub') && homepageCms.socialSub) cmsSocialSub.textContent = homepageCms.socialSub;
  if (document.getElementById('cmsSupportTitle') && homepageCms.supportTitle) cmsSupportTitle.textContent = homepageCms.supportTitle;
  cmsSupportMsg.textContent = homepageCms.supportMsg;
  cmsSupportPhoneBtn.href = 'tel:' + contactInfo.phoneRaw;
  cmsSupportPhoneBtn.innerHTML = `<i data-lucide="phone"></i> โทร ${escHtml(contactInfo.phone)}`;
  if (document.getElementById('cmsFbChannelBtn')) cmsFbChannelBtn.href = socialLinks.fb;
  if (document.getElementById('cmsYtChannelBtn')) cmsYtChannelBtn.href = socialLinks.yt;
  if (document.getElementById('cmsLineOaSupportBtn')) cmsLineOaSupportBtn.href = socialLinks.line;
  cmsFooterDesc.textContent = homepageCms.footerDesc;
  cmsFooterPhone.href = 'tel:' + contactInfo.phoneRaw;
  cmsFooterPhone.textContent = contactInfo.phone;
  applyHomepageLayout();
  renderSocialLinks();
  renderSocialShowcase();
  refreshIcons();
}

function renderHallOfFame() {
  const perSlide = 3, totalSlides = Math.max(1, Math.ceil(hallOfFame.length / perSlide));
  hofSlideIdx = ((hofSlideIdx % totalSlides) + totalSlides) % totalSlides;
  const slice = hallOfFame.slice(hofSlideIdx * perSlide, hofSlideIdx * perSlide + perSlide);
  publicHofGrid.innerHTML = slice.map(h => `<div class="hof-card">
    <img src="${h.img}" class="hof-photo" alt="${escHtml(h.name)}" />
    <div class="card-body" style="padding:14px 16px;">
      <span class="badge b-yellow" style="margin-bottom:6px;"><i data-lucide="award"></i> ${escHtml(h.badge)}</span>
      <h3 style="font-size:0.96rem; color:var(--blue-deep); margin-bottom:3px;">${escHtml(h.name)}</h3>
      <p style="font-size:0.81rem; color:var(--gray-mid); line-height:1.45;">${escHtml(h.caption)}</p>
    </div>
  </div>`).join('');
  publicHofDots.innerHTML = Array.from({ length: totalSlides }, (_, i) => `<button class="hof-dot ${i === hofSlideIdx ? 'active' : ''}" onclick="goHofSlide(${i})" aria-label="สไลด์ ${i + 1}"></button>`).join('');
  refreshIcons();
}
function stepHofSlide(d) { hofSlideIdx += d; renderHallOfFame(); }
function goHofSlide(i) { hofSlideIdx = i; renderHallOfFame(); }
function startHofAutoRotate() {
  if (hofTimer) clearInterval(hofTimer);
  hofTimer = setInterval(() => { if (publicSite.style.display !== 'none') stepHofSlide(1); }, 5500);
  if (typeof startPeekMascotLoop === 'function') startPeekMascotLoop();
}

// ==================== PUBLIC RENDERERS ====================
function extractYoutubeVideoId(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : '';
}

function renderHeroVideoStage() {
  const stage = document.getElementById('heroVideoStage');
  if (!stage) return;
  const url = (homepageCms.heroVideoUrl || '').trim();
  const ytId = extractYoutubeVideoId(url);

  // หากมีลิงก์ YouTube หรือ MP4 -> เล่นอัตโนมัติทันทีเมื่อเปิดเว็บ (ไม่มีมาสคอตบังคลิป!)
  if (ytId) {
    stage.onclick = null;
    stage.style.cursor = 'default';
    stage.style.padding = '0';
    stage.style.minHeight = '300px';
    stage.style.backgroundImage = '';
    stage.style.position = 'relative';
    stage.innerHTML = `
      <iframe id="heroYtIframe"
        src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&playsinline=1&rel=0&modestbranding=1"
        style="width:100%; height:100%; min-height:300px; border:none; display:block;"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen></iframe>
      <button type="button" id="heroUnmuteBtn" class="hero-unmute-pill" onclick="unmuteHeroIntroVideo('${ytId}')">
        🔊 เปิดเสียงคลิป
      </button>`;
    return;
  }

  if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    stage.onclick = null;
    stage.style.cursor = 'default';
    stage.style.padding = '0';
    stage.style.minHeight = '300px';
    stage.style.backgroundImage = '';
    stage.innerHTML = `<video src="${escHtml(url)}" autoplay muted loop playsinline controls style="width:100%; height:100%; min-height:300px; object-fit:cover; display:block;"></video>`;
    return;
  }

  // กรณียังไม่ได้ใส่ลิงก์คลิป -> แสดงกล่องสะอาดตาพร้อมปุ่ม Play (ไม่มีมาสคอตบัง)
  stage.style.padding = '24px 18px';
  stage.style.minHeight = '290px';
  stage.style.backgroundImage = '';
  stage.style.cursor = 'pointer';
  stage.onclick = () => playIntroVideo();
  stage.innerHTML = `
    <div class="play-ring" style="margin-bottom:14px;" title="เล่นคลิปแนะนำเรียนชิว ติวเพลิน"><i data-lucide="play" style="width:28px; height:28px;"></i></div>
    <h3 id="cmsHeroVideoTitle" style="font-size:1.06rem;">${escHtml(homepageCms.heroVideoTitle || 'วิดีโอแนะนำ เรียนชิว ติวเพลิน')}</h3>
    <span class="badge" style="margin-top:6px; background:rgba(255,255,255,0.18); color:#fed190; border:1px solid rgba(254,209,144,0.38);">คลิกเพื่อชมบรรยากาศห้องเรียน &amp; ระบบติวออนไลน์</span>`;
  refreshIcons();
}

function unmuteHeroIntroVideo(ytId) {
  const frame = document.getElementById('heroYtIframe');
  const btn = document.getElementById('heroUnmuteBtn');
  if (frame && ytId) {
    frame.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&loop=1&playlist=${ytId}&playsinline=1&rel=0&modestbranding=1`;
  }
  if (btn) btn.remove();
}

function playIntroVideo() {
  const url = (homepageCms.heroVideoUrl || '').trim();
  const ytId = extractYoutubeVideoId(url);
  if (ytId) {
    heroVideoStage.onclick = null;
    heroVideoStage.style.cursor = 'default';
    heroVideoStage.style.padding = '0';
    heroVideoStage.style.minHeight = '300px';
    heroVideoStage.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&loop=1&playlist=${ytId}&playsinline=1&rel=0" style="width:100%; height:100%; min-height:300px; border:none; display:block;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    heroVideoStage.onclick = null;
    heroVideoStage.style.cursor = 'default';
    heroVideoStage.style.padding = '0';
    heroVideoStage.style.minHeight = '300px';
    heroVideoStage.innerHTML = `<video src="${escHtml(url)}" controls autoplay style="width:100%; height:100%; min-height:300px; object-fit:cover; display:block;"></video>`;
  } else {
    heroVideoStage.innerHTML = `<div style="padding:18px;"><span class="badge b-yellow" style="margin-bottom:8px;">ยังไม่ได้แปะลิงก์คลิป YouTube</span><h3>ยินดีต้อนรับสู่ ${escHtml(homepageCms.heroTitle)}</h3><p style="font-size:0.82rem; color:#fed190; margin:8px 0 12px;">แอดมินสามารถแปะลิงก์ YouTube ของคลิปนี้ได้ที่: แอดมิน → หน้าเว็บ (CMS) ข่าว &amp; ลูกศิษย์ → โซนที่ 1 Hero</p><a href="#courses" class="btn btn-orange btn-sm">ดูคอร์สเรียนทั้งหมด</a></div>`;
  }
}

// ==================== PLAYFUL PEEK-A-BOO MASCOTS CONTROLLER ====================
let _peekMascotTimer = null;
let _peekHideTimer = null;
let _peekNextSide = 'left';
let _peekDismissed = false;
const PEEK_LINES_LEFT = [
  'จ๊ะเอ๋! วันนี้ติววิชาอะไรดี? ✨',
  'สู้ๆ นะคนเก่ง! มาเรียนชิวกัน 💪',
  'มีข้อสอบฟรีในหนังสือด้วยนะ 📘',
  'จิ้มเราเล่นได้นะ ฮิฮิ 😆',
  'เรียนสดกลุ่มเล็กไม่เกิน 7 คน! 🏫'
];
const PEEK_LINES_RIGHT = [
  'จ๊ะเอ๋! พร้อมตะลุยโจทย์ยัง? 🚀',
  'สายวิทย์–วิศวะ เจอกันในคอร์ส! ⚡',
  'ทำโจทย์เสร็จอย่าลืมจิบน้ำนะ 🧃',
  'คิดไม่ออกมาถามพี่ๆ ได้เลย! 💡',
  'ติวสนุก เข้าใจลึก สอบติดแน่! 🏆'
];
const PEEK_TAP_CHEERS = [
  'เย้! จับตัวได้แล้ว! 🎉',
  'เก่งมาก! กดโดนด้วย 😆',
  'ขอให้สอบติดทุกคนเลยนะ! 🏆',
  'ฮ่าๆ จั๊กจี้นะ! สู้ๆ จ้า ✨'
];

function startPeekMascotLoop() {
  if (_peekMascotTimer || _peekDismissed) return;
  const scheduleNext = (delayMs) => {
    _peekMascotTimer = setTimeout(() => {
      _peekMascotTimer = null;
      if (_peekDismissed) return;
      const pub = document.getElementById('publicSite');
      if (!pub || pub.style.display === 'none') {
        scheduleNext(4000);
        return;
      }
      const side = _peekNextSide;
      _peekNextSide = side === 'left' ? 'right' : 'left';
      showPeekMascot(side);
      scheduleNext(9200);
    }, delayMs);
  };
  scheduleNext(2200);
}

function showPeekMascot(side) {
  const leftEl = document.getElementById('peekMascotLeft');
  const rightEl = document.getElementById('peekMascotRight');
  if (!leftEl || !rightEl) return;
  leftEl.classList.remove('peek-visible', 'peek-giggle');
  rightEl.classList.remove('peek-visible', 'peek-giggle');

  const el = side === 'left' ? leftEl : rightEl;
  const bub = document.getElementById(side === 'left' ? 'peekBubbleLeft' : 'peekBubbleRight');
  const lines = side === 'left' ? PEEK_LINES_LEFT : PEEK_LINES_RIGHT;
  if (bub) bub.textContent = lines[Math.floor(Math.random() * lines.length)];

  el.classList.add('peek-visible');
  if (_peekHideTimer) clearTimeout(_peekHideTimer);
  _peekHideTimer = setTimeout(() => {
    el.classList.remove('peek-visible', 'peek-giggle');
  }, 4800);
}

function tapPeekMascot(side) {
  const el = document.getElementById(side === 'left' ? 'peekMascotLeft' : 'peekMascotRight');
  const bub = document.getElementById(side === 'left' ? 'peekBubbleLeft' : 'peekBubbleRight');
  if (!el) return;
  el.classList.remove('peek-giggle');
  void el.offsetWidth;
  el.classList.add('peek-giggle');
  if (bub) bub.textContent = PEEK_TAP_CHEERS[Math.floor(Math.random() * PEEK_TAP_CHEERS.length)];
  if (_peekHideTimer) clearTimeout(_peekHideTimer);
  _peekHideTimer = setTimeout(() => {
    el.classList.remove('peek-visible', 'peek-giggle');
  }, 2100);
}

function dismissPeekMascots() {
  _peekDismissed = true;
  if (_peekMascotTimer) { clearTimeout(_peekMascotTimer); _peekMascotTimer = null; }
  if (_peekHideTimer) { clearTimeout(_peekHideTimer); _peekHideTimer = null; }
  const stage = document.getElementById('peekMascotStage');
  if (stage) stage.style.display = 'none';
}
function playBookPromoVideo() {
  const url = (homepageCms.bookVidUrl || '').trim();
  const ytId = extractYoutubeVideoId(url);
  if (ytId) {
    bookPromoVideoStage.style.padding = '0';
    bookPromoVideoStage.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0" style="width:100%; height:100%; border:none;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    bookPromoVideoStage.style.padding = '0';
    bookPromoVideoStage.innerHTML = `<video src="${escHtml(url)}" controls autoplay style="width:100%; height:100%; object-fit:cover;"></video>`;
  } else {
    bookPromoVideoStage.innerHTML = `<div style="padding:18px;"><span class="badge b-yellow" style="margin-bottom:8px;">กำลังเล่นคลิปแนะนำหนังสือ &amp; วิธีใช้งาน</span><h3>รีวิวหนังสือสรุปพิมพ์สี + วิธีกรอกรหัสทำข้อสอบ 3 เดือน</h3><p style="font-size:0.82rem; color:#fed190; margin:8px 0 12px;">แอดมินสามารถนำลิงก์ YouTube หรือ MP4 มาแปะในหน้า CMS (โซน 5) เพื่อเล่นคลิปจริงได้ทันที</p><div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;"><a href="#shop" class="btn btn-green btn-sm">ไปที่ร้านหนังสือ</a><button class="btn btn-yellow btn-sm" onclick="openLoginModal('student')">เข้าหน้ากรอกรหัส</button></div></div>`;
  }
}
function renderPublicRateTable() {
  publicMakeupPolicyBadge.textContent = rateTableConfig.makeupPolicy;
  publicRateTable.innerHTML = `<thead><tr><th>ระดับชั้น</th><th>คณิตศาสตร์</th><th>วิทยาศาสตร์</th><th>ภาษาอังกฤษ</th><th>เรียนเฉพาะบท</th></tr></thead>
  <tbody>${rateTableConfig.rows.map((r, i) => `<tr><td><strong>${escHtml(r.level)}</strong></td><td>${escHtml(r.math)}</td><td>${escHtml(r.sci)}</td><td>${escHtml(r.eng)}</td>${i === 0 ? `<td rowspan="${rateTableConfig.rows.length}" style="background:var(--yellow-bg); font-weight:600;">${escHtml(rateTableConfig.singleChapter)}</td>` : ''}</tr>`).join('')}</tbody>`;
}
function renderPublicNews() {
  publicNewsGrid.innerHTML = newsItems.map(n => `<div class="card"><img src="${n.img}" class="card-cover"/><div class="card-body">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; flex-wrap:wrap;">
      <div style="display:flex; gap:5px; align-items:center;"><span class="badge b-red">${escHtml(n.tag)}</span>${n.source === 'LINE OA' ? '<span class="badge b-green">จาก LINE OA</span>' : ''}</div>
      <span style="font-size:0.76rem; color:var(--gray-muted);">${escHtml(n.date)}</span>
    </div>
    <h3 style="font-size:0.98rem; margin-bottom:5px;">${escHtml(n.title)}</h3>
    <p style="font-size:0.83rem; color:var(--gray-muted); margin-bottom:10px;">${escHtml(n.body)}</p>
    ${n.videoUrl ? `<a href="${n.videoUrl}" target="_blank" class="btn btn-sm btn-outline"><i data-lucide="play-circle"></i> ดูคลิป</a>` : ''}
  </div></div>`).join('');
  refreshIcons();
}

function setCourseCat(cat, gradeFilter) {
  currentCourseCat = cat;
  currentCourseGradeFilter = gradeFilter || 'all';
  const activeClass = { online: 'active-blue', ocsc: 'active-red', special: 'active-yellow', onsite: 'active-orange' };
  ['online', 'ocsc', 'special', 'onsite'].forEach(c => {
    const el = document.getElementById('catTab_' + c);
    if (el) el.className = 'tab-btn' + (c === cat ? ' ' + activeClass[c] : '');
  });

  // Grade sub-filter pills for สายนักเรียน Online (ป.6, ม.1, ม.2, ม.3, ม.4, ม.5, ม.6)
  if (cat === 'online') {
    const grades = ['all', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'];
    courseGradeFilterBar.style.display = 'flex';
    courseGradeFilterBar.innerHTML = grades.map(g => `<button type="button" class="btn btn-sm ${currentCourseGradeFilter === g ? 'btn-blue' : 'btn-outline'}" onclick="setCourseCat('online','${g}')">${g === 'all' ? 'ทุกระดับชั้น (ป.6–ม.6)' : 'ชั้น ' + g}</button>`).join('');
  } else {
    courseGradeFilterBar.style.display = 'none';
    courseGradeFilterBar.innerHTML = '';
  }

  const notes = {
    online: '<span class="badge b-blue">สายนักเรียน (Online ป.6–ม.6): แยกชัดเจนทุกระดับชั้น ป.6, ม.1, ม.2, ม.3, ม.4, ม.5, ม.6 • เรียน 1 ปีเต็ม ปักหมุดเวลาได้</span>',
    ocsc: '<span class="badge b-red">สายสอบราชการ: เตรียมสอบบรรจุข้าราชการครบทุกหมวด สมัครง่ายไม่ต้องกรอกข้อมูลผู้ปกครองหรือโรงเรียน</span>',
    special: '<span class="badge b-yellow">สายสอบวิศวะ (คอร์สพิเศษ): เตรียมสอบ TPAT3 ความถนัดวิศวกรรม หุ่นยนต์ Arduino และวงจรไฟฟ้า ปั้นพอร์ตวิศวะ</span>',
    onsite: '<span class="badge b-orange">เรียนสด On-site (ป.6–ม.6): กลุ่มย่อยใกล้ รร.สิรินธรฯ ขาดเรียนชดเชยออนไลน์ 14 วัน • ติวเตอร์ลาคืนเงิน/ลดเดือนถัดไป</span>'
  };
  courseCategoryNote.innerHTML = notes[cat];
  const btnCls = { online: 'btn-blue', ocsc: 'btn-red', special: 'btn-yellow', onsite: 'btn-orange' };
  const bCls = { online: 'b-blue', ocsc: 'b-red', special: 'b-yellow', onsite: 'b-orange' };
  const labelMap = { online: 'สายนักเรียน Online', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ', onsite: 'เรียนสด On-site' };
  const list = courses.filter(c => c.cat === cat && (cat !== 'online' || currentCourseGradeFilter === 'all' || c.gradeTag === currentCourseGradeFilter));
  publicCourseGrid.innerHTML = list.map(c => `<div class="card"><img src="${c.img}" class="card-cover"/><div class="card-body">
    <div style="display:flex; justify-content:space-between; margin-bottom:6px; gap:6px; flex-wrap:wrap;"><span class="badge ${bCls[c.cat]}">${c.cat === 'online' ? 'Online ' + escHtml(c.gradeTag) : labelMap[c.cat]}</span><strong style="color:var(--blue-deep);">${escHtml(c.price)}</strong></div>
    <h3 style="font-size:0.96rem; margin-bottom:5px;">${escHtml(c.name)}</h3>
    <div style="font-size:0.78rem; font-weight:600; color:var(--orange); margin-bottom:5px;">${escHtml(c.schedule)}</div>
    <p style="font-size:0.82rem; color:var(--gray-muted); margin-bottom:12px;">${escHtml(c.desc)}</p>
    <button class="btn ${btnCls[c.cat]}" style="width:100%;" onclick="openRegisterModal('${c.cat}','${c.name.replace(/'/g, "\\'")}','${c.price}')"><i data-lucide="file-pen-line"></i> สมัครเรียนคอร์สนี้เลย</button>
  </div></div>`).join('');
  refreshIcons();
}

function renderPublicCareers() {
  publicCareerGrid.innerHTML = careers.map((cr, idx) => {
    const cid = cr.id || ('CR_' + idx);
    const uniCnt = Array.isArray(cr.universities) ? cr.universities.length : 0;
    const qualCnt = Array.isArray(cr.qualifications) ? cr.qualifications.length : 0;
    return `<div class="card" style="display:flex; flex-direction:column;">
      <div style="position:relative; cursor:pointer;" onclick="openCareerDetailModal('${cid}')">
        <img src="${cr.img}" class="card-cover"/>
        <span class="badge b-yellow" style="position:absolute; top:10px; left:10px; box-shadow:0 2px 8px rgba(0,0,0,0.18);">${escHtml(cr.category || 'แนะแนวอาชีพ')}</span>
        ${cr.yt ? `<a href="${cr.yt}" target="_blank" onclick="event.stopPropagation()" style="position:absolute; bottom:10px; right:10px; background:var(--red); color:#fff; padding:5px 12px; border-radius:999px; font-size:0.75rem; font-weight:600; display:inline-flex; align-items:center; gap:5px;"><i data-lucide="youtube"></i> ดูคลิป</a>` : ''}
      </div>
      <div class="card-body" style="display:flex; flex-direction:column; flex:1;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px; font-size:0.72rem; color:var(--gray-muted);">
          <span style="display:inline-flex; align-items:center; gap:4px; color:var(--blue); font-weight:600;"><i data-lucide="clock" style="width:13px; height:13px;"></i> อัปเดต: ${escHtml(cr.updatedAt || '10 ธ.ค. 2026')}</span>
          ${uniCnt ? `<span class="badge b-blue" style="font-size:0.68rem;">${uniCnt} มหาลัย • ${qualCnt} เกณฑ์คัดเลือก</span>` : ''}
        </div>
        <h3 style="font-size:0.98rem; margin-bottom:5px; cursor:pointer; color:var(--blue-deep);" onclick="openCareerDetailModal('${cid}')">${escHtml(cr.title)}</h3>
        <p style="font-size:0.82rem; color:var(--gray-muted); margin-bottom:8px;">${escHtml(cr.desc)}</p>
        <div style="font-size:0.78rem; background:var(--gray-bg); padding:7px 10px; border-radius:10px; margin-bottom:10px;"><strong>วิชาพื้นฐานแนะนำ:</strong> ${escHtml(cr.subjects)}</div>
        <div style="margin-top:auto; display:flex; gap:8px;">
          <button type="button" class="btn btn-sm btn-blue" style="flex:1;" onclick="openCareerDetailModal('${cid}')"><i data-lucide="graduation-cap"></i> ดูมหาลัย &amp; คุณสมบัติคัดเลือก</button>
        </div>
      </div>
    </div>`;
  }).join('');
  refreshIcons();
}

function openCareerDetailModal(cid) {
  const cr = careers.find((x, i) => (x.id || ('CR_' + i)) === cid) || careers[0];
  if (!cr) return;
  cdCatBadge.textContent = cr.category || 'แนะแนวอาชีพ';
  cdUpdatedBadge.innerHTML = `<i data-lucide="clock"></i> อัปเดตล่าสุด: ${escHtml(cr.updatedAt || '10 ธ.ค. 2026')}`;
  cdTitle.textContent = cr.title;
  const unis = Array.isArray(cr.universities) && cr.universities.length ? cr.universities : ['เปิดสอนในมหาวิทยาลัยชั้นนำทั่วประเทศ (สอบถามเพิ่มเติมผ่านแอดมิน)'];
  const quals = Array.isArray(cr.qualifications) && cr.qualifications.length ? cr.qualifications : ['ติดตามเกณฑ์ TCAS ประจำปีของแต่ละคณะและมหาวิทยาลัย'];
  const recTrack = cr.recommendedTrack || 'online';
  cdBody.innerHTML = `
    <div style="background:var(--gray-bg); border-radius:12px; padding:12px 14px; margin-bottom:12px; font-size:0.84rem; color:var(--gray-dark); line-height:1.6;">
      ${escHtml(cr.desc)}
      <div style="margin-top:8px; padding-top:8px; border-top:1px dashed #d1d5db; font-size:0.8rem;">
        <strong style="color:var(--blue-deep);">วิชาที่ควรปูพื้นฐาน:</strong> ${escHtml(cr.subjects || '-')}
      </div>
    </div>
    <div style="border:1.5px solid #dbeafe; background:#f8fbff; border-radius:12px; padding:12px 14px; margin-bottom:12px;">
      <h4 style="color:var(--blue-deep); font-size:0.92rem; margin-bottom:8px; display:flex; align-items:center; gap:6px;"><i data-lucide="school" style="color:var(--blue);"></i> มหาวิทยาลัยและคณะที่เปิดสอน</h4>
      <ul style="margin:0 0 0 18px; padding:0; font-size:0.82rem; color:var(--gray-dark); line-height:1.7;">
        ${unis.map((u) => `<li>${escHtml(u)}</li>`).join('')}
      </ul>
    </div>
    <div style="border:1.5px solid #fde68a; background:#fffdf5; border-radius:12px; padding:12px 14px; margin-bottom:12px;">
      <h4 style="color:#92400e; font-size:0.92rem; margin-bottom:8px; display:flex; align-items:center; gap:6px;"><i data-lucide="clipboard-check" style="color:var(--orange);"></i> คุณสมบัติและเกณฑ์การคัดเลือก (TCAS / วิชาสอบ)</h4>
      <ul style="margin:0 0 0 18px; padding:0; font-size:0.82rem; color:var(--gray-dark); line-height:1.7;">
        ${quals.map((q) => `<li>${escHtml(q)}</li>`).join('')}
      </ul>
    </div>
    ${cr.careerPath ? `<div style="border:1px solid #bbf7d0; background:#f0fdf4; border-radius:12px; padding:10px 14px; margin-bottom:14px; font-size:0.82rem; color:#065f46;"><strong>เส้นทางอาชีพ &amp; รายได้เริ่มต้น:</strong> ${escHtml(cr.careerPath)}</div>` : ''}
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      ${cr.yt ? `<a href="${cr.yt}" target="_blank" class="btn btn-red btn-sm" style="flex:1;"><i data-lucide="youtube"></i> ดูคลิปแนะแนวบน YouTube</a>` : ''}
      <button type="button" class="btn btn-orange btn-sm" style="flex:1;" onclick="closeModal('careerDetailModal'); jumpToCourseTrack('${recTrack}');"><i data-lucide="book-open"></i> ดูคอร์สที่เหมาะกับสายนี้</button>
      <a href="${socialLinks.line}" target="_blank" class="btn btn-line btn-sm"><i data-lucide="message-circle"></i> ปรึกษาแอดมินทาง LINE OA</a>
    </div>`;
  careerDetailModal.classList.add('open');
  refreshIcons();
}
function renderShop(targetId) {
  const el = document.getElementById(targetId); if (!el) return;
  el.innerHTML = shopBooks.map(b => {
    const stock = Number(b.stock ?? 0);
    const out = stock <= 0;
    return `<div class="card" style="${out ? 'border-color:#fecaca;' : ''}">
      <div style="position:relative;">
        <img src="${b.img}" class="card-cover" style="${out ? 'filter:grayscale(35%); opacity:0.86;' : ''}"/>
        ${out ? '<div class="book-soldout-ribbon"><span class="book-soldout-pill">หนังสือหมดแล้ว (สินค้าหมดชั่วคราว)</span></div>' : ''}
      </div>
      <div class="card-body">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
          ${out ? '<span class="badge b-red">หนังสือหมดแล้ว</span>' : `<span class="badge b-green">พร้อมส่ง (${stock} เล่ม)</span>`}
          <strong style="color:${out ? 'var(--gray-muted)' : 'var(--green)'};">${b.price} บ.</strong>
        </div>
        <h3 style="font-size:0.96rem; margin-bottom:4px;">${escHtml(b.name)}</h3>
        <div style="font-size:0.77rem; color:var(--blue); margin-bottom:6px;">${b.totalPages} หน้า • ดูตัวอย่างแนวตั้งได้ ${b.pdfUrl ? 'ไฟล์ PDF' : b.previews.length + ' หน้า'} • ข้อสอบ 20 ข้อ/ชุด</div>
        <p style="font-size:0.81rem; color:var(--gray-muted); margin-bottom:12px;">${escHtml(b.desc)}</p>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-sm btn-outline" style="flex:1;" onclick="openBookPreview('${b.id}')"><i data-lucide="eye"></i> พรีวิวแนวตั้ง</button>
          ${out
            ? '<button class="btn btn-sm btn-red" style="flex:1; opacity:0.72; cursor:not-allowed;" disabled><i data-lucide="package-x"></i> หนังสือหมดแล้ว</button>'
            : `<button class="btn btn-sm btn-green" style="flex:1;" onclick="openBookOrderModal('${b.id}')"><i data-lucide="shopping-bag"></i> สั่งซื้อหนังสือ</button>`}
        </div>
      </div>
    </div>`;
  }).join('');
  refreshIcons();
}

function openBookPreview(id) {
  activePreviewBook = shopBooks.find(b => b.id === id); if (!activePreviewBook) return;
  activePreviewIdx = 0;
  bpTitle.textContent = activePreviewBook.name;
  const out = Number(activePreviewBook.stock ?? 0) <= 0;
  if (out) {
    bpOrderBtn.disabled = true;
    bpOrderBtn.className = 'btn btn-red';
    bpOrderBtn.style.width = '100%';
    bpOrderBtn.style.opacity = '0.75';
    bpOrderBtn.innerHTML = '<i data-lucide="package-x"></i> ขณะนี้หนังสือหมดแล้ว (อยู่ระหว่างพิมพ์เพิ่ม)';
    bpOrderBtn.onclick = null;
  } else {
    bpOrderBtn.disabled = false;
    bpOrderBtn.className = 'btn btn-green';
    bpOrderBtn.style.width = '100%';
    bpOrderBtn.style.opacity = '1';
    bpOrderBtn.innerHTML = `<i data-lucide="shopping-bag"></i> สั่งซื้อหนังสือเล่มนี้ (คงเหลือ ${activePreviewBook.stock} เล่ม)`;
    bpOrderBtn.onclick = () => { closeModal('bookPreviewModal'); openBookOrderModal(id); };
  }
  if (activePreviewBook.pdfUrl) {
    bpFormatBadge.textContent = 'พรีวิวไฟล์ PDF แนวตั้ง';
    bpImage.style.display = 'none'; bpPdfFrame.style.display = 'block'; bpPdfFrame.src = activePreviewBook.pdfUrl + '#toolbar=0'; bpPageControls.style.display = 'none';
  } else {
    bpFormatBadge.textContent = 'ตัวอย่างหนังสือแนวตั้ง A4';
    bpPdfFrame.style.display = 'none'; bpPdfFrame.src = ''; bpImage.style.display = 'block'; bpPageControls.style.display = 'flex';
    updateBookPreviewSlide();
  }
  bookPreviewModal.classList.add('open');
  refreshIcons();
}
function stepBookPreview(d) { const m = Math.min(15, activePreviewBook.previews.length); activePreviewIdx = (activePreviewIdx + d + m) % m; updateBookPreviewSlide(); }
function updateBookPreviewSlide() { const m = Math.min(15, activePreviewBook.previews.length); bpImage.src = activePreviewBook.previews[activePreviewIdx]; bpCounter.textContent = `หน้าตัวอย่างแนวตั้ง ${activePreviewIdx + 1} / ${m}`; }

// ==================== SOCIAL SHOWCASE (FACEBOOK & YOUTUBE) & CONTACT LINKS ====================

function renderSocialShowcase() {
  const fbPosts = [
    { date: '2 ชั่วโมงที่แล้ว', text: 'บรรยากาศห้องเรียนสด ป.6 เตรียมสอบเข้า ม.1 วันเสาร์นี้คึกคักมาก! น้องๆ ลุยโจทย์สมการกับครูพี่บอส สนุกเข้าใจไวทุกคนเลยครับ', img: makeCover('บรรยากาศเรียนสด ป.6', 'สนุก เข้าใจลึก ใกล้ รร.สิรินธรฯ', '#39345c', '#d77e00'), likes: 128, comments: 24 },
    { date: '2 วันที่แล้ว', text: `เปิดจองคอร์สออนไลน์ ป.6–ม.6 สายสอบราชการ และสายสอบวิศวะรอบใหม่ พร้อมหนังสือสรุปพิมพ์สีแถมรหัสทำข้อสอบออนไลน์ 3 เดือน ทัก LINE OA หรือโทร ${contactInfo.phone} ได้เลย!`, img: '', likes: 94, comments: 17 }
  ];
  fbShowcaseFeed.innerHTML = fbPosts.map(p => `<div class="fb-feed-item">
    <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--gray-muted); margin-bottom:6px;"><strong style="color:#1877f2;">เรียนชิว ติวเพลิน</strong><span>${p.date}</span></div>
    <p style="font-size:0.82rem; color:var(--gray-dark); margin-bottom:8px;">${p.text}</p>
    ${p.img ? `<img src="${p.img}" style="width:100%; height:138px; object-fit:cover; border-radius:10px; margin-bottom:8px;"/>` : ''}
    <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--gray-muted); border-top:1px solid var(--gray-border); padding-top:6px;">
      <span>ถูกใจ ${p.likes} • ความคิดเห็น ${p.comments}</span>
      <a href="${socialLinks.fb}" target="_blank" style="color:#1877f2; font-weight:600;">ดูโพสต์เต็มบน Facebook →</a>
    </div>
  </div>`).join('');

  const ytVideos = [
    { title: 'ติวฟรี! เทคนิคย้ายข้างสมการ ป.6 สอบเข้า ม.1 ไม่พลาดใน 10 นาที', views: '14.2K ครั้ง', dur: '10:24', url: socialLinks.yt, thumb: makeCover('ติวฟรีคณิต ป.6', 'เทคนิคสมการเข้า ม.1', '#d03113', '#39345c') },
    { title: 'เจาะข้อสอบสายสอบราชการ เงื่อนไขสัญลักษณ์ ตัดช้อยส์ไวใน 1 นาที', views: '28.5K ครั้ง', dur: '15:40', url: socialLinks.yt, thumb: makeCover('เจาะสายสอบราชการ', 'เงื่อนไขสัญลักษณ์', '#d03113', '#d77e00') },
    { title: 'แนะแนวสายสอบวิศวะ TPAT3 & หุ่นยนต์ IoT ต้องปูวิชาอะไรตั้งแต่ ม.ต้น–ม.ปลาย', views: '9.1K ครั้ง', dur: '08:15', url: socialLinks.yt, thumb: makeCover('แนะแนวสายสอบวิศวะ', 'TPAT3 & หุ่นยนต์ IoT', '#39345c', '#059669') }
  ];
  ytShowcaseFeed.innerHTML = `
    <a href="${socialLinks.yt}" target="_blank" style="display:block; position:relative; border-radius:12px; overflow:hidden; margin-bottom:12px;">
      <img src="${ytVideos[0].thumb}" style="width:100%; height:158px; object-fit:cover; display:block;"/>
      <div style="position:absolute; inset:0; background:rgba(17,24,39,0.28); display:flex; flex-direction:column; align-items:center; justify-content:center; color:#fff;">
        <div style="width:52px; height:52px; border-radius:50%; background:#d03113; display:flex; align-items:center; justify-content:center; box-shadow:0 6px 20px rgba(208,49,19,0.45);"><i data-lucide="play" style="width:24px; height:24px;"></i></div>
        <span style="margin-top:6px; font-size:0.78rem; font-weight:600; background:rgba(0,0,0,0.6); padding:2px 10px; border-radius:999px;">คลิปแนะนำล่าสุด • ${ytVideos[0].dur}</span>
      </div>
    </a>
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${ytVideos.map(v => `<a href="${v.url}" target="_blank" class="yt-clip-row">
        <img src="${v.thumb}" style="width:88px; height:52px; object-fit:cover; border-radius:8px; flex-shrink:0;"/>
        <div style="min-width:0; flex:1;">
          <div style="font-size:0.8rem; font-weight:600; color:var(--gray-dark); line-height:1.3;">${v.title}</div>
          <div style="font-size:0.72rem; color:var(--gray-muted); margin-top:2px;">YouTube • ${v.views} • ${v.dur}</div>
        </div>
      </a>`).join('')}
    </div>`;
}

function renderSocialLinks() {
  const items = [
    ['Facebook', socialLinks.fb, 'background:#1877f2; color:#fff;'],
    ['LINE OA', socialLinks.line, 'background:#06c755; color:#fff;'],
    ['TikTok', socialLinks.tiktok, 'background:#ffffff; color:#111827; border:1.5px solid #d1d5db;'],
    ['YouTube', socialLinks.yt, 'background:#d03113; color:#fff;'],
    ['Instagram', socialLinks.ig, 'background:#e1306c; color:#fff;'],
    ['โทร ' + contactInfo.phone, 'tel:' + contactInfo.phoneRaw, 'background:#d77e00; color:#fff;']
  ];
  publicSocialLinks.innerHTML = items.map(([l, u, st]) => `<a href="${u}" ${u.startsWith('tel:') ? '' : 'target="_blank"'} class="btn btn-sm" style="${st}">${l}</a>`).join('');
}
