// ==================== STUDENT PORTAL (CALM THEME, EXPAND/FULLSCREEN, REMEMBERED EXAM BANK & STATS) ====================
function syncStudentAvatars() {
  const initials = currentStudentProfile.nick.replace(/^น้อง/, '').slice(0, 2) || 'นร';
  if (currentStudentProfile.photo) {
    [stuSidebarAvatar, stuDashHeroAvatar, stuProfilePreviewImg].forEach(img => { if (img) { img.src = currentStudentProfile.photo; img.style.display = 'block'; } });
    [stuSidebarAvatarFallback, stuDashHeroAvatarFallback, stuProfilePreviewFallback].forEach(fb => { if (fb) fb.style.display = 'none'; });
  } else {
    [stuSidebarAvatar, stuDashHeroAvatar, stuProfilePreviewImg].forEach(img => { if (img) img.style.display = 'none'; });
    [stuSidebarAvatarFallback, stuDashHeroAvatarFallback, stuProfilePreviewFallback].forEach(fb => { if (fb) { fb.style.display = 'flex'; fb.textContent = initials; } });
  }
}

function toggleStudentStudyExpand() {
  stuStudyExpanded = !stuStudyExpanded;
  stu_player.classList.toggle('stu-player-expanded', stuStudyExpanded);
  portal_student.classList.toggle('sb-collapsed', stuStudyExpanded);
  if (document.getElementById('btnToggleSbStudent')) {
    btnToggleSbStudent.innerHTML = stuStudyExpanded ? '<i data-lucide="panel-left-open"></i> แสดงแถบซ้าย' : '<i data-lucide="panel-left-close"></i> ซ่อนแถบซ้าย';
  }
  btnExpandStudyArea.innerHTML = stuStudyExpanded ? '<i data-lucide="minimize-2"></i> ย่อกลับปกติ' : '<i data-lucide="maximize-2"></i> ขยายพื้นที่เรียน';
  refreshIcons();
}

function toggleVideoTheaterFullscreen() {
  const realWrap = document.getElementById('stuRealVideoWrap');
  const ytShell = realWrap && realWrap.style.display !== 'none' ? realWrap.querySelector('.rc-yt-shell') : null;
  if (ytShell) {
    if (document.fullscreenElement === ytShell) {
      document.exitFullscreen().catch(() => {});
    } else if (ytShell.requestFullscreen) {
      ytShell.requestFullscreen().catch(() => { ytShell.classList.toggle('pseudo-full'); });
    } else {
      ytShell.classList.toggle('pseudo-full');
    }
    return;
  }
  const st = document.getElementById('stuVideoStage');
  const isFull = st.classList.toggle('theater-full');
  btnExitTheaterFloat.style.display = isFull ? 'inline-flex' : 'none';
  if (isFull && st.requestFullscreen) { st.requestFullscreen().catch(() => {}); }
  else if (!isFull && document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().catch(() => {}); }
  refreshIcons();
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('stuVideoStage') && stuVideoStage.classList.contains('theater-full')) {
    stuVideoStage.classList.remove('theater-full');
    btnExitTheaterFloat.style.display = 'none';
  }
});

function getVisibleStudentCourses() {
  const onsiteOk = typeof isOnsitePublicActive !== 'function' || isOnsitePublicActive();
  return stuActiveCourses.filter(c => {
    if (onsiteOk) return true;
    const text = `${c.cat || ''} ${c.badge || ''} ${c.title || ''}`.toLowerCase();
    return !text.includes('on-site') && !text.includes('onsite') && !text.includes('เรียนสด') && !text.includes('ชดเชย');
  });
}

function getStudentCourseCover(courseId, title) {
  const matched = (typeof courses !== 'undefined' ? courses : []).find(x => x.id === courseId);
  if (matched && matched.img) return matched.img;
  return makeCover((title || 'คอร์สเรียน').slice(0, 18), 'คอร์สออนไลน์', '#39345c', '#d77e00');
}

function renderStudentPortal() {
  stuSidebarName.textContent = `${currentStudentProfile.nick} (${currentStudentProfile.grade})`;
  if (document.getElementById('stuDashGreeting')) stuDashGreeting.textContent = `สวัสดีครับ ${currentStudentProfile.nick}! พร้อมลุยบทเรียนวันนี้หรือยัง?`;
  videoWmText.textContent = `เรียนชิว ติวเพลิน • ${currentStudentProfile.nick} (ID: RC-601)`;
  syncStudentAvatars();
  stuProfNick.value = currentStudentProfile.nick; stuProfFull.value = currentStudentProfile.full;
  stuProfGrade.value = currentStudentProfile.grade; stuProfSchool.value = currentStudentProfile.school;
  stuProfPhone.value = currentStudentProfile.phone;
  if (document.getElementById('stuProfEmail')) stuProfEmail.value = currentStudentProfile.email || 'tonkla@reanchill.ac.th';

  const visCourses = getVisibleStudentCourses();
  stuDashCourseCount.textContent = visCourses.length + ' คอร์ส';
  const totalRem = redeemedExamPasses.reduce((a, p) => a + p.remainingAttempts, 0);
  stuDashExamQuota.textContent = redeemedExamPasses.length ? `เหลือ ${totalRem} ครั้ง (${redeemedExamPasses.length} เล่ม)` : 'กรอกรหัสหนังสือด้านล่าง';

  // Aggregate real completed parts across unique enrolled courses + render Continue Watching card
  const uniqCids = [...new Set(visCourses.map(c => c.courseId || 'C_P6'))];
  let sumDone = 0, sumAll = 0;
  uniqCids.forEach(cid => { const st = getCourseProgressSummary(cid); sumDone += st.doneCnt; sumAll += st.totalParts; });
  const overallPct = sumAll ? Math.round((sumDone / sumAll) * 100) : 0;
  if (document.getElementById('stuDashPartsCompleted')) stuDashPartsCompleted.textContent = `${sumDone}/${sumAll} พาร์ท`;
  if (document.getElementById('stuDashOverallPctText')) stuDashOverallPctText.textContent = `ความคืบหน้ารวม ${overallPct}%`;
  renderContinueWatchingCard();

  stuDashBooksGrid.innerHTML = shopBooks.map(b => {
    const pass = redeemedExamPasses.find(p => p.examSetId === b.examSetId);
    const pastForSet = stuExamHistory.filter(h => h.setId === b.examSetId);
    const bestPct = pastForSet.length ? Math.max(...pastForSet.map(h => h.pct)) : null;
    return `<div class="exam-book-card ${pass ? 'unlocked' : ''}">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; flex-wrap:wrap;">
          <span class="badge ${pass ? 'b-green' : 'b-gray'}">${pass ? `ปลดล็อกแล้ว (จำสิทธิ์)` : 'ยังไม่เปิดสิทธิ์'}</span>
          ${bestPct !== null ? `<span class="badge b-blue">สูงสุด ${bestPct}%</span>` : ''}
        </div>
        <div style="font-weight:700; font-size:0.86rem; color:var(--blue-deep); margin-top:6px;">${escHtml(b.name)}</div>
        <div style="font-size:0.74rem; color:var(--gray-muted); margin-top:3px;">${pass ? `เหลือโควต้า <strong>${pass.remainingAttempts}/${pass.maxAttempts} ครั้ง</strong> • เหลือ ${pass.daysLeft} วัน (ไม่ต้องใส่รหัสใหม่)` : 'ใส่รหัสหนังสือด้านบนเพื่อรับสิทธิ์ทำข้อสอบ 10 ครั้ง (3 เดือน)'}</div>
      </div>
      ${pass
        ? `<div style="display:flex; gap:6px;"><button class="btn btn-sm btn-green" style="flex:1;" onclick="openExamForSet('${b.examSetId}')"><i data-lucide="play-circle"></i> เข้าสอบเลย</button><button class="btn btn-sm btn-outline" onclick="openExamStatsTab()"><i data-lucide="bar-chart-2"></i> สถิติ</button></div>`
        : `<button class="btn btn-sm btn-outline" style="width:100%;" onclick="dashBookCodeInput.focus(); showToast('พิมพ์รหัสหนังสือด้านบน เช่น RCBK-GV-3392 หรือ RCBK-SC-5107')"><i data-lucide="key-round"></i> ใส่รหัสหนังสือเล่มนี้</button>`}
    </div>`;
  }).join('');

  stuSidebarCourseList.innerHTML = visCourses.map((c) => {
    const origIdx = stuActiveCourses.indexOf(c);
    const cp = getCourseProgressSummary(c.courseId || 'C_P6', c.title);
    return `<div class="sb-course-pill" onclick="openStuCourse(${origIdx})">
      <div style="font-weight:600; color:#39345c;">${escHtml(c.title)}</div>
      <div style="display:flex; justify-content:space-between; margin-top:3px; color:#777389; font-size:0.7rem;">
        <span style="color:${cp.allDone ? '#059669' : '#d77e00'}; font-weight:600;">${cp.allDone ? '✓ จบครบ ' + cp.totalParts + ' พาร์ท' : 'ผ่าน ' + cp.doneCnt + '/' + cp.totalParts + ' พาร์ท'}</span>
        <span>เหลือ ${c.daysLeft} วัน</span>
      </div>
      ${!cp.allDone && cp.resumeSec > 0 && cp.resumePart ? `<div style="font-size:0.67rem; color:#9a3412; margin-top:2px;">▶ ค้าง ${escHtml(cp.resumePart.label)} (${fmtSec(cp.resumeSec)})</div>` : ''}
    </div>`;
  }).join('');

  const cats = [...new Set(visCourses.map(c => c.cat))];
  stuExpiryGroupedBox.innerHTML = cats.map(cat => {
    const list = visCourses.filter(c => c.cat === cat);
    return `<div style="background:#f8f9fc; border:1px solid #e6e7ef; border-radius:12px; padding:11px;"><div style="font-weight:700; font-size:0.84rem; color:var(--blue-deep); margin-bottom:7px;">${escHtml(cat)}</div>${list.map(c => {
      const cIdx = stuActiveCourses.indexOf(c);
      const cp = getCourseProgressSummary(c.courseId || 'C_P6', c.title);
      const coverImg = getStudentCourseCover(c.courseId || 'C_P6', c.title);
      const urg = c.daysLeft <= 14;
      const resumeText = cp.allDone
        ? 'เรียนผ่านครบทุกพาร์ทแล้ว ✓'
        : (cp.resumeSec > 0 && cp.resumePart ? `เรียนค้างไว้ที่ ${cp.resumePart.label} นาที ${fmtSec(cp.resumeSec)}` : (cp.resumePart ? `ถัดไป: ${cp.resumePart.label}` : 'พร้อมเริ่มเรียน'));
      return `<div style="background:#fff; border:1px solid #e6e7ef; border-radius:10px; padding:10px 12px; margin-bottom:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="display:flex; align-items:center; gap:11px; flex:1; min-width:220px;">
            <img src="${coverImg}" alt="${escHtml(c.title)}" style="width:78px; height:52px; object-fit:cover; border-radius:9px; border:1px solid #e2e8f0; flex-shrink:0;" />
            <div style="min-width:0;">
              <strong style="font-size:0.85rem; color:var(--blue-deep);">${escHtml(c.title)}</strong>
              <div style="font-size:0.74rem; color:${cp.allDone ? '#059669' : '#9a3412'}; margin-top:2px;">
                <strong>ผ่านแล้ว ${cp.doneCnt}/${cp.totalParts} พาร์ท (${cp.pct}%)</strong> • ${escHtml(resumeText)}
              </div>
            </div>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span class="badge ${urg ? 'b-red' : 'b-blue'}">เหลือ ${c.daysLeft} วัน</span>
            <button class="btn btn-sm ${cp.allDone ? 'btn-outline' : 'btn-orange'}" onclick="openStuCourse(${cIdx})"><i data-lucide="play"></i> ${cp.allDone ? 'ทบทวน' : 'เรียนต่อ'}</button>
          </div>
        </div>
        <div class="prog-track"><div class="prog-fill" style="width:${cp.pct}%; background:${cp.allDone ? 'var(--green)' : 'var(--orange)'};"></div></div>
      </div>`;
    }).join('')}</div>`;
  }).join('');
  renderStuPlayerForActiveCourse(); renderStudentBookmarks(); renderShop('stuShopGrid'); renderStudentExamArea();
}

