// ==================== REAL-TIME ADMIN ORDER ALARM & NOTIFICATIONS ====================
function ensureAdminAudioCtx() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!adminAlarmAudioCtx) adminAlarmAudioCtx = new AudioCtx();
    if (adminAlarmAudioCtx.state === 'suspended') adminAlarmAudioCtx.resume().catch(() => {});
    return adminAlarmAudioCtx;
  } catch (e) { return null; }
}

// LOUD, clear GrabFood-style multi-tone order alarm burst (audible across the room!)
function playNotifChime() {
  if (adminAlarmMuted) return;
  try {
    const ctx = ensureAdminAudioCtx(); if (!ctx) return;
    const now = ctx.currentTime;
    const seq = [
      { f: 1046.5, t: 0.00, d: 0.14 }, { f: 1318.5, t: 0.13, d: 0.14 }, { f: 1568.0, t: 0.26, d: 0.20 },
      { f: 1046.5, t: 0.56, d: 0.14 }, { f: 1318.5, t: 0.69, d: 0.14 }, { f: 2093.0, t: 0.82, d: 0.34 }
    ];
    seq.forEach(n => {
      const osc1 = ctx.createOscillator(), osc2 = ctx.createOscillator(), gain = ctx.createGain();
      osc1.type = 'triangle'; osc2.type = 'sine';
      osc1.frequency.setValueAtTime(n.f, now + n.t);
      osc2.frequency.setValueAtTime(n.f * 0.5, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.48, now + n.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now + n.t); osc2.start(now + n.t);
      osc1.stop(now + n.t + n.d + 0.02); osc2.stop(now + n.t + n.d + 0.02);
    });
  } catch (e) {}
}

function stopAdminContinuousAlarm() {
  if (adminAlarmLoopId) { clearInterval(adminAlarmLoopId); adminAlarmLoopId = null; }
  if (adminTitleFlashId) { clearInterval(adminTitleFlashId); adminTitleFlashId = null; }
  document.title = (typeof isOnsitePublicActive === 'function' && !isOnsitePublicActive())
    ? BASE_DOC_TITLE.replace(/\s*ติวสด\s*/g, ' ').replace(/\s+/g, ' ').trim()
    : BASE_DOC_TITLE;
  if (document.getElementById('adminLiveAlertFloat')) adminLiveAlertFloat.classList.remove('show');
  if (document.getElementById('adminPersistentAlarmBar')) adminPersistentAlarmBar.classList.remove('active');
}

function syncAdminContinuousAlarm() {
  const unaccepted = adminNotifications.filter(n => !n.accepted);
  const isAdminOpen = document.getElementById('portal_admin') && portal_admin.classList.contains('active');
  if (!isAdminOpen || !unaccepted.length) {
    stopAdminContinuousAlarm();
    return;
  }
  const latest = unaccepted[0];
  if (document.getElementById('adminPersistentAlarmBar')) {
    adminPersistentAlarmBar.classList.add('active');
    admAlarmBarCountText.textContent = `มีออเดอร์ใหม่รอกดรับ ${unaccepted.length} รายการ!`;
    admAlarmBarSubText.textContent = adminAlarmMuted ? 'ปิดเสียงชั่วคราว (ยังค้างแถบแจ้งเตือนจนกว่าจะกดรับออเดอร์)' : 'กำลังส่งเสียงแจ้งเตือนดังต่อเนื่องทุก 3.5 วินาที จนกว่าแอดมินจะกดรับออเดอร์';
  }
  liveAlertKindBadge.className = 'badge b-red';
  liveAlertKindBadge.textContent = `🔊 ${latest.badge} (รอกดรับ ${unaccepted.length})`;
  liveAlertRingStatus.textContent = adminAlarmMuted ? 'ปิดเสียงชั่วคราว' : 'ดังต่อเนื่องทุก 3.5 วิ';
  liveAlertTitle.textContent = latest.title;
  liveAlertDetail.textContent = latest.detail;
  liveAlertActionBtn.onclick = () => acceptAdminOrder(latest.id, true);
  adminLiveAlertFloat.classList.add('show');
  refreshIcons();

  if (!adminAlarmLoopId) {
    playNotifChime();
    adminAlarmLoopId = setInterval(() => {
      if (!portal_admin.classList.contains('active') || !adminNotifications.some(n => !n.accepted)) {
        stopAdminContinuousAlarm(); return;
      }
      playNotifChime();
    }, 3500);
  }
  if (!adminTitleFlashId) {
    let flip = false;
    adminTitleFlashId = setInterval(() => {
      const cnt = adminNotifications.filter(n => !n.accepted).length;
      if (!cnt || !portal_admin.classList.contains('active')) { stopAdminContinuousAlarm(); return; }
      flip = !flip;
      document.title = flip ? `🔴 (${cnt}) ออเดอร์ใหม่! กดรับเดี๋ยวนี้!` : `🔔 (${cnt}) รอแอดมินกดรับ — เรียนชิว ติวเพลิน`;
    }, 1100);
  }
}

