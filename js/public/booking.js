// ==================== DEDICATED BOOK ORDER MODAL (WITH STOCK CHECK & REAL-TIME ADMIN ALERT) ====================
function openBookOrderModal(bookId) {
  activeOrderBook = shopBooks.find(b => b.id === bookId) || shopBooks[0];
  if (Number(activeOrderBook.stock ?? 0) <= 0) return showToast('ขออภัย หนังสือเล่มนี้หมดแล้ว (อยู่ระหว่างจัดพิมพ์รอบใหม่)');
  boBookTitle.textContent = activeOrderBook.name;
  boUnitPriceText.textContent = `${fmtBaht(activeOrderBook.price)} / เล่ม (คงเหลือ ${activeOrderBook.stock} เล่ม)`;
  boQty.value = 1; boQty.max = activeOrderBook.stock; boConsent.checked = false;
  updateBookOrderTotal();
  bookOrderModal.classList.add('open');
  refreshIcons();
}
function updateBookOrderTotal() {
  if (!activeOrderBook) return;
  const maxSt = Math.max(1, Number(activeOrderBook.stock ?? 1));
  const qty = Math.min(maxSt, Math.max(1, Number(boQty.value || 1)));
  boTotalPriceText.textContent = fmtBaht(activeOrderBook.price * qty);
}
function submitBookOrder() {
  if (!activeOrderBook) return;
  const stockNow = Number(activeOrderBook.stock ?? 0);
  if (stockNow <= 0) return showToast('ขออภัย หนังสือเล่มนี้หมดแล้ว');
  if (!boBuyerName.value.trim() || !boBuyerPhone.value.trim() || !boAddress.value.trim()) return showToast('กรุณากรอกชื่อผู้รับ เบอร์โทร และที่อยู่จัดส่งให้ครบถ้วน');
  if (!boConsent.checked) return showToast('กรุณากดยินยอมการใช้ข้อมูลจัดส่งตามนโยบาย PDPA');
  if (!boSlipDate.value || !boSlipTime.value) return showToast('กรุณาระบุวันและเวลาโอนตามสลิป');
  const qty = Math.max(1, Number(boQty.value || 1));
  if (qty > stockNow) return showToast(`จำนวนที่สั่งเกินสต็อกคงเหลือ (คงเหลือ ${stockNow} เล่ม)`);
  const total = activeOrderBook.price * qty;
  const buyer = boBuyerName.value.trim(), phone = boBuyerPhone.value.trim(), addr = boAddress.value.trim();

  const finalizeOrder = (slipImg) => {
    activeOrderBook.stock = Math.max(0, activeOrderBook.stock - qty);
    const code = 'RCBK-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    const ordId = 'ORD-' + Date.now().toString().slice(-5);
    bookOrders.unshift({ id: ordId, date: boSlipDate.value, buyer, phone, bookId: activeOrderBook.id, bookName: `${activeOrderBook.name} (×${qty})`, address: addr, amount: total, status: 'pending', tracking: '', bookCode: code, examSetId: activeOrderBook.examSetId || 'EX_P6_MATH', codeRedeemed: false });
    if (typeof SupabaseAPI !== 'undefined' && SupabaseAPI.isReady()) {
      SupabaseAPI.syncBookOrder({ id: ordId, bookId: activeOrderBook.id, bookName: activeOrderBook.name, qty, total, buyer, phone, address: addr, code });
    }
    pendingSlips.unshift({ id: 'SL' + Date.now(), stuNick: buyer, stuFull: buyer, username: '-', parentInfo: `โทร ${phone} • ${addr.slice(0, 40)}`, item: `สั่งซื้อหนังสือ: ${activeOrderBook.name} (×${qty})`, bizCat: 'book', slipDate: boSlipDate.value, slipTime: boSlipTime.value, amount: total, status: 'pending', rejectReason: '', pdpaAccepted: true, reviewedBy: '-', reviewedAt: '-', slipImg: slipImg || makeCover('สลิปสั่งซื้อหนังสือ', `${buyer} • ${fmtBaht(total)}`, '#059669', '#39345c') });
    logAudit('ระบบสั่งซื้อหนังสือ', 'หนังสือ/ออเดอร์', `รับออเดอร์หนังสือ ${ordId}`, `สต็อกเดิม ${stockNow} เล่ม`, `${buyer} ×${qty} • คงเหลือ ${activeOrderBook.stock} เล่ม`);
    pushAdminNotification('book', `ออเดอร์หนังสือใหม่ ${ordId}: ${buyer}`, `${activeOrderBook.name} ×${qty} (${fmtBaht(total)}) • สต็อกเหลือ ${activeOrderBook.stock} เล่ม`, 'books');
    renderShop('publicShopGrid'); renderShop('stuShopGrid');
    closeModal('bookOrderModal');
    boBuyerName.value = ''; boBuyerPhone.value = ''; boAddress.value = ''; boSlipFile.value = '';
    showToast(`สั่งซื้อหนังสือสำเร็จ! รหัสออเดอร์ ${ordId} (ส่งแจ้งเตือนถึงแอดมินทันทีแล้ว)`);
  };
  if (boSlipFile.files && boSlipFile.files[0]) { const r = new FileReader(); r.onload = e => finalizeOrder(e.target.result); r.readAsDataURL(boSlipFile.files[0]); } else finalizeOrder('');
}