function switchExamSubTab(sub, btn) {
  document.querySelectorAll('.exam-sub-view').forEach(e => e.style.display = 'none');
  document.getElementById('examSub_' + sub).style.display = 'block';
  document.querySelectorAll('#stu_exam .subtab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sub === 'room') {
    if (!examTimerSubmitted && !examTimerInterval && !examTimerPaused) startExamCountdownTimer(examTimerLeftSec || EXAM_DEFAULT_DURATION_SEC);
  } else {
    stopExamCountdownTimer();
  }
  refreshIcons();
}
function openExamStatsTab() { switchStuTab('exam'); switchExamSubTab('stats', document.getElementById('examSubBtn_stats')); }
function openExamForSet(setId) {
  switchStuTab('exam');
  switchExamSubTab('room', document.getElementById('examSubBtn_room'));
  examSetSelect.value = setId;
  loadExamSet();
}
function switchStuTab(tab, btn) {
  document.querySelectorAll('.stu-view').forEach(e => e.style.display = 'none');
  document.getElementById('stu_' + tab).style.display = 'block';
  if (btn) { document.querySelectorAll('#portal_student .sb-item').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
  closePortalDrawers();
  if (tab !== 'exam') stopExamCountdownTimer();
  if (tab === 'exam') renderStudentExamArea();
  refreshIcons();
}
function renderContinueWatchingCard() {
  const el = document.getElementById('stuContinueWatchingCard'); if (!el) return;
  const visCourses = getVisibleStudentCourses();
  const lw = stuProgressState.lastWatched || { courseId: 'C_P6', partId: 'P3', lastSec: 860 };
  let c = visCourses.find(x => (x.courseId || 'C_P6') === lw.courseId) || visCourses[0];
  if (!c) { el.innerHTML = ''; return; }
  const cid = c.courseId || 'C_P6';
  const coverImg = getStudentCourseCover(cid, c.title);
  const lesson = getCourseLessonData(cid, c.title);
  const cp = getCourseProgressSummary(cid, c.title);
  let pIdx = (lesson.parts || []).findIndex(pt => pt.id === lw.partId);
  if (pIdx < 0) pIdx = cp.resumePartIdx;
  const pt = (lesson.parts && lesson.parts[pIdx]) || cp.resumePart;
  if (!pt) { el.innerHTML = ''; return; }
  const pr = getPartProgress(cid, pt);
  el.innerHTML = `<div class="card" style="border:1.5px solid #fdba74; background:linear-gradient(135deg, #fffaf2 0%, #ffffff 55%);"><div class="card-body">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
      <div style="display:flex; align-items:center; gap:14px; flex:1; min-width:260px; flex-wrap:wrap;">
        <div onclick="resumeLastWatchedLesson()" style="position:relative; width:146px; height:96px; border-radius:13px; overflow:hidden; border:2px solid #fed7aa; box-shadow:0 6px 16px rgba(215,126,0,0.16); flex-shrink:0; cursor:pointer;">
          <img src="${coverImg}" alt="${escHtml(c.title)}" style="width:100%; height:100%; object-fit:cover; display:block;" />
          <div style="position:absolute; inset:0; background:rgba(15,23,42,0.28); display:flex; align-items:center; justify-content:center;">
            <div style="width:38px; height:38px; border-radius:50%; background:rgba(215,126,0,0.92); color:#fff; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px rgba(0,0,0,0.28);"><i data-lucide="play" style="width:18px; height:18px;"></i></div>
          </div>
          <span style="position:absolute; bottom:5px; right:6px; background:rgba(15,23,42,0.78); color:#fef08a; font-size:0.65rem; font-weight:700; padding:1px 6px; border-radius:6px;">${pr.pct}%</span>
        </div>
        <div style="flex:1; min-width:200px;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:5px;">
            <span class="badge b-orange"><i data-lucide="history"></i> เรียนต่อจากที่ค้างไว้ล่าสุด</span>
            <span class="badge b-green">ผ่านแล้ว ${cp.doneCnt} / ${cp.totalParts} พาร์ท (${cp.pct}%)</span>
          </div>
          <h3 style="font-size:1rem; color:var(--blue-deep); margin-bottom:3px;">${escHtml(c.title)}</h3>
          <div style="font-size:0.82rem; color:#9a3412; font-weight:600;">
            ${pr.completed ? `✓ ${escHtml(pt.label)}: ${escHtml(pt.title)} (เรียนผ่านแล้ว)` : `▶ ค้างไว้ที่ ${escHtml(pt.label)}: ${escHtml(pt.title)} — นาทีที่ <strong>${fmtSec(pr.lastSec)} / ${fmtSec(pr.totalSec)}</strong> (${pr.pct}%)`}
          </div>
          <div class="prog-track" style="height:8px; margin-top:7px;"><div class="prog-fill" style="width:${pr.pct}%; background:${pr.completed ? 'var(--green)' : 'var(--orange)'};"></div></div>
        </div>
      </div>
      <button class="btn btn-orange" onclick="resumeLastWatchedLesson()"><i data-lucide="play-circle"></i> ${pr.lastSec > 0 && !pr.completed ? 'เรียนต่อจากนาที ' + fmtSec(pr.lastSec) : 'เข้าห้องเรียนเลย'}</button>
    </div>
  </div></div>`;
}

function resumeLastWatchedLesson() {
  const lw = stuProgressState.lastWatched || { courseId: 'C_P6', partId: 'P3', lastSec: 860 };
  let cIdx = stuActiveCourses.findIndex(c => (c.courseId || 'C_P6') === lw.courseId);
  if (cIdx < 0) cIdx = 0;
  activeStuCourseIdx = cIdx;
  const c = stuActiveCourses[cIdx];
  const cid = (c && c.courseId) || 'C_P6';
  const lesson = getCourseLessonData(cid, c ? c.title : '');
  const cp = getCourseProgressSummary(cid, c ? c.title : '');
  let pIdx = (lesson.parts || []).findIndex(pt => pt.id === lw.partId);
  if (pIdx < 0) pIdx = cp.resumePartIdx;
  activeStuPartIdx = pIdx;
  chapterCompleteBox.style.display = 'none';
  renderStuPlayerForActiveCourse();
  switchStuTab('player');
}

function getActiveCourseAndPart() {
  const c = stuActiveCourses[activeStuCourseIdx] || stuActiveCourses[0];
  if (!c) return { c: null, cid: 'C_P6', lesson: null, parts: [], part: null };
  const cid = c.courseId || 'C_P6';
  const lesson = getCourseLessonData(cid, c.title);
  const parts = lesson.parts || [];
  if (activeStuPartIdx >= parts.length) activeStuPartIdx = 0;
  const part = parts[activeStuPartIdx] || { id: 'P1', label: 'Part 1', title: c.title, desc: '', duration: '25:00', url: '', sourceType: 'demo' };
  return { c, cid, lesson, parts, part };
}

function openStuCourse(i) {
  if (playInterval) { clearInterval(playInterval); playInterval = null; }
  activeStuCourseIdx = i || 0;
  const c = stuActiveCourses[activeStuCourseIdx] || stuActiveCourses[0];
  const cp = getCourseProgressSummary((c && c.courseId) || 'C_P6', c ? c.title : '');
  // Auto-jump to the exact in-progress or next uncompleted Part!
  activeStuPartIdx = cp.resumePartIdx;
  chapterCompleteBox.style.display = 'none';
  renderStuPlayerForActiveCourse();
  switchStuTab('player');
}

function selectStuCoursePart(partIdx) {
  if (playInterval) { clearInterval(playInterval); playInterval = null; if (document.getElementById('btnPlayToggle')) btnPlayToggle.innerHTML = '<i data-lucide="play"></i> เล่นต่อ'; }
  // Save current part timestamp before switching!
  const cur = getActiveCourseAndPart();
  if (cur.part && currentVideoSec > 0) recordPartWatchProgress(cur.cid, cur.part, currentVideoSec);
  activeStuPartIdx = partIdx;
  chapterCompleteBox.style.display = 'none';
  renderStuPlayerForActiveCourse();
}

function restartActivePartFromZero() {
  const { cid, part } = getActiveCourseAndPart();
  if (!part) return;
  currentVideoSec = 0;
  recordPartWatchProgress(cid, part, 0, false);
  const realVid = document.querySelector('#stuRealVideoWrap video');
  if (realVid) realVid.currentTime = 0;
  renderStuPlayerForActiveCourse();
  showToast(`เริ่มเล่น ${part.label} ใหม่ตั้งแต่ 00:00`);
}

function toggleCurrentPartCompleted() {
  const { cid, part } = getActiveCourseAndPart();
  if (!part) return;
  const pr = getPartProgress(cid, part);
  const nextDone = !pr.completed;
  recordPartWatchProgress(cid, part, nextDone ? pr.totalSec : currentVideoSec, nextDone);
  renderStudentPortal();
  showToast(nextDone ? `ทำเครื่องหมาย "${part.label}" ว่าเรียนผ่านแล้ว ✓ (ไม่ต้องกลับมาดูซ้ำ)` : `ยกเลิกสถานะเรียนผ่านของ "${part.label}" แล้ว`);
}

function renderStuPlayerForActiveCourse() {
  const { c, cid, lesson, parts, part } = getActiveCourseAndPart();
  if (!c || !part) return;
  const cp = getCourseProgressSummary(cid, c.title);
  const pr = getPartProgress(cid, part);

  // Sync video scrubber max & saved exact resume timestamp!
  currentVideoSec = pr.completed ? 0 : pr.lastSec;
  if (document.getElementById('videoScrubber')) {
    videoScrubber.max = pr.totalSec;
    videoScrubber.value = currentVideoSec;
  }
  if (document.getElementById('videoTimeDisplay')) {
    videoTimeDisplay.textContent = `${fmtSec(currentVideoSec)} / ${fmtSec(pr.totalSec)}`;
  }

  if (document.getElementById('playerCourseIntroText')) playerCourseIntroText.textContent = lesson.intro || 'แนะนำให้เรียนตามลำดับพาร์ทด้านขวาครับ';
  if (document.getElementById('playerCoursePartsCountBadge')) playerCoursePartsCountBadge.textContent = `ผ่านแล้ว ${cp.doneCnt}/${cp.totalParts} พาร์ท`;
  if (document.getElementById('playerCourseProgFill')) playerCourseProgFill.style.width = cp.pct + '%';
  if (document.getElementById('playerCourseProgPctText')) playerCourseProgPctText.textContent = `${cp.pct}%`;
  if (document.getElementById('playerSidePartCount')) playerSidePartCount.textContent = `ผ่าน ${cp.doneCnt}/${cp.totalParts}`;

  playerCourseBadge.textContent = `${c.badge} • เหลือ ${c.daysLeft} วัน`;
  if (document.getElementById('playerActivePartBadge')) {
    playerActivePartBadge.className = 'badge ' + (pr.completed ? 'b-green' : (pr.lastSec > 0 ? 'b-orange' : 'b-blue'));
    playerActivePartBadge.textContent = pr.completed ? `✓ ${part.label} • เรียนผ่านแล้ว` : (pr.lastSec > 0 ? `▶ ${part.label} • ค้างที่ ${fmtSec(pr.lastSec)}` : `${part.label} (${part.duration || '25:00'})`);
  }
  playerCourseTitle.textContent = c.title;
  if (document.getElementById('playerActivePartDesc')) playerActivePartDesc.textContent = `${part.label}: ${part.title}${part.desc ? ' — ' + part.desc : ''}`;
  if (document.getElementById('playerStageSubTitle')) playerStageSubTitle.textContent = `${part.label}: ${part.title}`;

  // Resume / Completed status banner right above the video
  const strip = document.getElementById('playerResumeStatusStrip');
  if (strip) {
    if (pr.completed) {
      strip.style.display = 'flex';
      strip.className = 'resume-strip done';
      strip.innerHTML = `<div><strong>✓ พาร์ทนี้คุณเรียนผ่านไปแล้ว!</strong> ไม่ต้องกลับมาดูซ้ำได้ หรือกดเล่นเพื่อทบทวนอีกครั้ง</div>
        ${activeStuPartIdx + 1 < parts.length ? `<button class="btn btn-sm btn-green" onclick="selectStuCoursePart(${activeStuPartIdx + 1})">ไปเรียนพาร์ทถัดไป (${escHtml(parts[activeStuPartIdx + 1].label)}) →</button>` : '<span class="badge b-green">ครบทุกพาร์ทในคอร์สนี้แล้ว!</span>'}`;
    } else if (pr.lastSec > 0) {
      strip.style.display = 'flex';
      strip.className = 'resume-strip paused';
      strip.innerHTML = `<div><strong>▶ จำจุดที่เรียนค้างไว้ให้แล้ว:</strong> ${escHtml(part.label)} นาทีที่ <strong>${fmtSec(pr.lastSec)} / ${fmtSec(pr.totalSec)}</strong> (${pr.pct}%) — กดเล่นต่อได้ทันที</div>
        <button class="btn btn-sm btn-outline" onclick="restartActivePartFromZero()">เริ่มดูใหม่ 00:00</button>`;
    } else {
      strip.style.display = 'none';
    }
  }

  if (document.getElementById('playerAutoSaveBadge')) {
    playerAutoSaveBadge.innerHTML = pr.completed
      ? '<i data-lucide="check-circle-2"></i> พาร์ทนี้เรียนผ่านแล้ว ✓'
      : (pr.lastSec > 0 ? `<i data-lucide="save"></i> จำจุดค้างไว้ที่ ${fmtSec(pr.lastSec)} อัตโนมัติ` : '<i data-lucide="save"></i> ระบบจำจุดที่เรียนค้างไว้อัตโนมัติ');
  }
  if (document.getElementById('btnTogglePartCompleted')) {
    btnTogglePartCompleted.className = 'btn btn-sm ' + (pr.completed ? 'btn-outline' : 'btn-green');
    btnTogglePartCompleted.innerHTML = pr.completed
      ? '<i data-lucide="rotate-ccw"></i> ยกเลิกสถานะผ่านแล้ว'
      : '<i data-lucide="check-circle-2"></i> ติ๊กเรียนผ่านพาร์ทนี้แล้ว';
  }

  // Play real uploaded video (with auto-seek resume & timeupdate auto-save!) or Protected YouTube Player or interactive stage
  const realWrap = document.getElementById('stuRealVideoWrap');
  const stageEl = document.getElementById('stuVideoStage');
  if (realWrap && stageEl) {
    if (typeof ReanchillYTPlayer !== 'undefined') ReanchillYTPlayer.destroy(realWrap);
    const url = (part.url || '').trim();
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch && typeof ReanchillYTPlayer !== 'undefined') {
      realWrap.style.display = 'block'; stageEl.style.display = 'none';
      const stuUser = (typeof currentAuthSession !== 'undefined' && currentAuthSession && currentAuthSession.user) ? currentAuthSession.user : 'RC-601';
      const wmText = `เรียนชิว ติวเพลิน • ${currentStudentProfile.nick} (${stuUser})`;
      ReanchillYTPlayer.mount(realWrap, {
        videoId: ytMatch[1],
        title: `${part.label}: ${part.title}`,
        subtitle: 'กดเพื่อเริ่มดูบทเรียน • ระบบป้องกันการออกนอกหน้าเรียน (Reanchill Protected Player)',
        watermark: wmText,
        startSec: (!pr.completed && pr.lastSec > 0) ? pr.lastSec : 0,
        autoplay: false,
        onBlockedCheck: () => {
          if (screenStrikeCount >= 3) {
            showToast('วิดีโอถูกระงับเนื่องจากทำผิดเงื่อนไขครบ 3 ครั้ง กรุณาติดต่อ ' + contactInfo.phone);
            return true;
          }
          return false;
        },
        onTimeUpdate: (sec) => {
          currentVideoSec = sec;
          if (sec % 2 === 0) recordPartWatchProgress(cid, part, sec);
        },
        onEnded: () => {
          recordPartWatchProgress(cid, part, pr.totalSec, true);
          renderStudentPortal();
          showToast(`ยินดีด้วย! เรียนจบ ${part.label} แล้ว ✓`);
        },
      });
    } else if (ytMatch) {
      realWrap.style.display = 'block'; stageEl.style.display = 'none';
      const startParam = (!pr.completed && pr.lastSec > 0) ? `&start=${pr.lastSec}` : '';
      realWrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1${startParam}" style="width:100%; height:340px; border:none; display:block;" allow="encrypted-media" allowfullscreen></iframe>`;
    } else if (url) {
      realWrap.style.display = 'block'; stageEl.style.display = 'none';
      realWrap.innerHTML = `<video id="stuRealHtmlVideo" src="${escHtml(url)}" controls controlsList="nodownload" playsinline style="width:100%; max-height:360px; display:block; background:#000;"></video>`;
      const vidEl = document.getElementById('stuRealHtmlVideo');
      if (vidEl) {
        if (typeof ReanchillMedia !== 'undefined' && url.startsWith('/api/media/')) {
          ReanchillMedia.resolvePlayableUrl(url).then((resolved) => {
            if (resolved && resolved !== url && vidEl.isConnected) vidEl.src = resolved;
          });
        }
        vidEl.addEventListener('loadedmetadata', () => { if (!pr.completed && pr.lastSec > 0 && pr.lastSec < vidEl.duration) vidEl.currentTime = pr.lastSec; });
        vidEl.addEventListener('timeupdate', () => { currentVideoSec = Math.floor(vidEl.currentTime); recordPartWatchProgress(cid, part, currentVideoSec); });
        vidEl.addEventListener('ended', () => { recordPartWatchProgress(cid, part, pr.totalSec, true); renderStudentPortal(); showToast(`ยินดีด้วย! เรียนจบ ${part.label} แล้ว ✓`); });
      }
    } else {
      realWrap.style.display = 'none'; realWrap.innerHTML = ''; stageEl.style.display = 'flex';
    }
  }

  if (document.getElementById('playerPartsPlaylist')) {
    playerPartsPlaylist.innerHTML = parts.map((pt, idx) => {
      const pState = getPartProgress(cid, pt);
      const isCur = idx === activeStuPartIdx;
      const statusBadge = pState.completed
        ? '<span class="badge b-green" style="font-size:0.66rem;">✓ ผ่านแล้ว</span>'
        : (pState.lastSec > 0 ? `<span class="badge b-orange" style="font-size:0.66rem;">▶ ค้าง ${fmtSec(pState.lastSec)}</span>` : '<span class="badge b-gray" style="font-size:0.66rem;">ยังไม่เรียน</span>');
      return `<button type="button" class="part-playlist-item ${pState.completed ? 'completed' : ''} ${isCur ? 'active' : ''}" onclick="selectStuCoursePart(${idx})">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; flex-wrap:wrap; margin-bottom:3px;">
          <div style="display:flex; gap:4px; align-items:center;">
            <span class="badge ${pState.completed ? 'b-green' : (isCur ? 'b-orange' : 'b-blue')}" style="font-size:0.66rem;">${escHtml(pt.label)}</span>
            ${statusBadge}
          </div>
          <span style="font-size:0.69rem; color:var(--gray-muted);">${escHtml(pt.duration || '25:00')}</span>
        </div>
        <div style="font-weight:700; font-size:0.79rem; color:var(--blue-deep);">${escHtml(pt.title)}</div>
        ${pt.desc ? `<div style="font-size:0.71rem; color:var(--gray-muted); margin-top:2px;">${escHtml(pt.desc)}</div>` : ''}
        ${!pState.completed && pState.lastSec > 0 ? `<div class="prog-track" style="height:5px; margin-top:5px;"><div class="prog-fill" style="width:${pState.pct}%; background:var(--orange);"></div></div>` : ''}
      </button>`;
    }).join('');
  }
  refreshIcons();
}

