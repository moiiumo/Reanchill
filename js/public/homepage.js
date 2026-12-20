// ==================== PUBLIC TOPBAR TRACK JUMP & CMS ====================
function isOnsitePublicActive() {
  return homepageCms.onsitePublicActive !== false;
}

function jumpToCourseTrack(cat) {
  if (cat === 'onsite' && !isOnsitePublicActive()) {
    cat = 'online';
  }
  setCourseCat(cat);
  const el = document.getElementById('courses');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function jumpToSection(secId) {
  const el = document.getElementById(secId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const HOMEPAGE_CMS_STORAGE_KEY = 'reanchill_homepage_cms_v1';
const COURSE_PREVIEW_STORAGE_KEY = 'reanchill_course_previews_v1';
let _cmsHydratedFromStorage = false;

function loadSavedHomepageCmsOnce() {
  if (_cmsHydratedFromStorage) return;
  _cmsHydratedFromStorage = true;
  try {
    const raw = localStorage.getItem(HOMEPAGE_CMS_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.homepageCms) Object.assign(homepageCms, saved.homepageCms);
      if (saved && saved.socialLinks) {
        const defaultYtCid = socialLinks.ytChannelId;
        const defaultYtVids = socialLinks.ytFeaturedVideos;
        Object.assign(socialLinks, saved.socialLinks);
        if (!socialLinks.ytChannelId && defaultYtCid) socialLinks.ytChannelId = defaultYtCid;
        if ((!Array.isArray(socialLinks.ytFeaturedVideos) || !socialLinks.ytFeaturedVideos.length) && Array.isArray(defaultYtVids) && defaultYtVids.length) {
          socialLinks.ytFeaturedVideos = defaultYtVids;
        }
      }
      if (saved && Array.isArray(saved.careers) && saved.careers.length) careers = saved.careers;
    }
  } catch (_) {}
  try {
    const rawPv = localStorage.getItem(COURSE_PREVIEW_STORAGE_KEY);
    if (rawPv) {
      const savedPv = JSON.parse(rawPv);
      if (savedPv && typeof savedPv === 'object') {
        Object.keys(savedPv).forEach((cid) => {
          coursePreviewLibrary[cid] = { ...(coursePreviewLibrary[cid] || {}), ...savedPv[cid] };
        });
      }
    }
  } catch (_) {}
}

function persistHomepageCms() {
  try {
    localStorage.setItem(HOMEPAGE_CMS_STORAGE_KEY, JSON.stringify({ homepageCms, socialLinks, careers }));
  } catch (_) {}
}

function persistCoursePreviews() {
  try {
    localStorage.setItem(COURSE_PREVIEW_STORAGE_KEY, JSON.stringify(coursePreviewLibrary));
  } catch (_) {}
}

function applyOnsitePublicVisibility() {
  const active = isOnsitePublicActive();
  const callout = document.getElementById('publicOnsiteCalloutBanner');
  const tabOnsite = document.getElementById('catTab_onsite');
  const rateCard = document.getElementById('publicOnsiteRateCard');
  const heroChip = document.getElementById('heroChipStudent');
  const heroBullet1Wrap = document.getElementById('heroOnsiteBulletWrap');

  if (callout) callout.style.display = active ? 'flex' : 'none';
  if (tabOnsite) tabOnsite.style.display = active ? '' : 'none';
  if (rateCard) rateCard.style.display = active ? '' : 'none';
  if (heroChip) {
    heroChip.innerHTML = active
      ? '<i data-lucide="graduation-cap" style="width:15px; height:15px; color:#fed190;"></i> ป.6–ม.6 Online &amp; สด'
      : '<i data-lucide="graduation-cap" style="width:15px; height:15px; color:#fed190;"></i> ป.6–ม.6 Online';
  }
  if (heroBullet1Wrap) {
    heroBullet1Wrap.style.display = active ? 'inline-flex' : 'none';
  }
  if (homepageCms.pageTitle) {
    document.title = active
      ? homepageCms.pageTitle
      : homepageCms.pageTitle.replace(/\s*ติวสด\s*/g, ' ').replace(/\s+/g, ' ').trim();
  }

  if (!active && currentCourseCat === 'onsite') {
    setCourseCat('online');
  }
  if (typeof applyAdminOnsiteVisibility === 'function') applyAdminOnsiteVisibility();
  if (typeof renderStudentPortal === 'function' && document.getElementById('portal_student')?.classList.contains('active')) {
    renderStudentPortal();
  }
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
  applyOnsitePublicVisibility();
  renderSocialLinks();
  renderSocialShowcase();
  refreshIcons();
}

function renderHallOfFame() {
  if (!hallOfFame.length) {
    publicHofGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:26px; background:#fff; border:1.5px dashed #cbd5e1; border-radius:16px; color:var(--gray-muted); font-size:0.86rem;">กำลังอัปเดตผลงานและภาพความสำเร็จของลูกศิษย์เร็วๆ นี้</div>';
    publicHofDots.innerHTML = '';
    return;
  }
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
  const lines = side === 'left'
    ? PEEK_LINES_LEFT.filter(l => isOnsitePublicActive() || !l.includes('เรียนสด'))
    : PEEK_LINES_RIGHT;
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
  publicNewsGrid.innerHTML = newsItems.length ? newsItems.map(n => `<div class="card"><img src="${n.img}" class="card-cover"/><div class="card-body">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; flex-wrap:wrap;">
      <div style="display:flex; gap:5px; align-items:center;"><span class="badge b-red">${escHtml(n.tag)}</span>${n.source === 'LINE OA' ? '<span class="badge b-green">จาก LINE OA</span>' : ''}</div>
      <span style="font-size:0.76rem; color:var(--gray-muted);">${escHtml(n.date)}</span>
    </div>
    <h3 style="font-size:0.98rem; margin-bottom:5px;">${escHtml(n.title)}</h3>
    <p style="font-size:0.83rem; color:var(--gray-muted); margin-bottom:10px;">${escHtml(n.body)}</p>
    ${n.videoUrl ? `<a href="${n.videoUrl}" target="_blank" class="btn btn-sm btn-outline"><i data-lucide="play-circle"></i> ดูคลิป</a>` : ''}
  </div></div>`).join('') : '<div style="grid-column:1/-1; text-align:center; padding:26px; background:#fff; border:1.5px dashed #cbd5e1; border-radius:16px; color:var(--gray-muted); font-size:0.86rem;">ยังไม่มีประกาศข่าวสารในขณะนี้ • ติดตามข่าวสารล่าสุดได้ที่ LINE OA หรือเพจ Facebook เรียนชิว ติวเพลิน</div>';
  refreshIcons();
}

function setCourseCat(cat, gradeFilter) {
  if (cat === 'onsite' && !isOnsitePublicActive()) {
    cat = 'online';
  }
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
    online: '<span class="badge b-blue">สายนักเรียน (Online ป.6–ม.6): แยกชัดเจนทุกระดับชั้น ป.6, ม.1, ม.2, ม.3, ม.4, ม.5, ม.6 • เรียน 1 ปีเต็ม มีคลิปพรีวิวให้ดูก่อนสมัคร</span>',
    ocsc: '<span class="badge b-red">สายสอบราชการ: เตรียมสอบบรรจุข้าราชการครบทุกหมวด สมัครง่ายไม่ต้องกรอกข้อมูลผู้ปกครองหรือโรงเรียน • ดูคลิปพรีวิวก่อนสมัครได้</span>',
    special: '<span class="badge b-yellow">สายสอบวิศวะ (คอร์สพิเศษ): เตรียมสอบ TPAT3 ความถนัดวิศวกรรม หุ่นยนต์ Arduino และวงจรไฟฟ้า ปั้นพอร์ตวิศวะ</span>',
    onsite: '<span class="badge b-orange">เรียนสด On-site (ป.6–ม.6): กลุ่มย่อยใกล้ รร.สิรินธรฯ ขาดเรียนชดเชยออนไลน์ 14 วัน • ติวเตอร์ลาคืนเงิน/ลดเดือนถัดไป</span>'
  };
  courseCategoryNote.innerHTML = notes[cat];
  const btnCls = { online: 'btn-blue', ocsc: 'btn-red', special: 'btn-yellow', onsite: 'btn-orange' };
  const bCls = { online: 'b-blue', ocsc: 'b-red', special: 'b-yellow', onsite: 'b-orange' };
  const labelMap = { online: 'สายนักเรียน Online', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ', onsite: 'เรียนสด On-site' };
  const list = courses.filter(c => c.cat === cat && (cat !== 'online' || currentCourseGradeFilter === 'all' || c.gradeTag === currentCourseGradeFilter));
  publicCourseGrid.innerHTML = list.length ? list.map(c => {
    const pv = getCoursePreviewData(c.id, c);
    const hasPv = Boolean(pv && pv.enabled);
    const hasRealClip = Boolean(pv && (pv.url || '').trim());
    const safeName = c.name.replace(/'/g, "\\'");
    const safePrice = c.price.replace(/'/g, "\\'");
    return `<div class="card" style="display:flex; flex-direction:column;">
      <div style="position:relative; ${hasPv ? 'cursor:pointer;' : ''}" ${hasPv ? `onclick="openCoursePreviewModal('${c.id}')"` : ''}>
        <img src="${c.img}" class="card-cover"/>
        ${hasPv ? `<span style="position:absolute; bottom:10px; right:10px; background:rgba(15,23,42,0.84); color:#fff; padding:5px 11px; border-radius:999px; font-size:0.73rem; font-weight:600; display:inline-flex; align-items:center; gap:5px; border:1px solid rgba(254,209,144,0.65); box-shadow:0 4px 12px rgba(0,0,0,0.28);">
          <i data-lucide="play-circle" style="width:14px; height:14px; color:#fed190;"></i> พรีวิว ${escHtml(pv.duration || '04:30')}${hasRealClip ? ' • คลิปจริง' : ''}
        </span>` : ''}
      </div>
      <div class="card-body" style="display:flex; flex-direction:column; flex:1;">
        <div style="display:flex; justify-content:space-between; margin-bottom:6px; gap:6px; flex-wrap:wrap;"><span class="badge ${bCls[c.cat]}">${c.cat === 'online' ? 'Online ' + escHtml(c.gradeTag) : labelMap[c.cat]}</span><strong style="color:var(--blue-deep);">${escHtml(c.price)}</strong></div>
        <h3 style="font-size:0.96rem; margin-bottom:5px;">${escHtml(c.name)}</h3>
        <div style="font-size:0.78rem; font-weight:600; color:var(--orange); margin-bottom:5px;">${escHtml(c.schedule)}</div>
        <p style="font-size:0.82rem; color:var(--gray-muted); margin-bottom:12px;">${escHtml(c.desc)}</p>
        <div style="margin-top:auto; display:flex; flex-direction:column; gap:7px;">
          ${hasPv ? `<button type="button" class="btn btn-sm btn-outline" style="width:100%; border-color:var(--orange); color:#9a3412; background:#fffaf2;" onclick="openCoursePreviewModal('${c.id}')"><i data-lucide="play-circle" style="color:var(--orange);"></i> ดูคลิปพรีวิวคอร์ส (${escHtml(pv.duration || '04:30')})</button>` : ''}
          <button type="button" class="btn ${btnCls[c.cat]}" style="width:100%;" onclick="openRegisterModal('${c.cat}','${safeName}','${safePrice}','${c.id}')"><i data-lucide="file-pen-line"></i> สมัครเรียนคอร์สนี้เลย</button>
        </div>
      </div>
    </div>`;
  }).join('') : '<div style="grid-column:1/-1; text-align:center; padding:28px; background:#fff; border:1.5px dashed #cbd5e1; border-radius:16px; color:var(--gray-muted); font-size:0.86rem;">กำลังเปิดรับลงข้อมูลคอร์สเรียนในหมวดนี้ — สอบถามรายละเอียดเพิ่มเติมได้ที่ LINE OA หรือโทร 061-620-0690 ครับ</div>';
  refreshIcons();
}

// ==================== COURSE VIDEO PREVIEW PLAYER & MODAL ====================
function buildCoursePreviewPlayerHtml(courseId, opts) {
  const c = courses.find(x => x.id === courseId);
  const pv = getCoursePreviewData(courseId, c);
  const url = (pv && pv.url ? String(pv.url) : '').trim();
  const height = (opts && opts.height) || 320;
  const autoplay = opts && opts.autoplay ? 1 : 0;
  const ytId = extractYoutubeVideoId(url);

  if (ytId) {
    return `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=${autoplay}&rel=0&modestbranding=1" style="width:100%; height:${height}px; border:none; display:block;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }
  if (url && (url.startsWith('blob:') || url.startsWith('data:video/') || url.startsWith('/api/media/') || /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url))) {
    return `<video src="${escHtml(url)}" controls controlsList="nodownload" ${autoplay ? 'autoplay' : ''} playsinline style="width:100%; max-height:${height}px; background:#000; display:block;"></video>`;
  }
  if (url && /^https?:\/\//i.test(url)) {
    return `<div style="padding:24px 18px; text-align:center; color:#fff; background:linear-gradient(135deg,#1e1b4b,#39345c); min-height:${Math.min(220, height)}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
      <span class="badge b-yellow">ลิงก์คลิปพรีวิวภายนอก</span>
      <div style="font-weight:700; font-size:0.96rem;">${escHtml(pv.title || (c ? c.name : 'คลิปพรีวิว'))}</div>
      <a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-orange"><i data-lucide="external-link"></i> เปิดดูคลิปพรีวิว</a>
    </div>`;
  }
  return `<div style="padding:24px 18px; text-align:center; color:#fff; background:linear-gradient(135deg,#1e1b4b 0%,#39345c 60%,#b45309 100%); min-height:${Math.min(240, height)}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
    <div style="width:58px; height:58px; border-radius:50%; background:rgba(249,115,22,0.92); display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 10px rgba(249,115,22,0.25);">
      <i data-lucide="play" style="width:26px; height:26px; color:#fff;"></i>
    </div>
    <div style="font-weight:700; font-size:1rem; margin-top:4px;">${escHtml(pv.title || (c ? c.name : 'ตัวอย่างการสอน'))}</div>
    <div style="font-size:0.8rem; color:#fed190; max-width:480px;">${escHtml(pv.highlights || 'ชมสไตล์การสอนจริงและเนื้อหาตัวอย่างก่อนสมัครเรียน')}</div>
    <span class="badge" style="background:rgba(255,255,255,0.16); color:#e2e8f0; border:1px solid rgba(255,255,255,0.28); margin-top:4px;">
      ความยาวตัวอย่าง ${escHtml(pv.duration || '04:30')} • รอแอดมินแปะลิงก์ YouTube หรืออัปโหลดไฟล์ MP4 จริง
    </span>
  </div>`;
}

function mountCoursePreviewPlayerIn(containerEl, courseId, opts) {
  if (!containerEl) return;
  if (typeof ReanchillYTPlayer !== 'undefined') ReanchillYTPlayer.destroyAllIn(containerEl);
  const c = courses.find(x => x.id === courseId);
  const pv = getCoursePreviewData(courseId, c);
  const url = (pv && pv.url ? String(pv.url) : '').trim();
  const ytId = extractYoutubeVideoId(url);
  if (ytId && typeof ReanchillYTPlayer !== 'undefined') {
    ReanchillYTPlayer.mount(containerEl, {
      videoId: ytId,
      title: pv.title || (c ? `ตัวอย่างการสอน: ${c.name}` : 'คลิปพรีวิวคอร์ส'),
      subtitle: 'กดเพื่อชมคลิปพรีวิวคอร์สเรียนชิว ติวเพลิน',
      watermark: 'เรียนชิว ติวเพลิน • พรีวิวคอร์สเรียน',
      autoplay: Boolean(opts && opts.autoplay),
      compact: Boolean(opts && opts.compact),
    });
    return;
  }
  containerEl.innerHTML = buildCoursePreviewPlayerHtml(courseId, opts);
}

function openCoursePreviewModal(courseId) {
  const c = courses.find(x => x.id === courseId);
  if (!c) return;
  const pv = getCoursePreviewData(c.id, c);
  const lesson = getCourseLessonData(c.id, c.name);
  const labelMap = { online: 'สายนักเรียน Online', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ', onsite: 'เรียนสด On-site' };

  cpvTrackBadge.innerHTML = `<i data-lucide="play-circle"></i> ${escHtml(labelMap[c.cat] || c.cat)}${c.gradeTag && c.cat === 'online' ? ' • ' + escHtml(c.gradeTag) : ''}`;
  cpvDurationBadge.textContent = `พรีวิว ${pv.duration || '04:30'}`;
  cpvPriceBadge.textContent = c.price || '';
  cpvCourseTitle.textContent = c.name;
  cpvPreviewTitle.textContent = pv.title || `ตัวอย่างการสอน: ${c.name}`;
  mountCoursePreviewPlayerIn(cpvPlayerStage, c.id, { height: 340, autoplay: false });
  cpvHighlightsBox.innerHTML = `<strong>จุดเด่นในคลิปพรีวิว:</strong> ${escHtml(pv.highlights || c.desc)} <div style="font-size:0.75rem; color:var(--gray-muted); margin-top:3px;">${escHtml(lesson.intro || c.desc)}</div>`;

  const parts = (lesson && Array.isArray(lesson.parts)) ? lesson.parts : [];
  cpvPartsSummaryList.innerHTML = parts.length
    ? parts.map((pt, i) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 10px; border-radius:9px; background:#f8fafc; border:1px solid #e2e8f0; font-size:0.79rem;">
        <div style="min-width:0;"><span class="badge b-blue" style="font-size:0.68rem; margin-right:6px;">${escHtml(pt.label || ('Part ' + (i + 1)))}</span><strong>${escHtml(pt.title)}</strong></div>
        <span style="font-size:0.73rem; color:var(--gray-muted); white-space:nowrap;">${escHtml(pt.duration || '25:00')}</span>
      </div>`).join('')
    : '<div style="font-size:0.78rem; color:var(--gray-muted);">ดูรายละเอียดบทเรียนเพิ่มเติมเมื่อเข้าสู่ระบบห้องเรียน</div>';

  if (c.cat === 'onsite' && !isOnsitePublicActive()) {
    cpvRegisterBtn.innerHTML = '<i data-lucide="message-circle"></i> สอบถาม &amp; สมัครเรียนสดผ่านแอดมิน LINE OA';
    cpvRegisterBtn.onclick = () => { window.open(socialLinks.line, '_blank', 'noopener'); };
  } else {
    cpvRegisterBtn.innerHTML = `<i data-lucide="file-pen-line"></i> สมัครเรียนคอร์สนี้เลย (${escHtml(c.price)})`;
    cpvRegisterBtn.onclick = () => {
      closeCoursePreviewModal();
      openRegisterModal(c.cat, c.name, c.price, c.id);
    };
  }

  coursePreviewModal.classList.add('open');
  refreshIcons();
}

function closeCoursePreviewModal() {
  closeModal('coursePreviewModal');
}

function renderPublicCareers() {
  publicCareerGrid.innerHTML = careers.length ? careers.map((cr, idx) => {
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
  }).join('') : '<div style="grid-column:1/-1; text-align:center; padding:26px; background:#fff; border:1.5px dashed #cbd5e1; border-radius:16px; color:var(--gray-muted); font-size:0.86rem;">กำลังเตรียมข้อมูลแนะแนวอาชีพและมหาวิทยาลัย — สอบถามเส้นทางการเรียนได้ที่ LINE OA ครับ</div>';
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
  el.innerHTML = shopBooks.length ? shopBooks.map(b => {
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
  }).join('') : '<div style="grid-column:1/-1; text-align:center; padding:26px; background:#fff; border:1.5px dashed #cbd5e1; border-radius:16px; color:var(--gray-muted); font-size:0.86rem;">กำลังเตรียมวางจำหน่ายหนังสือสรุปพิมพ์สี — สอบถามสั่งจองล่วงหน้าได้ที่ LINE OA ครับ</div>';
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

// ==================== SOCIAL SHOWCASE (REAL FACEBOOK PAGE & REAL YOUTUBE CHANNEL EMBEDS) ====================
let _ytAutoFeedCache = null;
let _ytAutoFeedFetching = false;

function switchShowcaseYtVideo(ytId, title) {
  const frame = document.getElementById('ytShowcaseMainFrame');
  const cap = document.getElementById('ytShowcaseActiveTitle');
  if (frame && ytId) {
    frame.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
  }
  if (cap && title) cap.textContent = title;
}

const YT_SVG_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="flex-shrink:0;"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.25 3.6-6.25 3.6z"/></svg>';

function renderYouTubeShowcaseContent(ytVideos, uploadsPlaylistId) {
  const ytUrl = (socialLinks.yt || 'https://www.youtube.com/@%E0%B9%80%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%99%E0%B8%8A%E0%B8%B4%E0%B8%A7%E0%B8%95%E0%B8%B4%E0%B8%A7%E0%B9%80%E0%B8%9E%E0%B8%A5%E0%B8%B4%E0%B8%99').trim();
  const subUrl = ytUrl + (ytUrl.includes('?') ? '&' : '?') + 'sub_confirmation=1';

  // 1) Real YouTube videos (embedded playable YouTube player + real clickable thumbnails)
  if (Array.isArray(ytVideos) && ytVideos.length > 0) {
    const first = ytVideos[0];
    ytShowcaseFeed.innerHTML = `
      <div style="border-radius:12px; overflow:hidden; background:#0f172a; border:1px solid #fecaca; margin-bottom:10px;">
        <iframe id="ytShowcaseMainFrame"
          src="https://www.youtube.com/embed/${first.videoId}?rel=0&modestbranding=1"
          style="width:100%; height:240px; border:none; display:block;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px; font-size:0.8rem;">
        <strong id="ytShowcaseActiveTitle" style="color:var(--blue-deep); flex:1; min-width:160px;">${escHtml(first.title || 'คลิปล่าสุดจากช่อง YouTube เรียนชิว ติวเพลิน')}</strong>
        <a href="${escHtml(subUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-red">${YT_SVG_ICON} กดติดตามช่อง</a>
      </div>
      ${ytVideos.length > 1 ? `<div style="display:flex; flex-direction:column; gap:7px; max-height:175px; overflow-y:auto;">
        ${ytVideos.map((v, idx) => `<button type="button" class="yt-clip-row" style="width:100%; text-align:left; cursor:pointer;" onclick="switchShowcaseYtVideo('${v.videoId}', '${escHtml(v.title || ('คลิปที่ ' + (idx + 1))).replace(/'/g, "\\'")}')">
          <img src="https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg" alt="${escHtml(v.title || 'YouTube')}" style="width:88px; height:50px; object-fit:cover; border-radius:8px; flex-shrink:0; background:#111827;"/>
          <div style="min-width:0; flex:1;">
            <div style="font-size:0.8rem; font-weight:600; color:var(--gray-dark); line-height:1.3;">${escHtml(v.title || 'คลิปจากช่อง @เรียนชิวติวเพลิน')}</div>
            <div style="font-size:0.71rem; color:var(--gray-muted); margin-top:2px;">YouTube จริง • กดเล่นในหน้านี้ได้ทันที ${v.published ? '• ' + escHtml(v.published) : ''}</div>
          </div>
        </button>`).join('')}
      </div>` : ''}`;
    refreshIcons();
    return;
  }

  // 2) Live YouTube Uploads Playlist (UU...)
  if (uploadsPlaylistId) {
    ytShowcaseFeed.innerHTML = `
      <div style="border-radius:12px; overflow:hidden; background:#0f172a; border:1px solid #fecaca; margin-bottom:10px;">
        <iframe src="https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(uploadsPlaylistId)}&rel=0&modestbranding=1"
          style="width:100%; height:360px; border:none; display:block;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:0.78rem; color:var(--gray-muted);">
        <span>เพลย์ลิสต์คลิปจริงทั้งหมดจากช่อง <strong>@เรียนชิวติวเพลิน</strong></span>
        <a href="${escHtml(subUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-red">${YT_SVG_ICON} กดติดตามช่อง YouTube</a>
      </div>`;
    refreshIcons();
    return;
  }

  // 3) Clean fallback channel card
  ytShowcaseFeed.innerHTML = `
    <div style="border:1.5px solid #fecaca; border-radius:14px; padding:24px 18px; background:linear-gradient(180deg,#fff5f5,#ffffff); text-align:center;">
      <div style="width:62px; height:62px; border-radius:18px; background:#dc2626; color:#fff; display:flex; align-items:center; justify-content:center; margin:0 auto 10px; box-shadow:0 8px 20px rgba(220,38,38,0.28);">
        <svg viewBox="0 0 24 24" width="34" height="34" fill="#ffffff" aria-hidden="true"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.25 3.6-6.25 3.6z"/></svg>
      </div>
      <h4 style="color:#991b1b; font-size:1.02rem; margin-bottom:4px;">ช่อง YouTube จริง: @เรียนชิวติวเพลิน</h4>
      <p style="font-size:0.81rem; color:var(--gray-mid); margin-bottom:14px; line-height:1.55;">
        รับชมคลิปสาระความรู้ วิทยาศาสตร์ และติวฟรีทั้งหมดได้โดยตรงที่ช่อง YouTube ทางการของเรา
      </p>
      <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
        <a href="${escHtml(ytUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-red btn-sm"><i data-lucide="external-link"></i> เปิดดูช่อง @เรียนชิวติวเพลิน</a>
        <a href="${escHtml(subUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="border-color:#dc2626; color:#dc2626;"><i data-lucide="bell"></i> กดติดตาม (Subscribe)</a>
      </div>
    </div>`;
  refreshIcons();
}

function renderSocialShowcase() {
  const fbUrl = (socialLinks.fb || 'https://www.facebook.com/profile.php?id=61592854474016').trim();
  const fbPostUrl = (socialLinks.fbPostUrl || '').trim();
  const fbPluginSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(fbUrl)}&tabs=timeline&width=500&height=430&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;
  const fbPostEmbedSrc = fbPostUrl
    ? `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(fbPostUrl)}&show_text=true&width=500`
    : '';

  fbShowcaseFeed.innerHTML = `
    <div style="border-radius:12px; overflow:hidden; border:1px solid #dbeafe; background:#f8fafc; margin-bottom:10px;">
      <iframe
        title="Facebook Page เรียนชิว ติวเพลิน"
        src="${fbPostEmbedSrc || fbPluginSrc}"
        style="width:100%; height:430px; border:none; overflow:hidden; display:block;"
        scrolling="no"
        frameborder="0"
        allowfullscreen="true"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:8px 11px; font-size:0.75rem; color:#1e3a8a;">
      <span>แสดงหน้าเพจ Facebook จริงโดยตรง (หากเบราว์เซอร์บล็อกคุกกี้หรือเพจต้องล็อกอิน กดเปิดหน้าเพจจริงด้านขวาได้ทันที)</span>
      <a href="${escHtml(fbUrl)}" target="_blank" rel="noopener noreferrer" style="color:#1877f2; font-weight:700; white-space:nowrap;">เปิดเพจ Facebook จริง →</a>
    </div>`;

  // Collect real YouTube videos configured by Admin in CMS
  const rawList = Array.isArray(socialLinks.ytFeaturedVideos) ? socialLinks.ytFeaturedVideos : [];
  const manualVideos = rawList
    .map((item, i) => {
      const u = typeof item === 'string' ? item : (item && item.url ? item.url : '');
      const vid = extractYoutubeVideoId(u);
      if (!vid) return null;
      const t = typeof item === 'object' && item.title ? item.title : `คลิปจริงจากช่อง @เรียนชิวติวเพลิน #${i + 1}`;
      const pub = typeof item === 'object' && item.published ? item.published : '';
      return { videoId: vid, title: t, published: pub };
    })
    .filter(Boolean);

  const rawChanId = (socialLinks.ytChannelId || '').trim();
  const manualUploadsList = /^UC[A-Za-z0-9_-]{18,30}$/.test(rawChanId) ? ('UU' + rawChanId.slice(2)) : '';

  if (manualVideos.length > 0) {
    renderYouTubeShowcaseContent(manualVideos, manualUploadsList);
    return;
  }
  if (manualUploadsList) {
    renderYouTubeShowcaseContent([], manualUploadsList);
    return;
  }
  if (_ytAutoFeedCache && (_ytAutoFeedCache.videos?.length || _ytAutoFeedCache.uploadsPlaylistId)) {
    renderYouTubeShowcaseContent(_ytAutoFeedCache.videos || [], _ytAutoFeedCache.uploadsPlaylistId || '');
    return;
  }

  // Render clean real channel card first, then try live auto-fetch from Cloudflare Worker /api/social/youtube
  renderYouTubeShowcaseContent([], '');
  if (!_ytAutoFeedFetching && socialLinks.yt) {
    _ytAutoFeedFetching = true;
    fetch(`/api/social/youtube?url=${encodeURIComponent(socialLinks.yt)}`, { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.ok && ((data.videos && data.videos.length) || data.uploadsPlaylistId)) {
          _ytAutoFeedCache = data;
          renderYouTubeShowcaseContent(data.videos || [], data.uploadsPlaylistId || '');
        }
      })
      .catch(() => {})
      .finally(() => { _ytAutoFeedFetching = false; });
  }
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
