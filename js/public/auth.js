// ==================== STRICT AUTH, LOGOUT & EMAIL/PHONE OTP RESET ONLY ====================
function openLoginModal(mode) {
  loginTargetMode = mode; toggleForgotView(false);
  loginModalTitle.textContent = mode === 'student' ? 'เข้าสู่ระบบนักเรียน' : 'เข้าสู่ระบบเจ้าหน้าที่ (ต้องยืนยันรหัสผ่านทุกครั้ง)';
  staffRolePicker.style.display = mode === 'staff' ? 'block' : 'none';
  loginUser.value = mode === 'student' ? '' : { exec: 'boss_exec', admin: 'may_admin', tutor: 'kru_boss' }[selectedStaffRole];
  loginUser.placeholder = mode === 'student' ? 'กรอก Username ที่ลงทะเบียนไว้' : 'กรอก ID เจ้าหน้าที่';
  loginPass.value = '';
  loginPass.placeholder = 'กรอกรหัสผ่าน';
  loginModal.classList.add('open');
  refreshIcons();
}
function selectStaffRole(r) {
  selectedStaffRole = r;
  ['exec', 'admin', 'tutor'].forEach(k => document.getElementById('rolePick_' + k).className = 'btn btn-sm ' + (k === r ? 'btn-blue' : 'btn-outline'));
  loginUser.value = { exec: 'boss_exec', admin: 'may_admin', tutor: 'kru_boss' }[r];
  loginPass.value = '';
}
function toggleForgotView(s) {
  loginFormArea.style.display = s ? 'none' : 'block';
  forgotFormArea.style.display = s ? 'block' : 'none';
  if (s) {
    resetOtpSteps();
    forgotUsername.value = loginUser.value.trim() || 'tonkla_rc601';
    setOtpChannel('email');
  }
}
function setOtpChannel(ch) {
  otpChannel = ch;
  otpChanBtn_email.className = 'btn btn-sm ' + (ch === 'email' ? 'btn-blue' : 'btn-outline');
  otpChanBtn_phone.className = 'btn btn-sm ' + (ch === 'phone' ? 'btn-blue' : 'btn-outline');
  forgotContactLabel.textContent = ch === 'email' ? 'อีเมลที่ลงทะเบียนไว้ (สำหรับรับ Email OTP) *' : 'เบอร์โทรศัพท์ที่ลงทะเบียนไว้ (สำหรับรับ SMS OTP) *';
  const acc = registeredAccounts.find(a => a.user === forgotUsername.value.trim());
  forgotContact.placeholder = ch === 'email' ? (acc ? acc.email : 'tonkla@reanchill.ac.th') : (acc ? acc.phone : '081-111-2222');
  forgotContact.value = '';
}
function resetOtpSteps() {
  if (otpCountdownInt) { clearInterval(otpCountdownInt); otpCountdownInt = null; }
  otpStep1.style.display = 'block'; otpStep2.style.display = 'none'; otpStep3.style.display = 'none';
  activeOtpCode = ''; activeOtpUser = ''; forgotOtpInput.value = ''; forgotNewPass.value = ''; forgotNewPass2.value = '';
}
function sendResetOtp() {
  const u = forgotUsername.value.trim(), contact = forgotContact.value.trim();
  if (!u || !contact) return showToast('กรุณากรอก Username และอีเมลหรือเบอร์โทรที่ลงทะเบียนไว้');
  const acc = registeredAccounts.find(a => a.user === u);
  if (!acc) return showToast('ไม่พบบัญชีผู้ใช้งานนี้ในระบบ');
  const norm = s => String(s || '').replace(/[^a-zA-Z0-9@.]/g, '').toLowerCase();
  const matched = otpChannel === 'email' ? (norm(acc.email) === norm(contact)) : (norm(acc.phone) === norm(contact));
  if (!matched) {
    return showToast(otpChannel === 'email'
      ? `อีเมลไม่ตรงกับที่ลงทะเบียนไว้ (ตัวอย่างบัญชีนี้คือ ${acc.email})`
      : `เบอร์โทรศัพท์ไม่ตรงกับที่ลงทะเบียนไว้ (ตัวอย่างบัญชีนี้คือ ${acc.phone})`);
  }
  activeOtpUser = acc.user;
  activeOtpCode = String(Math.floor(100000 + Math.random() * 900000));
  otpStep1.style.display = 'none'; otpStep2.style.display = 'block'; otpStep3.style.display = 'none';
  const viaLabel = otpChannel === 'email' ? `อีเมล ${acc.email}` : `SMS เบอร์ ${acc.phone}`;
  otpSentBanner.innerHTML = `ส่งรหัส OTP 6 หลักไปยัง <strong>${escHtml(viaLabel)}</strong> แล้ว<div style="margin-top:4px; font-size:0.74rem; color:#047857;">(รหัส OTP สำหรับทดสอบในระบบจำลอง: <strong style="font-size:0.9rem; letter-spacing:0.12em;">${activeOtpCode}</strong>)</div>`;
  otpSecondsLeft = 300;
  if (otpCountdownInt) clearInterval(otpCountdownInt);
  otpCountdownInt = setInterval(() => {
    otpSecondsLeft = Math.max(0, otpSecondsLeft - 1);
    if (document.getElementById('otpCountdownText')) otpCountdownText.textContent = otpSecondsLeft > 0 ? `รหัสหมดอายุใน ${fmtSec(otpSecondsLeft)} นาที` : 'รหัส OTP หมดอายุแล้ว กรุณากดส่งใหม่';
    if (otpSecondsLeft <= 0) { clearInterval(otpCountdownInt); activeOtpCode = ''; }
  }, 1000);
  showToast(`ส่งรหัส OTP (${activeOtpCode}) ไปยัง ${viaLabel} แล้ว`);
  refreshIcons();
}
function verifyResetOtp() {
  if (!activeOtpCode || otpSecondsLeft <= 0) return showToast('รหัส OTP หมดอายุแล้ว กรุณากดส่งรหัสใหม่');
  if (forgotOtpInput.value.trim() !== activeOtpCode) return showToast('รหัส OTP 6 หลักไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
  if (otpCountdownInt) clearInterval(otpCountdownInt);
  otpStep2.style.display = 'none'; otpStep3.style.display = 'block';
  showToast('ยืนยันตัวตนผ่าน OTP สำเร็จ! กรุณาตั้งรหัสผ่านใหม่');
  refreshIcons();
}
function completeOtpPasswordReset() {
  const p1 = forgotNewPass.value.trim(), p2 = forgotNewPass2.value.trim();
  if (p1.length < 6) return showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
  if (p1 !== p2) return showToast('รหัสผ่านใหม่ทั้ง 2 ช่องไม่ตรงกัน');
  const acc = registeredAccounts.find(a => a.user === activeOtpUser);
  if (!acc) return;
  acc.pass = p1;
  logAudit('ระบบยืนยัน OTP', 'นักเรียน/ชดเชย', `รีเซ็ตรหัสผ่านบัญชี ${acc.user} ผ่าน ${otpChannel === 'email' ? 'Email OTP' : 'Phone OTP'}`, 'รหัสผ่านเดิม', 'เปลี่ยนรหัสผ่านใหม่สำเร็จ (ยืนยัน OTP แล้ว)');
  resetOtpSteps();
  toggleForgotView(false);
  loginUser.value = acc.user; loginPass.value = '';
  showToast('เปลี่ยนรหัสผ่านใหม่เรียบร้อยแล้ว (ยืนยันตัวตนผ่าน OTP สำเร็จ)');
}
function openOtpResetFromProfile() {
  openLoginModal('student');
  toggleForgotView(true);
  forgotUsername.value = currentAuthSession ? currentAuthSession.user : 'tonkla_rc601';
  setOtpChannel('email');
}

function submitLogin() {
  const u = loginUser.value.trim(), p = loginPass.value.trim();
  if (!u || !p) return showToast('กรุณากรอก Username และรหัสผ่านให้ครบถ้วน');
  const expectedRole = loginTargetMode === 'student' ? 'student' : selectedStaffRole;
  const matched = registeredAccounts.find(a => a.user === u && a.pass === p && a.role === expectedRole);
  if (!matched) return showToast('Username หรือรหัสผ่านไม่ถูกต้อง (รหัสผ่านตัวอย่างคือ 123456)');
  currentAuthSession = { user: matched.user, role: matched.role, name: matched.name, loginAt: nowStamp() };
  closeModal('loginModal');
  enterPortal(matched.role);
}
function enterPortal(role) {
  if (!currentAuthSession || currentAuthSession.role !== role) {
    showToast('กรุณาเข้าสู่ระบบด้วยรหัสผ่านก่อนเข้าใช้งาน');
    return openLoginModal(role === 'student' ? 'student' : 'staff');
  }
  publicSite.style.display = 'none';
  ['student', 'exec', 'admin', 'tutor'].forEach(r => document.getElementById('portal_' + r).classList.remove('active'));
  document.getElementById('portal_' + role).classList.add('active');
  closePortalDrawers(); window.scrollTo({ top: 0 });
  if (role === 'student') renderStudentPortal();
  if (role === 'exec') renderExecPortal();
  if (role === 'admin') { ensureAdminAudioCtx(); renderAdminPortal(); renderAdminNotifs(); syncAdminContinuousAlarm(); }
  if (role === 'tutor') renderTutorPortal();
  refreshIcons();
}
function logoutPortal() {
  const prevRole = currentAuthSession ? currentAuthSession.name : '';
  currentAuthSession = null;
  stopOmrCamera();
  if (document.getElementById('stuVideoStage')) stuVideoStage.classList.remove('theater-full');
  if (document.getElementById('adminNotifDrawer')) adminNotifDrawer.classList.remove('open');
  stopAdminContinuousAlarm();
  ['student', 'exec', 'admin', 'tutor'].forEach(r => document.getElementById('portal_' + r).classList.remove('active'));
  publicSite.style.display = 'block';
  closePortalDrawers();
  if (playInterval) { clearInterval(playInterval); playInterval = null; }
  if (typeof ReanchillYTPlayer !== 'undefined') ReanchillYTPlayer.destroy('stuRealVideoWrap');
  if (typeof stopExamCountdownTimer === 'function') stopExamCountdownTimer();
  loginPass.value = '';
  showToast(prevRole ? `ออกจากระบบ (${prevRole}) เรียบร้อยแล้ว — หากต้องการเข้าใหม่ต้องยืนยันรหัสผ่านอีกครั้ง` : 'ออกจากระบบเรียบร้อยแล้ว');
}

// ==================== PRINTABLE PDF TEMPLATES ====================
function previewCurrentRegOnsitePDF(photoData, examCodeVal) {
  const sigData = sigCanvas.toDataURL('image/png');
  const pickedCourse = courses.find(c => c.id === selectedRegCourseId);
  openOnsiteApplicationDoc({
    full: regStuFull.value.trim() || 'ด.ช./ด.ญ. ................................................',
    nick: regStuNick.value.trim() || '..................', grade: regStuGrade.value || 'ป.6',
    school: `${regSchool.value.trim() || '................................'} (${regProvince.value || 'นครปฐม'})`,
    parent: `${regParentName.value.trim() || '................................'} โทร ${regParentPhone.value.trim() || '................'}`,
    allergy: regAllergy.value.trim() || 'ไม่มี',
    examCode: examCodeVal || generateNextExamCode(),
    course: lockedCourseForReg ? lockedCourseForReg.name : (pickedCourse ? pickedCourse.name : 'คอร์สเรียนสด On-site'),
    photo: photoData || '', sigImg: sigData
  });
}
function generateOnsiteAppPDF(stuId) {
  const s = students.find(x => x.id === stuId) || students[0];
  if (!s) return showToast('ยังไม่มีข้อมูลนักเรียนคอร์สสดในระบบ');
  const rm = onsiteRooms.find(r => r.id === s.roomId);
  openOnsiteApplicationDoc({ full: s.full, nick: s.nick, grade: s.grade, school: s.school, parent: s.parent, allergy: s.allergy || 'ไม่มี', examCode: s.examCode || '-', course: rm ? rm.label : 'คอร์สเรียนสด On-site', photo: s.photo || '', sigImg: '' });
}
function openOnsiteApplicationDoc(d) {
  docPrintModalTitle.textContent = 'หนังสือสัญญาและใบสมัครเข้าร่วมกลุ่มติวสด On-site (ไม่เกิน 7 คน) พร้อมพิมพ์ PDF';
  docPrintBody.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2.5px solid #39345c; padding-bottom:12px; margin-bottom:12px;">
      <div>
        <div style="font-size:1.25rem; font-weight:800; color:#39345c;">เรียนชิว ติวเพลิน</div>
        <div style="font-size:0.78rem; color:#4b5563;">${contactInfo.address} • โทร ${contactInfo.phone} • LINE OA: https://lin.ee/ntKWxmm</div>
        <div style="font-size:0.75rem; font-weight:700; color:#d03113; margin-top:3px;">รูปแบบกลุ่มติวขนาดเล็ก รับจำนวนไม่เกิน 7 คนต่อรอบเท่านั้น</div>
      </div>
      <div style="display:flex; gap:12px; align-items:center;">
        <div style="text-align:right;"><div style="font-weight:800; color:#d77e00; font-size:0.95rem;">ใบสมัครและสัญญาเข้าร่วมกลุ่มติวสด</div><div style="font-size:0.74rem; color:#666666;">วันที่ทำสัญญา: ${fmtThaiYMD(nowStamp().slice(0, 10))}</div></div>
        ${d.photo ? `<img src="${d.photo}" style="width:68px; height:84px; object-fit:cover; border:1px solid #94a3b8; border-radius:6px;"/>` : `<div style="width:68px; height:84px; border:1px dashed #94a3b8; border-radius:6px; display:flex; align-items:center; justify-content:center; font-size:0.68rem; color:#64748b; text-align:center;">รูปถ่าย<br/>นักเรียน</div>`}
      </div>
    </div>
    <table class="doc-print-table">
      <tr><th style="width:23%;">ชื่อ-สกุล นักเรียน</th><td style="width:27%;">${escHtml(d.full)}</td><th style="width:21%;">ชื่อเล่น / ระดับชั้น</th><td>${escHtml(d.nick)} (${escHtml(d.grade)})</td></tr>
      <tr><th>โรงเรียน / จังหวัด</th><td>${escHtml(d.school)}</td><th>โรคประจำตัว / แพ้ยา-อาหาร</th><td><strong style="color:#b91c1c;">${escHtml(d.allergy)}</strong></td></tr>
      <tr><th>ผู้ปกครอง &amp; เบอร์ฉุกเฉิน</th><td>${escHtml(d.parent)}</td><th>กลุ่มเรียน / รหัสสอบ OMR</th><td><strong>${escHtml(d.course)}</strong> • รหัสสอบ: <strong style="color:#d03113;">${escHtml(d.examCode || "-")}</strong></td></tr>
    </table>
    <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:12px 14px; margin:12px 0; background:#fffaf4; font-size:0.76rem; line-height:1.62; color:#1f2937;">
      <div style="font-weight:800; color:#39345c; font-size:0.84rem; margin-bottom:6px;">ข้อตกลงและเงื่อนไขสัญญาเข้าร่วมกลุ่มติวสด (On-site) และนโยบาย PDPA</div>
      <ol style="padding-left:18px; margin:0;">
        <li style="margin-bottom:4px;"><strong>ลักษณะการเรียนการสอนและจำกัดจำนวนผู้เรียน:</strong> เรียนชิว ติวเพลิน จัดการติวเสริมความรู้ในรูปแบบ<strong>กลุ่มย่อยไม่เกิน 7 คนต่อรอบเท่านั้น</strong> เพื่อให้ดูแลนักเรียนได้ทั่วถึงและสอดคล้องตามเกณฑ์ที่กฎหมายกำหนด</li>
        <li style="margin-bottom:4px;"><strong>ขอบเขตความรับผิดชอบและมาตรการกรณีเหตุฉุกเฉิน:</strong> ผู้สอนและทีมงานมีหน้าที่รับผิดชอบเฉพาะด้านการเรียนการสอนและความเรียบร้อยภายในสถานที่เรียนเฉพาะช่วงเวลาเรียนตามตารางเท่านั้น การรับ–ส่งและการเดินทางไป–กลับอยู่นอกเหนือขอบเขตความรับผิดชอบและอยู่ในความดูแลของผู้ปกครอง <strong>ทั้งนี้ หากเกิดอุบัติเหตุ อาการเจ็บป่วย หรือเหตุฉุกเฉินขึ้นกับนักเรียนในระหว่างเวลาเรียน ผู้สอนและทีมงานจะดำเนินการปฐมพยาบาลเบื้องต้นและเร่งประสานงานนำส่งโรงพยาบาลที่ใกล้ที่สุดอย่างสุดความสามารถ พร้อมแจ้งให้ผู้ปกครองทราบทันทีตามสมควรแก่เหตุและบทบัญญัติแห่งกฎหมาย</strong> โดยค่ารักษาพยาบาลเป็นไปตามสิทธิ์ประกันหรือความรับผิดชอบของผู้ปกครอง</li>
        <li style="margin-bottom:4px;"><strong>เงื่อนไขค่าบริการ การขาด/ลา และสิทธิ์ชดเชย:</strong> กรณี<strong>นักเรียน</strong>ขาดหรือลาเรียนด้วยเหตุส่วนตัว จะคิดค่าบริการเต็มรอบเดือนโดยไม่มีการคืนเงิน แต่จะเปิดสิทธิ์ดูคลิปทบทวนชดเชยออนไลน์ฟรี 14 วัน • กรณี<strong>ผู้สอน</strong>จำเป็นต้องลาสอน จะดำเนินการคืนเงินตามสัดส่วนรายคาบ หรือหักเป็นส่วนลดค่าบริการในเดือนถัดไปให้ครบถ้วน</li>
        <li style="margin-bottom:4px;"><strong>ระเบียบวินัยและทรัพย์สิน:</strong> นักเรียนตกลงปฏิบัติตามกฎระเบียบ ไม่รบกวนสมาธิเพื่อนร่วมกลุ่ม และดูแลรักษาอุปกรณ์การเรียน หากนักเรียนก่อให้เกิดความเสียหายต่ออุปกรณ์หรือทรัพย์สินโดยเจตนาหรือประมาทเลินเล่ออย่างร้ายแรง ผู้ปกครองยินยอมรับผิดชอบชดใช้ตามมูลค่าจริง</li>
        <li><strong>การคุ้มครองข้อมูลส่วนบุคคล (PDPA) และสิทธิ์ภาพถ่าย:</strong> ผู้ปกครองยินยอมให้จัดเก็บข้อมูลข้างต้นเพื่อใช้ในการเรียน การติดต่อฉุกเฉิน และภาพบรรยากาศเพื่อประชาสัมพันธ์ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 โดยสามารถแจ้งงดใช้ภาพการตลาด หรือแจ้งขอลบข้อมูลส่วนบุคคลได้ภายหลังสิ้นสุดการเรียนที่โทร <strong>${contactInfo.phone}</strong> หรือ <strong>LINE OA (https://lin.ee/ntKWxmm)</strong></li>
      </ol>
    </div>
    <div style="font-size:0.75rem; color:#374151; margin-bottom:10px;">ข้าพเจ้าได้อ่านและเข้าใจข้อความในสัญญาและข้อตกลงข้างต้นโดยละเอียดครบถ้วนทุกข้อแล้ว และเห็นว่าถูกต้องตรงตามความประสงค์ จึงลงลายมือชื่อไว้เป็นหลักฐาน</div>
    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-top:14px; text-align:center; font-size:0.75rem;">
      <div>${d.sigImg ? `<img src="${d.sigImg}" style="height:48px; max-width:170px; object-fit:contain; display:block; margin:0 auto 4px;"/>` : '<div style="height:40px;"></div>'}<div>ลงชื่อ ....................................... ผู้ปกครอง</div><div style="margin-top:4px;">( ................................................. )</div><div style="margin-top:3px;">วันที่ ....... / ....... / ...........</div></div>
      <div><div style="height:40px;"></div><div>ลงชื่อ ....................................... นักเรียน</div><div style="margin-top:4px;">( ${escHtml(d.full)} )</div><div style="margin-top:3px;">วันที่ ....... / ....... / ...........</div></div>
      <div><div style="height:40px;"></div><div>ลงชื่อ ....................................... ผู้รับสมัคร</div><div style="margin-top:4px;">( ตัวแทน เรียนชิว ติวเพลิน )</div><div style="margin-top:3px;">วันที่ ${fmtThaiYMD(nowStamp().slice(0, 10))}</div></div>
    </div>`;
  docPrintModal.classList.add('open'); refreshIcons();
}

function openReceiptForSlip(slipIdx) {
  const sl = pendingSlips[slipIdx]; if (!sl) return;
  const dt = sl.slipDate || nowStamp().slice(0, 10);
  const rec = { no: `RC-2026-${++receiptCounter}`, date: dt, payer: `${sl.stuFull || sl.stuNick} (${sl.parentInfo || '-'})`, item: sl.item, bizCat: sl.bizCat || 'online', amount: sl.amount, discount: 0, net: sl.amount, method: 'PromptPay / โอนเงิน', note: `อ้างอิงสลิป ${sl.id} เวลาโอน ${sl.slipTime} น.` };
  receiptHistory.unshift(rec);
  logAudit('แอดมินเมย์', 'ใบเสร็จ', `ออกใบเสร็จ ${rec.no} (จากสลิป ${sl.id})`, '-', `${rec.payer} • ${fmtBaht(rec.net)}`);
  openReceiptDoc(rec); renderAdminPortal();
}
function generateReceiptPDF() {
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const s = students.find(x => x.id === recStuSelect.value), payer = s ? `${s.full} (${s.nick} • ${s.grade})` : 'ผู้ชำระเงินทั่วไป';
  const amount = Number(recAmount.value || 0), discount = Number(recDiscount.value || 0), net = Math.max(0, amount - discount), dt = recDate.value || nowStamp().slice(0, 10);
  let catVal = recCat.value || 'online';
  if (!onsiteOk && catVal === 'onsite') catVal = 'online';
  const rec = { no: `RC-2026-${++receiptCounter}`, date: dt, payer, item: recItem.value || 'ค่าคอร์สเรียนออนไลน์', bizCat: catVal, amount, discount, net, method: recMethod.value, note: recNote.value };
  receiptHistory.unshift(rec);
  logAudit('แอดมินเมย์', 'ใบเสร็จ', `ออกใบเสร็จรับเงิน ${rec.no}`, '-', `${payer} • ${rec.item} • สุทธิ ${fmtBaht(net)}`);
  openReceiptDoc(rec); renderAdminPortal();
}
function openReceiptFromHistory(recNo) { const rec = receiptHistory.find(r => r.no === recNo); if (rec) openReceiptDoc(rec); }
function openReceiptDoc(r) {
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  const net = Math.max(0, Number(r.amount) - Number(r.discount || 0)), catLabel = bizCatMeta[r.bizCat]?.label || 'ค่าบริการทางการศึกษา';
  const discLabel = (onsiteOk && r.bizCat === 'onsite') ? 'หักส่วนลดกรณีติวเตอร์ขาด/ลาสอน' : 'หักส่วนลดพิเศษ';
  docPrintModalTitle.textContent = `ใบเสร็จรับเงินเลขที่ ${r.no} (พร้อมพิมพ์ PDF)`;
  docPrintBody.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #39345c; padding-bottom:12px; margin-bottom:14px;">
      <div><div style="font-size:1.25rem; font-weight:700; color:#39345c;">เรียนชิว ติวเพลิน</div><div style="font-size:0.78rem; color:#666666;">${contactInfo.address}</div><div style="font-size:0.78rem; color:#666666;">โทร: ${contactInfo.phone} • ติดต่อผ่าน LINE OA</div></div>
      <div style="text-align:right;"><div style="font-size:1.1rem; font-weight:700; color:#39345c;">ใบเสร็จรับเงิน / RECEIPT</div><div style="font-size:0.8rem;">เลขที่: <strong>${escHtml(r.no)}</strong></div><div style="font-size:0.8rem;">วันที่: ${fmtThaiYMD(r.date)}</div></div>
    </div>
    <div style="margin-bottom:10px; font-size:0.84rem;"><div><strong>ได้รับเงินจาก:</strong> ${escHtml(r.payer)}</div><div><strong>หมวดหมู่บริการ:</strong> ${escHtml(catLabel)} • <strong>ช่องทางชำระเงิน:</strong> ${escHtml(r.method)}</div></div>
    <table class="doc-print-table">
      <thead><tr><th style="width:10%; text-align:center;">ลำดับ</th><th>รายการ</th><th style="width:22%; text-align:right;">จำนวนเงิน (บาท)</th></tr></thead>
      <tbody>
        <tr><td style="text-align:center;">1</td><td>${escHtml(r.item)}</td><td style="text-align:right;">${Number(r.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td></tr>
        ${r.discount > 0 ? `<tr><td style="text-align:center;">2</td><td style="color:#d03113;">${discLabel}</td><td style="text-align:right; color:#d03113;">-${Number(r.discount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td></tr>` : ''}
        <tr style="background:#f2f1f8; font-weight:700;"><td colspan="2" style="text-align:right;">ยอดชำระสุทธิทั้งสิ้น</td><td style="text-align:right; font-size:1rem; color:#39345c;">${net.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</td></tr>
      </tbody>
    </table>
    ${r.note ? `<div style="font-size:0.79rem; color:#666666; margin-bottom:14px;"><strong>หมายเหตุ:</strong> ${escHtml(r.note)}</div>` : ''}
    <div style="font-size:0.74rem; color:#666666; border-top:1px dashed #cbd5e1; padding-top:8px; margin-top:10px;">* หากพบปัญหาในการเรียนหรือสอบถามข้อมูลใบเสร็จ กรุณาติดต่อ LINE OA หรือโทร ${contactInfo.phone}</div>
    <div style="display:flex; justify-content:flex-end; margin-top:24px; text-align:center; font-size:0.8rem;"><div><div style="height:36px;"></div><div>ลงชื่อ ............................................................ ผู้รับเงิน</div><div style="margin-top:4px;">( เจ้าหน้าที่เรียนชิว ติวเพลิน )</div></div></div>`;
  docPrintModal.classList.add('open'); refreshIcons();
}