function syncInlineProgressAfterScrub() {
  const { cid, part } = getActiveCourseAndPart();
  if (!part) return;
  const totalSec = parseDurSec(part.duration);
  videoTimeDisplay.textContent = `${fmtSec(currentVideoSec)} / ${fmtSec(totalSec)}`;
  recordPartWatchProgress(cid, part, currentVideoSec);
  if (document.getElementById('playerAutoSaveBadge')) {
    const pr = getPartProgress(cid, part);
    playerAutoSaveBadge.innerHTML = pr.completed
      ? '<i data-lucide="check-circle-2"></i> พาร์ทนี้เรียนผ่านแล้ว ✓'
      : `<i data-lucide="save"></i> จำจุดค้างไว้ที่ ${fmtSec(currentVideoSec)} อัตโนมัติ`;
  }
}

function onScrubVideo(v) {
  currentVideoSec = Number(v);
  syncInlineProgressAfterScrub();
  // Refresh playlist mini progress bars cleanly when student finishes scrubbing
  renderContinueWatchingCard();
}
function seekDelta(d) {
  const { part } = getActiveCourseAndPart();
  const maxS = parseDurSec(part && part.duration);
  currentVideoSec = Math.max(0, Math.min(maxS, currentVideoSec + d));
  videoScrubber.value = currentVideoSec;
  syncInlineProgressAfterScrub();
}
function togglePlaySim() {
  if (screenStrikeCount >= 3) return showToast('วิดีโอถูกระงับเนื่องจากทำผิดเงื่อนไขครบ 3 ครั้ง');
  if (playInterval) {
    clearInterval(playInterval); playInterval = null;
    btnPlayToggle.innerHTML = '<i data-lucide="play"></i> เล่นต่อ';
    syncInlineProgressAfterScrub();
    renderStuPlayerForActiveCourse();
    showToast(`พักวิดีโอและจำจุดที่ค้างไว้ที่ ${fmtSec(currentVideoSec)} เรียบร้อย!`);
  } else {
    btnPlayToggle.innerHTML = '<i data-lucide="pause"></i> พักวิดีโอ';
    playInterval = setInterval(() => {
      const { part } = getActiveCourseAndPart();
      const maxS = parseDurSec(part && part.duration);
      if (currentVideoSec < maxS) seekDelta(1);
      else { clearInterval(playInterval); playInterval = null; finishCurrentChapter(); }
    }, 1000);
  }
  refreshIcons();
}
function addVideoBookmark() { stuBookmarks.unshift({ sec: currentVideoSec, time: fmtSec(currentVideoSec), course: playerCourseTitle.textContent.slice(0, 20), note: bmNoteInput.value.trim() || 'จุดสำคัญ' }); bmNoteInput.value = ''; renderStudentBookmarks(); showToast('ปักหมุดเวลา ' + fmtSec(currentVideoSec)); }
function jumpToBookmark(s) { switchStuTab('player'); currentVideoSec = s; videoScrubber.value = s; onScrubVideo(s); }
function renderStudentBookmarks() { stuDashBmCount.textContent = stuBookmarks.length + ' จุด'; const h = stuBookmarks.map(b => `<div style="border:1px solid #ece7df; border-radius:10px; padding:9px; display:flex; justify-content:space-between; align-items:center; background:#fdf9f2;"><div><span class="badge b-orange">${b.time}</span> <strong style="font-size:0.81rem;">${escHtml(b.course)}</strong><div style="font-size:0.79rem;">${escHtml(b.note)}</div></div><button class="btn btn-sm btn-orange" onclick="jumpToBookmark(${b.sec})">ดู</button></div>`).join(''); videoBookmarkList.innerHTML = h; allBookmarksList.innerHTML = h; }
function finishCurrentChapter() {
  if (playInterval) { clearInterval(playInterval); playInterval = null; if (document.getElementById('btnPlayToggle')) btnPlayToggle.innerHTML = '<i data-lucide="play"></i> เล่นต่อ'; }
  const { cid, parts, part } = getActiveCourseAndPart();
  if (part) {
    recordPartWatchProgress(cid, part, parseDurSec(part.duration), true);
  }
  const hasNext = activeStuPartIdx + 1 < parts.length;
  const nextPart = hasNext ? parts[activeStuPartIdx + 1] : null;
  chapterCompleteBox.style.display = 'block';
  chapterCompleteBox.innerHTML = `
    <span class="badge b-green"><i data-lucide="check-circle-2"></i> บันทึกสถานะ: ${escHtml(part ? part.label : 'พาร์ทนี้')} เรียนผ่านแล้ว ✓</span>
    <h4 style="margin:6px 0 8px; color:var(--blue-deep);">${hasNext ? `เยี่ยมมาก! พร้อมลุยต่อ ${escHtml(nextPart.label)}: ${escHtml(nextPart.title)}` : 'ยินดีด้วย! คุณเรียนครบทุกพาร์ทในคอร์สนี้แล้ว'}</h4>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      ${hasNext ? `<button class="btn btn-sm btn-green" onclick="selectStuCoursePart(${activeStuPartIdx + 1})"><i data-lucide="arrow-right-circle"></i> ไปเรียน ${escHtml(nextPart.label)} ต่อทันที</button>` : ''}
      <button class="btn btn-sm btn-orange" onclick="openBookPreview('SH1')"><i data-lucide="book-open"></i> ดูหนังสือสรุปประกอบ</button>
      <button class="btn btn-sm btn-blue" onclick="switchStuTab('exam')"><i data-lucide="file-check-2"></i> ฝึกทำคลังข้อสอบ 20 ข้อ</button>
    </div>`;
  renderStudentPortal();
  showToast(`ยินดีด้วย! บันทึกว่า "${part ? part.label : 'พาร์ทนี้'}" เรียนผ่านแล้ว ✓`);
}