function toggleAdminAlarmMute() {
  adminAlarmMuted = !adminAlarmMuted;
  if (document.getElementById('btnAdminAlarmSoundToggle')) {
    btnAdminAlarmSoundToggle.innerHTML = adminAlarmMuted
      ? '<i data-lucide="volume-x" style="color:var(--red);"></i> เสียงเตือน: ปิดชั่วคราว'
      : '<i data-lucide="volume-2" style="color:var(--green);"></i> เสียงเตือน: ดังต่อเนื่อง';
  }
  if (!adminAlarmMuted) playNotifChime();
  syncAdminContinuousAlarm();
  refreshIcons();
  showToast(adminAlarmMuted ? 'ปิดเสียงเตือนชั่วคราวแล้ว (แถบแจ้งเตือนยังค้างจนกว่าจะกดรับออเดอร์)' : 'เปิดเสียงเตือนดังต่อเนื่องแล้ว!');
}

function acceptAdminOrder(nfId, navigate) {
  const n = adminNotifications.find(x => x.id === nfId); if (!n) return;
  n.accepted = true; n.unread = false;
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `กดรับออเดอร์แล้ว: ${n.title}`, 'รอกดรับ (เสียงเตือนดังต่อเนื่อง)', 'รับออเดอร์แล้ว (หยุดเสียงเตือน)');
  renderAdminNotifs();
  syncAdminContinuousAlarm();
  if (navigate) switchAdminTab(n.targetTab);
  const rem = adminNotifications.filter(x => !x.accepted).length;
  showToast(rem > 0 ? `กดรับออเดอร์แล้ว! (ยังเหลือออเดอร์รอกดรับอีก ${rem} รายการ)` : 'กดรับออเดอร์เรียบร้อย! หยุดเสียงแจ้งเตือนแล้ว');
}

function acceptAllPendingOrders() {
  const cnt = adminNotifications.filter(n => !n.accepted).length;
  adminNotifications.forEach(n => { n.accepted = true; n.unread = false; });
  logAudit('แอดมินเมย์', 'หนังสือ/ออเดอร์', `กดรับออเดอร์ใหม่ทั้งหมด (${cnt} รายการ)`, 'กำลังส่งเสียงเตือนต่อเนื่อง', 'รับออเดอร์ครบแล้ว (หยุดเสียงเตือน)');
  renderAdminNotifs();
  stopAdminContinuousAlarm();
  showToast(`กดรับออเดอร์ทั้งหมด ${cnt} รายการและหยุดเสียงแจ้งเตือนเรียบร้อย!`);
}

function pushAdminNotification(kind, title, detail, targetTab) {
  const kindMap = {
    course: { badge: '1. สมัครคอร์สใหม่', color: 'b-blue' },
    book:   { badge: '2. ออเดอร์หนังสือ', color: 'b-green' },
    slip:   { badge: '3. สลิปโอนเงินใหม่', color: 'b-orange' },
    sheet:  { badge: '4. ชีทเรียน/อัปเดต', color: 'b-purple' }
  };
  const m = kindMap[kind] || kindMap.course;
  const nf = { id: 'NF' + Date.now(), kind, badge: m.badge, color: m.color, title, detail, time: nowStamp(), targetTab: targetTab || 'dash', unread: true, accepted: false };
  adminNotifications.unshift(nf);
  renderAdminNotifs();
  syncAdminContinuousAlarm();
}