// ==================== COURSE REGISTRATION (ป.6–ม.6 / สายสอบราชการ / สายสอบวิศวะ / On-site) ====================
function setRegTrack(track) {
  lockedCourseForReg = null;
  selectedRegCourseId = '';
  regPickerFilter = 'all';
  regMode.value = track;
  renderRegCourseCards();
  toggleRegModeFields();
}

function setRegAccountMode(mode) {
  regAccountMode = mode;
  verifiedExistingAcc = null;
  if (document.getElementById('regAcctModeBtn_new')) {
    regAcctModeBtn_new.className = 'btn btn-sm ' + (mode === 'new' ? 'btn-blue' : 'btn-outline');
    regAcctModeBtn_existing.className = 'btn btn-sm ' + (mode === 'existing' ? 'btn-green' : 'btn-outline');
  }
  if (document.getElementById('regNewAccountBlock')) regNewAccountBlock.style.display = mode === 'new' ? 'block' : 'none';
  if (document.getElementById('regExistingAccountBlock')) regExistingAccountBlock.style.display = mode === 'existing' ? 'block' : 'none';
  if (document.getElementById('regExistVerifiedBox')) regExistVerifiedBox.style.display = 'none';
  if (document.getElementById('regSubmitBtn')) {
    regSubmitBtn.innerHTML = mode === 'existing'
      ? '<i data-lucide="check-circle"></i> ยืนยันสั่งซื้อคอร์สเข้าบัญชีเดิม &amp; ส่งสลิปโอนเงิน'
      : '<i data-lucide="check-circle"></i> ยืนยันการสมัคร สร้างบัญชี และส่งสลิปโอนเงิน';
  }
  refreshIcons();
}