function saveLessonSnapshot() {
  if (screenStrikeCount >= 3) return showToast('บัญชีถูกระงับสิทธิ์วิดีโอ กรุณาติดต่อโทร ' + contactInfo.phone);
  const c = document.createElement('canvas'); c.width = 960; c.height = 540;
  const ctx = c.getContext('2d');
  const grd = ctx.createLinearGradient(0, 0, 960, 540);
  grd.addColorStop(0, '#2a2647'); grd.addColorStop(1, '#39345c');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#fed190'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('เรียนชิว ติวเพลิน — บันทึกภาพบทเรียน (Snapshot)', 44, 68);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(playerCourseTitle.textContent.slice(0, 48), 44, 150);
  ctx.fillStyle = '#f8b354'; ctx.font = '24px sans-serif'; ctx.fillText('เวลาในคลิป: ' + fmtSec(currentVideoSec) + ' / 45:00  •  หัวข้อ: เทคนิคย้ายข้างสมการ', 44, 215);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(44, 260, 872, 165);
  ctx.fillStyle = '#ffffff'; ctx.font = '22px sans-serif'; ctx.fillText('สรุปสูตรบนกระดาน: 3x + 7 = 28  =>  3x = 21  =>  x = 7', 74, 330);
  ctx.fillText('ข้อควรระวัง: ย้ายข้างบวกเป็นลบ คูณเป็นหาร เช็กคำตอบทุกครั้ง!', 74, 380);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '18px sans-serif'; ctx.fillText(`ผู้เรียน: ${currentStudentProfile.nick} (ID: RC-601) • บันทึกเมื่อ ${nowStamp()}`, 44, 502);
  const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `reanchill_slide_${fmtSec(currentVideoSec).replace(':', '-')}.png`; a.click();
  showToast('บันทึกภาพบทเรียนลงเครื่องเรียบร้อยแล้ว!');
}