function renderAdminNotifs() {
  const unreadCnt = adminNotifications.filter(n => n.unread || !n.accepted).length;
  if (document.getElementById('admNotifBadge')) {
    admNotifBadge.textContent = unreadCnt;
    admNotifBadge.classList.toggle('has-unread', unreadCnt > 0);
  }
  if (!document.getElementById('adminNotifList')) return;
  adminNotifList.innerHTML = adminNotifications.length ? adminNotifications.map(n => `
    <div style="padding:10px 11px; border-radius:11px; border:1.5px solid ${!n.accepted ? '#f87171' : (n.unread ? '#fed7aa' : '#e6e7ef')}; background:${!n.accepted ? '#fff5f3' : (n.unread ? '#fffaf2' : '#ffffff')};">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
        <span class="badge ${n.color}" style="font-size:0.68rem;">${escHtml(n.badge)}</span>
        <span style="font-size:0.69rem; color:var(--gray-muted);">${!n.accepted ? '<strong style="color:var(--red);">🔊 รอกดรับ!</strong> • ' : (n.unread ? '<strong style="color:var(--orange);">● ใหม่</strong> • ' : '')}${n.time.slice(5)}</span>
      </div>
      <div style="font-weight:700; font-size:0.81rem; color:var(--blue-deep); cursor:pointer;" onclick="openAdminNotifItem('${n.id}')">${escHtml(n.title)}</div>
      <div style="font-size:0.74rem; color:var(--gray-mid); margin-top:2px;">${escHtml(n.detail)}</div>
      ${!n.accepted ? `<div style="margin-top:7px;"><button class="btn btn-sm btn-green" style="width:100%;" onclick="acceptAdminOrder('${n.id}', true)"><i data-lucide="check-circle-2"></i> กดรับออเดอร์นี้ (หยุดเสียง)</button></div>` : ''}
    </div>`).join('') : '<div style="text-align:center; padding:16px; color:var(--gray-muted); font-size:0.82rem;">ยังไม่มีการแจ้งเตือนใหม่</div>';
  refreshIcons();
}
function toggleAdminNotifDrawer(force) {
  const d = document.getElementById('adminNotifDrawer');
  if (typeof force === 'boolean') d.classList.toggle('open', force); else d.classList.toggle('open');
  renderAdminNotifs(); refreshIcons();
}
function openAdminNotifItem(nfId) {
  const n = adminNotifications.find(x => x.id === nfId);
  if (!n) return;
  n.unread = false; n.accepted = true;
  renderAdminNotifs(); syncAdminContinuousAlarm(); toggleAdminNotifDrawer(false);
  switchAdminTab(n.targetTab);
}
function markAllAdminNotifsRead() { acceptAllPendingOrders(); }
function simulateRealtimeOrder() {
  const samples = [
    { kind: 'course', title: 'น้องภูมิ (ม.5) สมัครสายสอบวิศวะ TPAT3 ใหม่!', detail: 'แนบสลิป PromptPay ฿3,200 • เข้าคิวตรวจสอบทันที', tab: 'dash', slip: { stuNick: 'น้องภูมิ (ม.5)', stuFull: 'นายภูมิภัทร ใจสู้', item: 'สายสอบวิศวะ: เตรียมสอบ TPAT3 ความถนัดวิศวกรรมศาสตร์', bizCat: 'online', amount: 3200 } },
    { kind: 'book', title: 'คุณปานวาด สั่งซื้อคู่มือสายสอบราชการ (×2 เล่ม)', detail: 'โอน ฿640 • รอแพ็กจัดส่งและแนบรหัสคลังข้อสอบ', tab: 'books', bookOrder: { buyer: 'คุณปานวาด ราชการ', phone: '089-555-1234', bookId: 'SH2', bookName: 'คู่มือสรุปสายสอบราชการ ฉบับสอบผ่านรอบเดียว (×2)', address: '99/4 อ.เมือง จ.นครปฐม 73000', amount: 640 } }
  ];
  const pick = samples[Math.floor(Math.random() * samples.length)];
  const dt = nowStamp().slice(0, 10), tm = nowStamp().slice(11, 16);
  if (pick.slip) {
    pendingSlips.unshift({ id: 'SL' + Date.now().toString().slice(-4), ...pick.slip, username: 'poom_eng', parentInfo: 'โทร 088-444-5566', slipDate: dt, slipTime: tm, status: 'pending', rejectReason: '', pdpaAccepted: true, reviewedBy: '-', reviewedAt: '-', slipImg: makeCover('สลิปเข้าใหม่ Real-Time', `${pick.slip.stuNick} • ${fmtBaht(pick.slip.amount)}`, '#39345c', '#d77e00') });
  }
  if (pick.bookOrder) {
    const code = 'RCBK-GV-' + Math.floor(1000 + Math.random() * 9000);
    bookOrders.unshift({ id: 'ORD-' + Date.now().toString().slice(-4), date: dt, ...pick.bookOrder, status: 'pending', tracking: '', bookCode: code, examSetId: 'EX_OCSC', codeRedeemed: false });
  }
  pushAdminNotification(pick.kind, pick.title, pick.detail, pick.tab);
  renderAdminPortal();
}