function verifyExistingRegAccount() {
  const u = (regExistUser.value || '').trim(), p = (regExistPass.value || '').trim();
  if (!u || !p) return showToast('กรุณากรอก ID ผู้ใช้งานและรหัสผ่านเดิม');
  const acc = registeredAccounts.find(a => a.user === u && a.pass === p && a.role === 'student');
  if (!acc) {
    verifiedExistingAcc = null;
    regExistVerifiedBox.style.display = 'none';
    return showToast('ไม่พบบัญชีนักเรียนหรือรหัสผ่านไม่ถูกต้อง (ตัวอย่าง: tonkla_rc601 / 123456)');
  }
  verifiedExistingAcc = acc;
  const stuRec = students.find(s => s.nick === acc.name) || currentStudentProfile;
  const pic = (stuRec && stuRec.photo) || makeStudentAvatar(acc.name, '#dbeafe', '#bfdbfe', '#39345c', false);
  regExistVerifiedBox.style.display = 'block';
  regExistVerifiedBox.innerHTML = `<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
    <img src="${pic}" style="width:46px; height:46px; border-radius:50%; object-fit:cover; border:2px solid #10b981;"/>
    <div style="flex:1; min-width:180px;">
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;"><strong style="color:#065f46;">ยืนยันบัญชีเดิมสำเร็จ: ${escHtml(acc.name)}</strong><span class="badge b-green">ID: ${escHtml(acc.user)}</span></div>
      <div style="font-size:0.75rem; color:var(--gray-mid);">อีเมล: ${escHtml(acc.email || '-')} • โทร: ${escHtml(acc.phone || '-')} — ไม่ต้องกรอกข้อมูลส่วนตัวซ้ำ กดแนบสลิปสั่งซื้อได้เลย!</div>
    </div>
  </div>`;
  showToast(`ยืนยันบัญชีเดิม "${acc.name}" (${acc.user}) สำเร็จ!`);
  refreshIcons();
  return acc;
}

function openRegisterModal(preCat, preName, prePrice) {
  const catLabels = { online: 'สายนักเรียน Online (ป.6–ม.6)', ocsc: 'สายสอบราชการ', special: 'สายสอบวิศวะ (คอร์สพิเศษ)', onsite: 'เรียนสด On-site (ป.6–ม.6)' };
  regSingleConsent.checked = false;
  regUsername.value = ''; regPassword.value = ''; regPasswordConfirm.value = '';
  if (document.getElementById('regEmail')) regEmail.value = '';
  if (document.getElementById('regPhone')) regPhone.value = '';
  if (document.getElementById('regExistUser')) { regExistUser.value = ''; regExistPass.value = ''; }
  if (currentAuthSession && currentAuthSession.role === 'student') {
    setRegAccountMode('existing');
    const curAcc = registeredAccounts.find(a => a.user === currentAuthSession.user);
    if (curAcc) { regExistUser.value = curAcc.user; regExistPass.value = curAcc.pass; verifyExistingRegAccount(); }
  } else {
    setRegAccountMode('new');
  }
  if (preName) {
    lockedCourseForReg = { cat: preCat || 'online', name: preName, price: prePrice || '' };
    regMode.value = lockedCourseForReg.cat;
    scBannerTitle.textContent = preName;
    scBannerMeta.textContent = `${catLabels[lockedCourseForReg.cat] || ''}${prePrice ? ' • อัตราค่าบริการ ' + prePrice : ''}`;
    selectedCourseBanner.style.display = 'flex';
    manualCoursePickerBlock.style.display = 'none';
    regTrackRow.style.display = 'none';
  } else {
    lockedCourseForReg = null;
    selectedRegCourseId = '';
    regPickerFilter = 'all';
    regMode.value = preCat || 'online';
    selectedCourseBanner.style.display = 'none';
    manualCoursePickerBlock.style.display = 'block';
    regTrackRow.style.display = 'grid';
    renderRegCourseCards();
  }
  toggleRegModeFields();
  registerModal.classList.add('open');
  refreshIcons();
}