function simulateScreenRecordAlert() {
  screenStrikeCount++;
  screenStrikeBadge.innerHTML = `<i data-lucide="shield-alert"></i> สถานะความปลอดภัย: เตือนแคป/อัดจอ ${Math.min(3, screenStrikeCount)}/3 ครั้ง`;
  if (screenStrikeCount === 1) showToast('เตือนครั้งที่ 1/3: ตรวจพบการแคป/อัดหน้าจอ กรุณาใช้ปุ่ม "บันทึกภาพบทเรียน" แทน');
  else if (screenStrikeCount === 2) showToast('เตือนครั้งที่ 2/3 (ครั้งสุดท้าย!): หากแคปหรืออัดหน้าจออีกครั้ง ระบบจะบล็อกบัญชีทันที');
  else {
    if (playInterval) { clearInterval(playInterval); playInterval = null; }
    videoBlockedOverlay.classList.add('active');
    logAudit('ระบบป้องกันลิขสิทธิ์', 'นักเรียน/ชดเชย', `บล็อกสิทธิ์วิดีโอ ${currentStudentProfile.nick}`, 'สถานะ: ปกติ', 'ระงับสิทธิ์ (แคป/อัดจอครบ 3 ครั้ง)');
    showToast('ระงับสิทธิ์การเข้าชมวิดีโอทันที เนื่องจากละเมิดเงื่อนไขครบ 3 ครั้ง!');
  }
  refreshIcons();
}
function resetScreenStrikeDemo() { screenStrikeCount = 0; videoBlockedOverlay.classList.remove('active'); screenStrikeBadge.innerHTML = '<i data-lucide="shield-alert"></i> สถานะความปลอดภัย: เตือนแคป/อัดจอ 0/3 ครั้ง'; refreshIcons(); showToast('รีเซ็ตสถานะการทดสอบแล้ว'); }

function previewStudentProfilePhoto() {
  const f = stuProfilePhotoFile.files && stuProfilePhotoFile.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = e => { currentStudentProfile.photo = e.target.result; syncStudentAvatars(); showToast('อัปเดตรูปโปรไฟล์ขึ้นหน้าแดชบอร์ดแล้ว (กดบันทึกเพื่อยืนยัน)'); };
  r.readAsDataURL(f);
}
function saveStudentSelfProfile() {
  const oldStr = `${currentStudentProfile.nick} (${currentStudentProfile.grade} • ${currentStudentProfile.phone})`;
  currentStudentProfile.nick = stuProfNick.value.trim() || currentStudentProfile.nick;
  currentStudentProfile.full = stuProfFull.value.trim() || currentStudentProfile.full;
  currentStudentProfile.grade = stuProfGrade.value;
  currentStudentProfile.school = stuProfSchool.value.trim();
  currentStudentProfile.phone = stuProfPhone.value.trim();
  if (document.getElementById('stuProfEmail')) currentStudentProfile.email = stuProfEmail.value.trim();
  const s = students.find(x => x.id === currentStudentProfile.id);
  if (s) { s.nick = currentStudentProfile.nick; s.full = currentStudentProfile.full; s.grade = currentStudentProfile.grade; s.school = currentStudentProfile.school; s.photo = currentStudentProfile.photo; }
  const acc = registeredAccounts.find(a => a.user === (currentAuthSession ? currentAuthSession.user : 'tonkla_rc601'));
  if (acc) { acc.phone = currentStudentProfile.phone; acc.email = currentStudentProfile.email; }
  logAudit(`นักเรียน (${currentStudentProfile.nick})`, 'นักเรียน/ชดเชย', 'นักเรียนแก้ไขข้อมูลโปรไฟล์ตนเอง', oldStr, `${currentStudentProfile.nick} (${currentStudentProfile.grade} • ${currentStudentProfile.phone})`);
  renderStudentPortal(); showToast('บันทึกข้อมูลโปรไฟล์และรูปประจำตัวเรียบร้อยแล้ว!');
}

function redeemStudentBookCode(inputId) {
  const inp = document.getElementById(inputId || 'stuBookCodeInput');
  const code = inp ? inp.value.trim().toUpperCase() : '';
  if (!code) return showToast('กรุณากรอกรหัสหนังสือ');
  if (redeemedExamPasses.some(p => p.code === code)) return showToast('รหัสหนังสือนี้ถูกปลดล็อกและจดจำในคลังของคุณแล้ว ไม่ต้องกรอกซ้ำครับ');
  const order = bookOrders.find(o => o.bookCode.toUpperCase() === code);
  if (!order) return showToast('ไม่พบรหัสหนังสือนี้ในระบบ (ลองทดสอบด้วย RCBK-GV-3392 หรือ RCBK-SC-5107)');
  const set = examSets.find(e => e.id === order.examSetId) || examSets[0];
  const exp = addDaysIso(nowStamp().slice(0, 10), 90);
  order.codeRedeemed = true;
  redeemedExamPasses.unshift({ code, bookId: set.bookId, examSetId: set.id, title: set.title, expiryDate: exp, daysLeft: 90, remainingAttempts: set.maxAttempts, maxAttempts: set.maxAttempts });
  logAudit(`นักเรียน (${currentStudentProfile.nick})`, 'หนังสือ/ออเดอร์', `ยืนยันรหัสหนังสือ ${code}`, 'ยังไม่เปิดสิทธิ์สอบ', `ปลดล็อก ${set.title} (3 เดือน • โควต้า ${set.maxAttempts} ครั้ง)`);
  if (inp) inp.value = '';
  renderStudentPortal();
  showToast(`ปลดล็อก "${set.title}" และบันทึกเข้าคลังถาวร 3 เดือนแล้ว (ครั้งหน้าไม่ต้องกรอกรหัสใหม่!)`);
}

function renderStudentExamArea() {
  stuUnlockedExamBadges.innerHTML = redeemedExamPasses.length
    ? redeemedExamPasses.map(p => `<span class="badge b-green"><i data-lucide="check-circle-2"></i> ${escHtml(p.code)}: เหลือ ${p.remainingAttempts}/${p.maxAttempts} ครั้ง • หมดอายุ ${fmtThaiYMD(p.expiryDate)}</span>`).join('')
    : '<span class="badge b-yellow">ยังไม่ได้กรอกรหัสหนังสือ</span>';

  // Library cards (remembered unlocked books!)
  if (document.getElementById('stuExamLibraryGrid')) {
    stuExamLibraryGrid.innerHTML = examSets.length ? examSets.map(set => {
      const book = shopBooks.find(b => b.id === set.bookId) || shopBooks[0] || { img: makeCover(set.title.slice(0, 14), 'คลังข้อสอบ', '#39345c', '#d77e00') };
      const pass = redeemedExamPasses.find(p => p.examSetId === set.id);
      const hist = stuExamHistory.filter(h => h.setId === set.id);
      const best = hist.length ? Math.max(...hist.map(h => h.pct)) : null;
      const pctLeft = pass ? Math.round((pass.remainingAttempts / pass.maxAttempts) * 100) : 0;
      return `<div class="exam-book-card ${pass ? 'unlocked' : ''}">
        <div>
          <img src="${book.img}" style="width:100%; height:112px; object-fit:cover; border-radius:10px; margin-bottom:10px;"/>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:5px;">
            <span class="badge ${pass ? 'b-green' : 'b-gray'}">${pass ? `ปลดล็อกแล้ว (${pass.code})` : `โหมดทดลอง (${trialAttemptsLeft[set.id] ?? 0}/2)`}</span>
            ${best !== null ? `<span class="badge b-blue">ดีที่สุด ${best}%</span>` : ''}
          </div>
          <h4 style="font-size:0.9rem; color:var(--blue-deep); margin-bottom:4px;">${escHtml(set.title)}</h4>
          ${pass ? `<div style="font-size:0.75rem; color:#047857;">ทำไปแล้ว ${pass.maxAttempts - pass.remainingAttempts} ครั้ง • เหลือโควต้า <strong>${pass.remainingAttempts}/${pass.maxAttempts} ครั้ง</strong></div><div class="prog-track" style="height:7px;"><div class="prog-fill" style="width:${pctLeft}%; background:var(--green);"></div></div><div style="font-size:0.71rem; color:var(--gray-muted); margin-top:4px;">สิทธิ์จำให้อัตโนมัติถึง ${fmtThaiYMD(pass.expiryDate)} (${pass.daysLeft} วัน)</div>` : `<div style="font-size:0.75rem; color:var(--gray-muted);">ยังไม่ใส่รหัสหนังสือเล่มนี้ (ทดลองสอบได้ ${trialAttemptsLeft[set.id] ?? 0} ครั้ง)</div>`}
        </div>
        <div style="display:flex; gap:6px; margin-top:4px;">
          <button class="btn btn-sm ${pass ? 'btn-green' : 'btn-blue'}" style="flex:1;" onclick="openExamForSet('${set.id}')"><i data-lucide="play"></i> ${pass ? 'เริ่มทำข้อสอบเลย' : 'ทดลองทำข้อสอบ'}</button>
          <button class="btn btn-sm btn-outline" onclick="switchExamSubTab('stats', document.getElementById('examSubBtn_stats'))"><i data-lucide="history"></i> สถิติ (${hist.length})</button>
        </div>
      </div>`;
    }).join('') : '<div style="grid-column:1/-1; text-align:center; padding:24px; color:var(--gray-muted); border:1.5px dashed #cbd5e1; border-radius:12px;">ยังไม่มีชุดข้อสอบในคลังข้อสอบออนไลน์</div>';
  }

  if (!examSets.length) {
    examSetSelect.innerHTML = '<option value="">-- ยังไม่มีชุดข้อสอบ --</option>';
    if (document.getElementById('examQuotaNotice')) examQuotaNotice.innerHTML = '<div style="background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px; padding:10px; font-size:0.8rem; color:var(--gray-muted);">ยังไม่มีชุดข้อสอบในระบบ</div>';
    if (document.getElementById('examQuestionArea')) examQuestionArea.innerHTML = '<div style="text-align:center; padding:22px; color:var(--gray-muted);">ยังไม่มีข้อสอบให้ทำในขณะนี้</div>';
  } else {
    const curVal = examSetSelect.value || examSets[0].id;
    examSetSelect.innerHTML = examSets.map(s => {
      const pass = redeemedExamPasses.find(p => p.examSetId === s.id);
      return `<option value="${s.id}">${pass ? `[ปลดล็อกแล้ว • เหลือ ${pass.remainingAttempts}/${pass.maxAttempts} ครั้ง] ` : `[ทดลองเหลือ ${trialAttemptsLeft[s.id] ?? 0}/2 ครั้ง] `}${escHtml(s.title)}</option>`;
    }).join('');
    examSetSelect.value = curVal;
    updateExamQuotaBanner();
    if (!currentExamQuestions.length) loadExamSet();
  }

  // Personal Stats KPIs + SVG Trend Chart + Expandable Past Review (NO Peer Scoreboard!)
  const totalTaken = stuExamHistory.length;
  const avgPct = totalTaken ? Math.round(stuExamHistory.reduce((a, b) => a + b.pct, 0) / totalTaken) : 0;
  const bestPct = totalTaken ? Math.max(...stuExamHistory.map(h => h.pct)) : 0;
  const unlockedCnt = redeemedExamPasses.length;
  if (document.getElementById('stuExamStatsKpis')) {
    stuExamStatsKpis.innerHTML = `
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">หนังสือที่ปลดล็อกแล้ว</div><div style="font-size:1.5rem; font-weight:700; color:var(--green);">${unlockedCnt} เล่ม</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">จำนวนครั้งที่สอบทั้งหมด</div><div style="font-size:1.5rem; font-weight:700; color:var(--blue-deep);">${totalTaken} ครั้ง</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">คะแนนเฉลี่ยส่วนตัว</div><div style="font-size:1.5rem; font-weight:700; color:var(--orange);">${avgPct}%</div></div></div>
      <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">คะแนนสูงสุดที่ทำได้</div><div style="font-size:1.5rem; font-weight:700; color:var(--green);">${bestPct}%</div></div></div>`;
  }
  if (document.getElementById('stuExamTrendSvg')) {
    const revHist = [...stuExamHistory].reverse().slice(-7);
    if (!revHist.length) {
      stuExamTrendSvg.innerHTML = '<div style="padding:20px; text-align:center; color:var(--gray-muted); font-size:0.82rem;">เริ่มทำข้อสอบเพื่อดูกราฟพัฒนาการของคุณ</div>';
    } else {
      const stepX = revHist.length > 1 ? 340 / (revHist.length - 1) : 0;
      const pts = revHist.map((h, i) => ({ x: 45 + i * stepX, y: 155 - Math.round((h.pct / 100) * 115), h }));
      const poly = pts.map(p => `${p.x},${p.y}`).join(' ');
      stuExamTrendSvg.innerHTML = `<svg viewBox="0 0 430 190" style="width:100%; height:auto; display:block;">
        <line x1="35" y1="40" x2="405" y2="40" stroke="#e8e9f2" stroke-dasharray="4 4"/><text x="30" y="44" text-anchor="end" font-size="9.5" fill="#777">100%</text>
        <line x1="35" y1="98" x2="405" y2="98" stroke="#e8e9f2" stroke-dasharray="4 4"/><text x="30" y="102" text-anchor="end" font-size="9.5" fill="#777">50%</text>
        <line x1="35" y1="155" x2="405" y2="155" stroke="#8d89aa" stroke-width="1.5"/><text x="30" y="159" text-anchor="end" font-size="9.5" fill="#777">0%</text>
        ${pts.length > 1 ? `<polyline fill="none" stroke="#059669" stroke-width="3" points="${poly}"/>` : ''}
        ${pts.map((p, idx) => `<circle cx="${p.x}" cy="${p.y}" r="6" fill="#059669" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065f46">${p.h.pct}%</text><text x="${p.x}" y="174" text-anchor="middle" font-size="9.5" fill="#555">ครั้งที่ ${idx + 1}</text>`).join('')}
      </svg>`;
    }
  }

  stuExamHistoryList.innerHTML = stuExamHistory.length ? stuExamHistory.map((h, idx) => `<div style="border:1px solid #e6e7ef; border-radius:11px; padding:10px 12px; font-size:0.81rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fff;">
    <div><strong>${escHtml(h.setTitle)}</strong><div style="font-size:0.74rem; color:var(--gray-muted);">${fmtThaiYMD(h.date)} • ${escHtml(h.mode)}</div></div>
    <div style="display:flex; align-items:center; gap:6px;">
      <span class="badge ${h.pct >= 75 ? 'b-green' : 'b-orange'}">${h.score}/${h.total} (${h.pct}%)</span>
      <button class="btn btn-sm btn-outline" onclick="openExamAttemptReview(${idx})"><i data-lucide="eye"></i> ทบทวนเฉลย</button>
    </div>
  </div>`).join('') : '<div style="font-size:0.82rem; color:var(--gray-muted);">ยังไม่มีประวัติการทำข้อสอบ</div>';
  refreshIcons();
}

function openExamAttemptReview(idx) {
  const h = stuExamHistory[idx]; if (!h) return;
  earTitle.textContent = `ทบทวนเฉลย: ${h.setTitle} (${h.score}/${h.total} คะแนน • ${h.pct}%)`;
  const details = h.details || [];
  earBody.innerHTML = details.length ? details.map((q, qi) => {
    const ok = q.chosen === q.ans;
    return `<div style="border:1px solid ${ok ? '#a7f3d0' : '#fecaca'}; background:${ok ? '#f7fdfb' : '#fff8f8'}; border-radius:12px; padding:12px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;"><strong style="font-size:0.86rem; color:var(--blue-deep);">ข้อ ${qi + 1}. ${escHtml(q.q)}</strong><span class="badge ${ok ? 'b-green' : 'b-red'}">${ok ? 'ตอบถูก' : 'ตอบผิด'}</span></div>
      ${q.img ? `<div style="margin:6px 0 8px;"><img src="${q.img}" onclick="openExamImgZoom(this.src)" style="max-width:340px; max-height:170px; border-radius:10px; border:1px solid #d1d5db; cursor:zoom-in; background:#fff;"/></div>` : ''}
      <div style="font-size:0.8rem; margin-bottom:4px;">คำตอบที่เลือก: <strong>${q.chosen !== undefined ? escHtml(q.opts[q.chosen]) : 'ไม่ได้เลือก'}</strong> • เฉลย: <strong style="color:var(--green);">${escHtml(q.opts[q.ans])}</strong></div>
      <div style="font-size:0.77rem; color:var(--blue-deep); background:#fff; padding:7px 9px; border-radius:8px; border:1px solid #e6e7ef;"><strong>คำอธิบาย:</strong> ${escHtml(q.exp)}</div>
    </div>`;
  }).join('') : '<div style="color:var(--gray-muted);">ไม่มีรายละเอียดข้อย้อนหลังสำหรับรายการนี้</div>';
  examAttemptReviewModal.classList.add('open');
  refreshIcons();
}

function updateExamQuotaBanner() {
  if (!examSets.length) return;
  const setId = examSetSelect.value || examSets[0].id;
  const pass = redeemedExamPasses.find(p => p.examSetId === setId);
  const rem = pass ? pass.remainingAttempts : (trialAttemptsLeft[setId] ?? 0);
  const max = pass ? pass.maxAttempts : 2;
  examQuotaNotice.innerHTML = rem > 0
    ? `<div style="background:${pass ? 'var(--green-bg)' : 'var(--yellow-bg)'}; border:1px solid ${pass ? '#6ee7b7' : 'var(--yellow)'}; border-radius:10px; padding:8px 11px; font-size:0.79rem; color:${pass ? '#065f46' : '#92400e'};"><strong>โควต้าทำข้อสอบชุดนี้:</strong> คงเหลือ <strong>${rem} / ${max} ครั้ง</strong> ${pass ? `(ปลดล็อกถาวรถึง ${fmtThaiYMD(pass.expiryDate)} • ไม่ต้องใส่รหัสซ้ำ)` : '(โหมดทดลอง • ใส่รหัสหนังสือเพื่อเปิดโควต้า 10 ครั้ง / 3 เดือน)'}</div>`
    : `<div style="background:var(--red-bg); border:1.5px solid var(--red); border-radius:10px; padding:8px 11px; font-size:0.79rem; color:var(--red);"><strong>ใช้โควต้าครบแล้ว (0/${max} ครั้ง)</strong> กรุณากรอกรหัสหนังสือเล่มใหม่เพื่อเพิ่มโควต้าทำข้อสอบ</div>`;
}

function renderExamActiveBookBanner(set) {
  const box = document.getElementById('examActiveBookBanner');
  if (!box || !set) return;
  const book = (typeof shopBooks !== 'undefined' ? shopBooks : []).find((b) => b.id === set.bookId) || { name: set.title, img: makeCover(set.title.slice(0, 14), 'คลังข้อสอบ', '#39345c', '#d77e00'), totalPages: 90 };
  const accentMap = { EX_P6_MATH: '#059669', EX_OCSC: '#d03113', EX_SCI: '#d77e00' };
  const bgMap = { EX_P6_MATH: 'linear-gradient(135deg,#ecfdf5,#ffffff)', EX_OCSC: 'linear-gradient(135deg,#fef2f2,#ffffff)', EX_SCI: 'linear-gradient(135deg,#fff7ed,#ffffff)' };
  const accent = accentMap[set.id] || '#39345c';
  const bg = bgMap[set.id] || 'linear-gradient(135deg,#eef2ff,#ffffff)';
  const imgCnt = (set.questions || []).filter((q) => q.img).length;
  box.innerHTML = `
    <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; padding:14px 16px; border-radius:16px; border:2px solid ${accent}44; border-left:6px solid ${accent}; background:${bg}; box-shadow:0 4px 14px rgba(57,52,92,0.06);">
      <img src="${book.img}" alt="${escHtml(book.name)}" style="width:76px; height:96px; object-fit:cover; border-radius:10px; border:2px solid #fff; box-shadow:0 4px 12px rgba(0,0,0,0.14); flex-shrink:0;" />
      <div style="flex:1; min-width:220px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:4px;">
          <span class="badge" style="background:${accent}; color:#fff;">กำลังทำข้อสอบเล่มนี้</span>
          <span class="badge b-blue">${escHtml(examTypeSelect.value)}</span>
          <span class="badge b-gray">${(set.questions || []).length} ข้อ${imgCnt ? ` • มีรูปภาพประกอบ ${imgCnt} ข้อ` : ''}</span>
        </div>
        <div style="font-size:1.05rem; font-weight:800; color:var(--blue-deep); line-height:1.3;">${escHtml(book.name)}</div>
        <div style="font-size:0.8rem; color:var(--gray-mid); margin-top:3px;">ชุดข้อสอบ: <strong>${escHtml(set.title)}</strong></div>
      </div>
    </div>`;
}

function openExamImgZoom(src) {
  const modal = document.getElementById('examImgZoomModal');
  const img = document.getElementById('examImgZoomTarget');
  if (modal && img) { img.src = src; modal.classList.add('open'); }
}

// ==================== 30-MINUTE COUNTDOWN EXAM TIMER (WITH PAUSE / RESUME) ====================
const EXAM_DEFAULT_DURATION_SEC = 30 * 60;
let examTimerTotalSec = EXAM_DEFAULT_DURATION_SEC;
let examTimerLeftSec = EXAM_DEFAULT_DURATION_SEC;
let examTimerInterval = null;
let examTimerPaused = false;
let examTimerSubmitted = false;

function stopExamCountdownTimer() {
  if (examTimerInterval) {
    clearInterval(examTimerInterval);
    examTimerInterval = null;
  }
}

function updateExamCountdownUI() {
  const clockEl = document.getElementById('examTimerClock');
  const progEl = document.getElementById('examTimerProgFill');
  const badgeEl = document.getElementById('examTimerStatusBadge');
  const pauseBtn = document.getElementById('btnExamPauseToggle');
  const pauseOverlay = document.getElementById('examPausedOverlay');
  const pauseClockText = document.getElementById('examPausedClockText');
  const barEl = document.getElementById('examCountdownBar');

  const timeStr = fmtSec(examTimerLeftSec);
  const pct = examTimerTotalSec > 0 ? Math.max(0, Math.min(100, (examTimerLeftSec / examTimerTotalSec) * 100)) : 0;

  if (clockEl) {
    clockEl.textContent = timeStr;
    clockEl.style.color = examTimerSubmitted
      ? '#86efac'
      : (examTimerLeftSec <= 300 ? '#fca5a5' : (examTimerLeftSec <= 600 ? '#fdba74' : '#fef08a'));
  }
  if (progEl) {
    progEl.style.width = pct + '%';
    progEl.style.background = examTimerLeftSec <= 300
      ? 'linear-gradient(90deg,#ef4444,#f87171)'
      : (examTimerLeftSec <= 600 ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : 'linear-gradient(90deg,#10b981,#34d399)');
  }
  if (barEl) {
    barEl.style.borderColor = examTimerLeftSec <= 300 && !examTimerSubmitted ? '#f87171' : 'rgba(254,209,144,0.35)';
  }
  if (badgeEl) {
    if (examTimerSubmitted) {
      badgeEl.className = 'badge b-blue';
      badgeEl.textContent = '✓ ส่งคำตอบแล้ว';
    } else if (examTimerPaused) {
      badgeEl.className = 'badge b-yellow';
      badgeEl.textContent = '⏸ หยุดพักชั่วคราว';
    } else if (examTimerLeftSec <= 300) {
      badgeEl.className = 'badge b-red';
      badgeEl.textContent = '⚠ เหลือเวลาไม่ถึง 5 นาที!';
    } else {
      badgeEl.className = 'badge b-green';
      badgeEl.textContent = 'กำลังจับเวลา';
    }
  }
  if (pauseBtn) {
    pauseBtn.disabled = examTimerSubmitted;
    pauseBtn.style.opacity = examTimerSubmitted ? '0.55' : '1';
    pauseBtn.className = 'btn btn-sm ' + (examTimerPaused ? 'btn-green' : 'btn-yellow');
    pauseBtn.innerHTML = examTimerPaused
      ? '<i data-lucide="play"></i> ทำข้อสอบต่อ'
      : '<i data-lucide="pause"></i> พักเวลา';
  }
  if (pauseOverlay) {
    pauseOverlay.style.display = (examTimerPaused && !examTimerSubmitted) ? 'flex' : 'none';
  }
  if (pauseClockText) {
    pauseClockText.textContent = `เวลาคงเหลือหยุดอยู่ที่ ${timeStr} นาที • ระบบซ่อนข้อสอบไว้ชั่วคราวระหว่างพัก`;
  }
  refreshIcons();
}

function startExamCountdownTimer(totalSec) {
  stopExamCountdownTimer();
  examTimerTotalSec = Math.max(60, Number(totalSec || EXAM_DEFAULT_DURATION_SEC));
  examTimerLeftSec = examTimerTotalSec;
  examTimerPaused = false;
  examTimerSubmitted = false;
  updateExamCountdownUI();

  // Tick only when exam room is visible
  examTimerInterval = setInterval(() => {
    const roomEl = document.getElementById('examSub_room');
    const stuView = document.getElementById('stu_exam');
    if (!roomEl || roomEl.style.display === 'none' || !stuView || stuView.style.display === 'none') return;
    if (examTimerPaused || examTimerSubmitted) return;
    if (examTimerLeftSec > 0) {
      examTimerLeftSec--;
      updateExamCountdownUI();
      if (examTimerLeftSec === 300) {
        showToast('⚠ เหลือเวลาทำข้อสอบอีก 5 นาทีสุดท้าย!');
      }
      if (examTimerLeftSec === 0) {
        stopExamCountdownTimer();
        showToast('⏰ หมดเวลาทำข้อสอบ 30 นาทีแล้ว! ระบบส่งคำตอบให้อัตโนมัติ');
        submitOnlineExam(true);
      }
    }
  }, 1000);
}

function toggleExamTimerPause() {
  if (examTimerSubmitted) return;
  examTimerPaused = !examTimerPaused;
  updateExamCountdownUI();
  showToast(examTimerPaused ? `⏸ หยุดพักเวลาทำข้อสอบชั่วคราวไว้ที่ ${fmtSec(examTimerLeftSec)}` : `▶ เริ่มจับเวลาทำข้อสอบต่อ (${fmtSec(examTimerLeftSec)})`);
}

function resetExamTimerOnly() {
  if (examTimerSubmitted) {
    loadExamSet(false);
    return;
  }
  startExamCountdownTimer(EXAM_DEFAULT_DURATION_SEC);
  showToast('รีเซ็ตนาฬิกาจับเวลาเป็น 30:00 นาทีเรียบร้อย');
}

function loadExamSet(shuffle) {
  const set = examSets.find(s => s.id === examSetSelect.value) || examSets[0];
  if (!set) return;
  currentExamQuestions = set.questions.map(q => ({ ...q }));
  if (shuffle) currentExamQuestions.sort(() => Math.random() - 0.5);
  currentExamAnswers = {}; examResultBox.style.display = 'none';
  examModeBadge.textContent = `${examTypeSelect.value} • ${currentExamQuestions.length} ข้อ • 30 นาที`;
  renderExamActiveBookBanner(set);
  updateExamQuotaBanner();
  renderExamQuestions(false);
  startExamCountdownTimer(EXAM_DEFAULT_DURATION_SEC);
}
function scrollToExamQ(qi) {
  const el = document.getElementById('examQ_' + qi);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function renderExamQuestions(showSolutions) {
  if (document.getElementById('examProgressDots')) {
    const ansCnt = Object.keys(currentExamAnswers).length;
    examProgressDots.innerHTML = `<span style="font-size:0.77rem; color:var(--gray-muted); margin-right:4px;">ความคืบหน้า (${ansCnt}/${currentExamQuestions.length} ข้อ):</span>` + currentExamQuestions.map((q, qi) => {
      let cls = 'exam-q-dot';
      if (showSolutions) cls += (currentExamAnswers[qi] === q.ans ? ' correct' : ' wrong');
      else if (currentExamAnswers[qi] !== undefined) cls += ' answered';
      return `<button type="button" class="${cls}" onclick="scrollToExamQ(${qi})" title="ไปที่ข้อ ${qi + 1}">${qi + 1}</button>`;
    }).join('');
  }
  examQuestionArea.innerHTML = currentExamQuestions.map((q, qi) => `
    <div id="examQ_${qi}" style="border:1px solid #e6e7ef; border-radius:12px; padding:13px; margin-bottom:10px; background:#fff;">
      <div style="font-weight:600; font-size:0.87rem; margin-bottom:8px; color:var(--blue-deep);">ข้อ ${qi + 1}/${currentExamQuestions.length}. ${escHtml(q.q)}</div>
      ${q.img ? `<div style="margin:6px 0 10px; text-align:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:10px;"><img src="${q.img}" onclick="openExamImgZoom(this.src)" alt="รูปประกอบข้อ ${qi + 1}" style="max-width:100%; max-height:240px; border-radius:8px; cursor:zoom-in; object-fit:contain;" /><div style="font-size:0.7rem; color:var(--gray-muted); margin-top:4px;">คลิกที่รูปเพื่อขยายดูรายละเอียด</div></div>` : ''}
      ${q.opts.map((opt, oi) => {
        let cls = 'exam-opt';
        if (showSolutions) { if (oi === q.ans) cls += ' correct'; else if (currentExamAnswers[qi] === oi) cls += ' wrong'; }
        else if (currentExamAnswers[qi] === oi) cls += ' selected';
        return `<button type="button" class="${cls}" onclick="${showSolutions ? '' : `selectExamOpt(${qi},${oi})`}">${escHtml(opt)}</button>`;
      }).join('')}
      ${showSolutions ? `<div style="margin-top:6px; padding:8px 10px; border-radius:8px; background:var(--blue-bg); font-size:0.78rem; color:var(--blue-deep);"><strong>เฉลยละเอียด:</strong> ${escHtml(q.exp)}</div>` : ''}
    </div>`).join('');
}
function selectExamOpt(qi, oi) {
  if (examTimerPaused || examTimerSubmitted) return;
  currentExamAnswers[qi] = oi;
  renderExamQuestions(false);
}
function submitOnlineExam(isAutoTimeout) {
  if (examTimerSubmitted) return showToast('ส่งคำตอบชุดนี้ไปแล้ว กด "สุ่มข้อสอบใหม่" เพื่อทำรอบถัดไปครับ');
  const set = examSets.find(s => s.id === examSetSelect.value) || examSets[0];
  if (!set) return showToast('ยังไม่มีชุดข้อสอบในระบบ');
  const pass = redeemedExamPasses.find(p => p.examSetId === set.id);
  const rem = pass ? pass.remainingAttempts : (trialAttemptsLeft[set.id] ?? 0);
  if (rem <= 0) return showToast('โควต้าทำข้อสอบชุดนี้หมดแล้ว กรุณากรอกรหัสหนังสือเพื่อเปิดโควต้าเพิ่ม');
  if (pass) pass.remainingAttempts--; else trialAttemptsLeft[set.id] = Math.max(0, rem - 1);

  stopExamCountdownTimer();
  examTimerPaused = false;
  examTimerSubmitted = true;
  const timeUsedSec = Math.max(1, examTimerTotalSec - examTimerLeftSec);
  updateExamCountdownUI();

  let correct = 0;
  const details = currentExamQuestions.map((q, qi) => {
    if (currentExamAnswers[qi] === q.ans) correct++;
    return { ...q, chosen: currentExamAnswers[qi] };
  });
  const total = currentExamQuestions.length, pct = Math.round(correct / total * 100);
  renderExamQuestions(true);
  examResultBox.style.display = 'block';
  examResultBox.innerHTML = `<div style="background:${pct >= 75 ? 'var(--green-bg)' : 'var(--orange-bg)'}; border:1.5px solid ${pct >= 75 ? '#6ee7b7' : 'var(--yellow)'}; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
    <div>
      <strong style="font-size:0.95rem; color:${pct >= 75 ? '#065f46' : '#9a3412'};">ผลคะแนนของคุณ (${escHtml(examTypeSelect.value)}): ได้ ${correct} / ${total} คะแนน (${pct}%)${isAutoTimeout ? ' • หมดเวลาอัตโนมัติ' : ''}</strong>
      <div style="font-size:0.79rem; margin-top:3px;">ใช้เวลาทำข้อสอบ: <strong>${fmtSec(timeUsedSec)} / 30:00 นาที</strong> • บันทึกผลพร้อมเฉลยย้อนหลังลงในแท็บสถิติส่วนตัวแล้ว (หักโควต้า 1 ครั้ง)</div>
    </div>
    <button class="btn btn-sm btn-green" onclick="switchExamSubTab('stats', document.getElementById('examSubBtn_stats'))"><i data-lucide="trending-up"></i> ดูกราฟสถิติของฉัน</button>
  </div>`;
  stuExamHistory.unshift({ id: 'EXH' + Date.now(), date: nowStamp().slice(0, 10), setId: set.id, setTitle: set.title, mode: `${examTypeSelect.value} (${fmtSec(timeUsedSec)})`, score: correct, total, pct, timeUsedSec, details });
  renderStudentPortal();
  showToast(`ตรวจข้อสอบแล้ว! ได้ ${correct}/${total} คะแนน (${pct}%) • ใช้เวลา ${fmtSec(timeUsedSec)} นาที`);
}