function renderRegCourseCards() {
  const track = regMode.value || 'online';
  const pool = courses.filter(c => c.cat === track);
  if (track === 'online') {
    const tags = ['all', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'];
    regGradeFilterPills.innerHTML = tags.map(tg => `<button type="button" class="btn btn-sm ${regPickerFilter === tg ? 'btn-orange' : 'btn-outline'}" onclick="regPickerFilter='${tg}'; renderRegCourseCards();">${tg === 'all' ? 'ทุกชั้น (' + pool.length + ')' : tg}</button>`).join('');
  } else {
    regGradeFilterPills.innerHTML = `<span class="badge b-blue">มีให้เลือก ${pool.length} คอร์สในสายนี้</span>`;
  }
  const shown = (track === 'online' && regPickerFilter !== 'all') ? pool.filter(c => c.gradeTag === regPickerFilter) : pool;
  if (!shown.some(c => c.id === selectedRegCourseId) && shown.length) selectedRegCourseId = shown[0].id;
  regCourseCardsGrid.innerHTML = shown.map(c => {
    const sel = c.id === selectedRegCourseId;
    return `<button type="button" class="reg-course-card ${sel ? 'selected' : ''}" onclick="selectRegCourseCard('${c.id}')">
      <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:6px;">
        <span class="badge ${c.cat === 'online' ? 'b-blue' : (c.cat === 'ocsc' ? 'b-red' : (c.cat === 'onsite' ? 'b-orange' : 'b-yellow'))}">${escHtml(c.gradeTag || c.cat)}</span>
        <strong style="color:var(--orange); font-size:0.84rem;">${escHtml(c.price)}</strong>
      </div>
      <div style="font-weight:700; font-size:0.86rem; color:var(--blue-deep); margin-top:2px;">${escHtml(c.name)}</div>
      <div style="font-size:0.74rem; color:var(--gray-muted);">${escHtml(c.schedule)}</div>
    </button>`;
  }).join('');
}

function selectRegCourseCard(cid) {
  selectedRegCourseId = cid;
  const c = courses.find(x => x.id === cid);
  if (c) regMode.value = c.cat;
  renderRegCourseCards();
  toggleRegModeFields();
}

function toggleRegModeFields() {
  const m = regMode.value;
  const isOnsite = (m === 'onsite');
  const isAdult = (m === 'ocsc');
  ['online', 'ocsc', 'special', 'onsite'].forEach(k => {
    const b = document.getElementById('regTrackBtn_' + k);
    if (b) b.className = 'btn btn-sm ' + (k === m ? (k === 'ocsc' ? 'btn-red' : k === 'onsite' ? 'btn-orange' : k === 'special' ? 'btn-yellow' : 'btn-blue') : 'btn-outline');
  });
  studentParentFields.style.display = isAdult ? 'none' : 'block';
  regStuGrade.style.display = isAdult ? 'none' : 'block';
  regLearnerNameLabel.textContent = isAdult ? 'ชื่อ-นามสกุล ผู้สมัคร (สายสอบราชการ)' : 'ชื่อ-นามสกุล นักเรียน';
  regNickGradeLabel.textContent = isAdult ? 'ชื่อเล่น / สายงานที่เตรียมสอบ' : 'ชื่อเล่น & ระดับชั้น';
  onsiteOnlyBlock.style.display = isOnsite ? 'block' : 'none';
  onlineOnlyBlock.style.display = !isOnsite ? 'block' : 'none';
  regSingleConsentLabel.textContent = isOnsite
    ? 'ข้าพเจ้ายอมรับเงื่อนไขเรียนสด On-site และนโยบาย PDPA (ขอลบข้อมูลได้หลังคอร์สหมดอายุและไม่ได้เรียนต่อ หรือแจ้งงดเผยแพร่ภาพการตลาดที่โทร 061-620-0690 / LINE OA) *'
    : 'ข้าพเจ้ายอมรับเงื่อนไขการเรียนออนไลน์ (ห้ามแคปจอเกิน 3 ครั้ง/ห้ามอัดจอ) และนโยบาย PDPA (ขอลบข้อมูลได้หลังคอร์สหมดอายุและไม่ได้เรียนต่อ ติดต่อ 061-620-0690 / LINE OA) *';
}

function submitRegistration() {
  const m = regMode.value, isOnsite = (m === 'onsite');
  const isExisting = (regAccountMode === 'existing');
  let uname = '', pwd = '', email = '', phone = '', nick = '', full = '';

  if (isExisting) {
    const acc = verifiedExistingAcc || verifyExistingRegAccount();
    if (!acc) return;
    uname = acc.user; pwd = acc.pass; email = acc.email || ''; phone = acc.phone || '';
    const stuRec = students.find(s => s.nick === acc.name) || currentStudentProfile;
    nick = acc.name; full = (stuRec && stuRec.full) || acc.name;
  } else {
    uname = regUsername.value.trim(); pwd = regPassword.value.trim();
    const pwd2 = regPasswordConfirm.value.trim();
    email = (regEmail.value || '').trim(); phone = (regPhone.value || '').trim();
    if (!uname || pwd.length < 6) return showToast('กรุณาสร้าง Username และรหัสผ่าน (อย่างน้อย 6 ตัวอักษร) สำหรับเข้าสู่ระบบ');
    if (pwd !== pwd2) return showToast('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
    if (registeredAccounts.some(a => a.user === uname)) return showToast('Username นี้มีผู้ใช้งานแล้ว หากเป็นบัญชีเดิมกรุณากดแท็บ "มีบัญชีอยู่แล้ว" ด้านบน');
    if (!email && !phone) return showToast('กรุณากรอกอีเมลหรือเบอร์โทรศัพท์สำหรับใช้ยืนยัน OTP รีเซ็ตรหัสผ่าน');
    nick = regStuNick.value.trim() || uname;
    full = regStuFull.value.trim() || nick;
  }

  if (!regSingleConsent.checked) return showToast('กรุณากดปุ่มยินยอมเงื่อนไขและนโยบาย PDPA ก่อนสมัครเรียน');
  if (!regSlipDate.value || !regSlipTime.value) return showToast('กรุณาระบุวันและเวลาโอนตามสลิปชำระเงิน');

  const pickedCourse = courses.find(c => c.id === selectedRegCourseId) || courses.find(c => lockedCourseForReg && c.name === lockedCourseForReg.name);
  const item = lockedCourseForReg ? lockedCourseForReg.name : (pickedCourse ? pickedCourse.name : 'สมัครเรียนใหม่');
  const priceRaw = lockedCourseForReg ? lockedCourseForReg.price : (pickedCourse ? pickedCourse.price : '1590');
  const parsedAmt = Number(String(priceRaw).replace(/[^0-9]/g, '')) || 1590;
  const bizCat = isOnsite ? 'onsite' : 'online';

  const finalize = (slipImg, stuPhoto) => {
    if (!isExisting) {
      registeredAccounts.push({ user: uname, pass: pwd, role: 'student', name: nick, email: email || `${uname}@reanchill.ac.th`, phone: phone || regParentPhone.value.trim() || '080-000-0000' });
    } else {
      // Attach newly ordered course directly to existing student's course list!
      stuActiveCourses.unshift({
        id: 'SC' + Date.now().toString().slice(-4),
        courseId: pickedCourse ? pickedCourse.id : 'C_P6',
        cat: isOnsite ? 'คอร์ส On-site (เรียนสด)' : (m === 'ocsc' ? 'สายสอบราชการ' : m === 'special' ? 'สายสอบวิศวะ' : 'คอร์ส Online'),
        title: item, badge: isOnsite ? 'On-site' : 'คอร์สใหม่ (บัญชีเดิม)', progress: 0, daysLeft: 365, totalDays: 365, expiryDate: fmtThaiYMD(addDaysIso(nowStamp().slice(0, 10), 365))
      });
      if (portal_student.classList.contains('active')) renderStudentPortal();
    }
    const autoExamCode = isOnsite ? generateNextExamCode() : '';
    if (isOnsite) {
      students.unshift({
        id: 'S' + Date.now().toString().slice(-4), examCode: autoExamCode, nick, full,
        grade: regStuGrade.value || 'ป.6', school: `${regSchool.value.trim() || '-'} (${regProvince.value || 'นครปฐม'})`,
        parent: `${regParentName.value || '-'} ${regParentPhone.value || phone}`, allergy: regAllergy.value.trim() || 'ไม่มี',
        mode: 'onsite', roomId: 'RM1', status: 'active', payChannel: 'bank_transfer',
        statusNote: 'สมัครใหม่ (เจนรหัสสอบ OMR อัตโนมัติ)', stars: 5, pdpa: true,
        photo: stuPhoto || makeStudentAvatar(nick, '#dbeafe', '#bfdbfe', '#39345c', false)
      });
    }
    const sl = {
      id: 'SL' + Date.now(), stuNick: nick, stuFull: full, username: uname,
      parentInfo: m === 'ocsc' ? `โทร ${phone || nick}` : `${regParentName.value || '-'} ${regParentPhone.value || phone}`,
      item: isOnsite ? `${item} [รหัสสอบ OMR: ${autoExamCode}]` : item, bizCat, slipDate: regSlipDate.value, slipTime: regSlipTime.value, amount: parsedAmt,
      status: 'pending', rejectReason: '', pdpaAccepted: true, reviewedBy: '-', reviewedAt: '-', stuPhoto: stuPhoto || '',
      slipImg: slipImg || makeCover('สลิปโอน PromptPay', `${nick} • ${fmtBaht(parsedAmt)}`, bizCatMeta[bizCat].color, '#39345c')
    };
    pendingSlips.unshift(sl);
    if (stuPhoto) { currentStudentProfile.photo = stuPhoto; }
    logAudit('ระบบสมัครเรียน', 'สลิป/การเงิน', `สมัครเรียนใหม่ ${sl.id} (User: ${uname})`, '-', `${item} (${fmtBaht(parsedAmt)})${autoExamCode ? ' • เจนรหัสสอบ OMR: ' + autoExamCode : ''}`);
    pushAdminNotification('course', `สมัครคอร์สใหม่: ${nick}`, `${item} (${fmtBaht(parsedAmt)})${autoExamCode ? ' • รหัสสอบ OMR: ' + autoExamCode : ''}`, 'dash');
    closeModal('registerModal');
    showToast(isExisting ? `สั่งซื้อคอร์ส "${item}" เข้าบัญชีเดิม (${uname}) สำเร็จ! ส่งแจ้งเตือนดังถึงแอดมินแล้ว` : (isOnsite ? `สมัคร "${item}" สำเร็จ! ระบบเจนรหัสสอบ OMR 4 หลัก: ${autoExamCode} ให้อัตโนมัติแล้ว` : `สมัคร "${item}" และสร้างบัญชี "${uname}" เรียบร้อย! ส่งแจ้งเตือนถึงแอดมินทันทีแล้ว`));
    if (typeof openPostRegLineLinkModal === 'function') openPostRegLineLinkModal(nick, item);
    if (isOnsite) previewCurrentRegOnsitePDF(stuPhoto, autoExamCode);
  };

  const readOpt = (el) => new Promise(res => { if (el && el.files && el.files[0]) { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(el.files[0]); } else res(''); });
  Promise.all([readOpt(regSlipFile), readOpt(regStuPhotoFile)]).then(([sImg, pImg]) => finalize(sImg, pImg));
}

let sigCanvas = null, sigCtx = null, drawing = false;
function initSignaturePad() {
  sigCanvas = document.getElementById('sigCanvas');
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext('2d');
  sigCtx.lineWidth = 2.4;
  sigCtx.strokeStyle = '#39345c';
  sigCanvas.addEventListener('mousedown', e => {
    drawing = true;
    const r = sigCanvas.getBoundingClientRect();
    sigCtx.beginPath();
    sigCtx.moveTo((e.clientX - r.left) * sigCanvas.width / r.width, (e.clientY - r.top) * sigCanvas.height / r.height);
  });
  sigCanvas.addEventListener('mousemove', e => {
    if (!drawing) return;
    const r = sigCanvas.getBoundingClientRect();
    sigCtx.lineTo((e.clientX - r.left) * sigCanvas.width / r.width, (e.clientY - r.top) * sigCanvas.height / r.height);
    sigCtx.stroke();
  });
  window.addEventListener('mouseup', () => { drawing = false; });
}
function clearSigPad() { if (sigCtx && sigCanvas) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height); }
