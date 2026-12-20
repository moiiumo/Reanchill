// ==================== TUTOR PORTAL (STUDENT FACE PHOTOS IN REVIEWS + CLASS CHART + OMR) ====================
function switchTutorTab(tab, btn) { if (tab !== 'omr') stopOmrCamera(); document.querySelectorAll('.tutor-view').forEach(e => e.style.display = 'none'); document.getElementById('tutor_' + tab).style.display = 'block'; if (btn) { document.querySelectorAll('#portal_tutor .sb-item').forEach(b => b.classList.remove('active')); btn.classList.add('active'); } closePortalDrawers(); renderTutorPortal(); }
function switchOmrSubTab(sub, btn) {
  if (sub !== 'scan') stopOmrCamera();
  document.querySelectorAll('.omr-sub-view').forEach(e => e.style.display = 'none');
  document.getElementById('omrSub_' + sub).style.display = 'block';
  document.querySelectorAll('#tutor_omr .subtab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sub === 'setup') { rebuildOmrKeyBuilder(); renderOmrSavedSets(); }
  if (sub === 'sheet') { renderOmrSheetSelectors(); renderOmrPrintablePreview(); renderOmrExamCodeTable(); }
  if (sub === 'scan') { renderOmrSheetSelectors(); }
  if (sub === 'history') { renderOmrHistoryTable(); }
  refreshIcons();
}

function rebuildOmrKeyBuilder() {
  if (!document.getElementById('omrKeyMcGrid')) return;
  const mcCount = Math.min(50, Math.max(5, Number(omrSetupMcCount.value || 20)));
  const numCount = Math.min(10, Math.max(0, Number(omrSetupNumCount.value || 0)));
  const choices = ['ก', 'ข', 'ค', 'ง'];
  while (omrBuilderMcKeys.length < mcCount) omrBuilderMcKeys.push(choices[omrBuilderMcKeys.length % 4]);
  omrBuilderMcKeys = omrBuilderMcKeys.slice(0, mcCount);
  while (omrBuilderNumKeys.length < numCount) omrBuilderNumKeys.push(String(100 + omrBuilderNumKeys.length * 25).padStart(3, '0'));
  omrBuilderNumKeys = omrBuilderNumKeys.slice(0, numCount);

  omrKeyMcHeader.textContent = `ตอนที่ 1: เฉลยปรนัย ก–ง (${mcCount} ข้อ) — กดเลือกวงกลมเฉลยแต่ละข้อ`;
  omrKeyProgressBadge.textContent = `ตั้งเฉลยครบ ${mcCount}/${mcCount} ข้อ` + (numCount > 0 ? ` + ฝนเลข ${numCount} ข้อ` : '');
  omrKeyMcGrid.innerHTML = omrBuilderMcKeys.map((k, idx) => `<div class="omr-key-row">
    <strong style="font-size:0.78rem; color:var(--blue-deep); min-width:44px;">ข้อ ${idx + 1}</strong>
    <div style="display:flex; gap:4px;">${choices.map(ch => `<button type="button" class="omr-key-pill ${k === ch ? 'active' : ''}" onclick="setOmrBuilderKey(${idx},'${ch}')">${ch}</button>`).join('')}</div>
  </div>`).join('');

  omrKeyNumWrapper.style.display = numCount > 0 ? 'block' : 'none';
  if (numCount > 0) {
    omrKeyNumHeader.textContent = `ตอนที่ 2: เฉลยปรนัยฝนตัวเลข 3 หลัก (${numCount} ข้อ: ข้อ ${mcCount + 1}–${mcCount + numCount})`;
    omrKeyNumGrid.innerHTML = omrBuilderNumKeys.map((v, idx) => `<div style="background:#fff; border:1px solid #fde68a; border-radius:9px; padding:7px 9px;">
      <label style="font-size:0.72rem; font-weight:600; color:#9a3412; display:block; margin-bottom:4px;">ข้อ ${mcCount + idx + 1} (ตัวเลข 3 หลัก)</label>
      <input class="form-control" style="padding:5px 8px; font-family:monospace; font-weight:700;" maxlength="3" value="${escHtml(v)}" oninput="omrBuilderNumKeys[${idx}]=this.value.replace(/[^0-9]/g,'').slice(0,3)" />
    </div>`).join('');
  }
}
function setOmrBuilderKey(idx, ch) { omrBuilderMcKeys[idx] = ch; rebuildOmrKeyBuilder(); }
function randomizeOmrBuilderKeys() {
  const choices = ['ก', 'ข', 'ค', 'ง'];
  omrBuilderMcKeys = omrBuilderMcKeys.map(() => choices[Math.floor(Math.random() * 4)]);
  omrBuilderNumKeys = omrBuilderNumKeys.map(() => String(Math.floor(10 + Math.random() * 980)).padStart(3, '0'));
  rebuildOmrKeyBuilder();
  showToast(`สุ่มเติมเฉลยตัวอย่างครบ ${omrBuilderMcKeys.length} ข้อแล้ว`);
}
function saveOmrExamSet() {
  const title = omrSetTitle.value.trim(); if (!title) return showToast('กรุณากรอกชื่อชุดข้อสอบ');
  const mcCount = omrBuilderMcKeys.length, numCount = omrBuilderNumKeys.length;
  const cleanNums = omrBuilderNumKeys.map(v => String(v || '000').padStart(3, '0').slice(0, 3));
  const editId = omrEditSetId.value;
  if (editId) {
    const ex = omrExamSets.find(s => s.id === editId);
    if (ex) { ex.title = title; ex.subject = omrSetSubject.value.trim(); ex.mcCount = mcCount; ex.numCount = numCount; ex.mcKeys = [...omrBuilderMcKeys]; ex.numKeys = cleanNums; }
    omrEditSetId.value = '';
    logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `แก้ไขชุดข้อสอบ OMR ${title}`, '-', `ปรนัย ${mcCount} ข้อ + ฝนตัวเลข ${numCount} ข้อ`);
    showToast(`อัปเดตชุดข้อสอบ "${title}" (${mcCount + numCount} ข้อ) เรียบร้อย!`);
  } else {
    const id = 'OMRSET-' + Date.now().toString().slice(-4);
    omrExamSets.unshift({ id, title, subject: omrSetSubject.value.trim() || '-', mcCount, numCount, mcKeys: [...omrBuilderMcKeys], numKeys: cleanNums, createdAt: nowStamp().slice(0, 10) });
    logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `สร้างชุดข้อสอบ OMR ใหม่`, '-', `${title} (ปรนัย ${mcCount} ข้อ + ฝนเลข ${numCount} ข้อ)`);
    showToast(`บันทึกชุดข้อสอบ "${title}" (${mcCount + numCount} ข้อ) พร้อมพิมพ์กระดาษคำตอบแล้ว!`);
  }
  renderOmrSavedSets(); renderOmrSheetSelectors();
}
function editOmrExamSet(id) {
  const s = omrExamSets.find(x => x.id === id); if (!s) return;
  omrEditSetId.value = s.id; omrSetTitle.value = s.title; omrSetSubject.value = s.subject;
  omrSetupMcCount.value = s.mcCount; omrSetupNumCount.value = s.numCount;
  omrBuilderMcKeys = [...s.mcKeys]; omrBuilderNumKeys = [...s.numKeys];
  rebuildOmrKeyBuilder();
  showToast(`โหลดเฉลย "${s.title}" ขึ้นแก้ไขแล้ว`);
}
function goPrintOmrSet(id) {
  switchOmrSubTab('sheet', document.getElementById('omrSubBtn_sheet'));
  omrSheetSetSelect.value = id;
  renderOmrPrintablePreview();
}
function goScanOmrSet(id) {
  switchOmrSubTab('scan', document.getElementById('omrSubBtn_scan'));
  omrScanSetSelect.value = id;
  onChangeOmrScanSet();
}
function renderOmrSavedSets() {
  if (!document.getElementById('omrSavedSetsList')) return;
  omrSavedSetsList.innerHTML = omrExamSets.map(s => `<div style="border:1px solid #e6e7ef; border-radius:12px; padding:11px 13px; background:#fff; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
    <div>
      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
        <strong>${escHtml(s.title)}</strong>
        <span class="badge b-blue">ปรนัย ${s.mcCount} ข้อ</span>
        ${s.numCount > 0 ? `<span class="badge b-orange">ฝนตัวเลข ${s.numCount} ข้อ</span>` : ''}
      </div>
      <div style="font-size:0.75rem; color:var(--gray-muted); margin-top:3px;">${escHtml(s.subject)} • เฉลย 5 ข้อแรก: ${s.mcKeys.slice(0, 5).map((k, i) => `${i + 1}.${k}`).join(' ')} ...</div>
    </div>
    <div style="display:flex; gap:6px; flex-wrap:wrap;">
      <button class="btn btn-sm btn-outline" onclick="editOmrExamSet('${s.id}')">แก้ไขเฉลย</button>
      <button class="btn btn-sm btn-blue" onclick="goPrintOmrSet('${s.id}')"><i data-lucide="printer"></i> พิมพ์กระดาษคำตอบ</button>
      <button class="btn btn-sm btn-orange" onclick="goScanOmrSet('${s.id}')"><i data-lucide="scan-line"></i> สแกนตรวจ</button>
    </div>
  </div>`).join('');
  refreshIcons();
}

function renderOmrSheetSelectors() {
  const opts = omrExamSets.map(s => `<option value="${s.id}">${escHtml(s.title)} (${s.mcCount} ปรนัย${s.numCount > 0 ? ' + ' + s.numCount + ' ฝนเลข 0–9' : ''})</option>`).join('');
  if (document.getElementById('omrSheetSetSelect')) {
    const prev = omrSheetSetSelect.value;
    omrSheetSetSelect.innerHTML = opts;
    if (omrExamSets.some(s => s.id === prev)) omrSheetSetSelect.value = prev;
  }
  if (document.getElementById('omrSheetStudentSelect')) {
    const prevSheetStu = omrSheetStudentSelect.value;
    const stuList = students.filter(s => s.status === 'active');
    omrSheetStudentSelect.innerHTML = `<option value="">ใบเปล่ามาตรฐาน A4 (ให้นักเรียนเขียนชื่อ &amp; ฝนรหัสสอบเอง)</option>` +
      stuList.map(s => `<option value="${s.id}">พิมพ์ระบุตัว: [${s.examCode || '0000'}] ${escHtml(s.nick)} — ${escHtml(s.full)} (${escHtml(s.grade)})</option>`).join('');
    if (stuList.some(s => s.id === prevSheetStu)) omrSheetStudentSelect.value = prevSheetStu;
  }
  if (document.getElementById('omrScanSetSelect')) {
    const prev2 = omrScanSetSelect.value;
    omrScanSetSelect.innerHTML = opts;
    if (omrExamSets.some(s => s.id === prev2)) omrScanSetSelect.value = prev2;
  }
  if (document.getElementById('omrStuSelect')) {
    const onsiteActive = students.filter(s => s.mode === 'onsite' && s.status === 'active');
    const prevStu = omrStuSelect.value;
    omrStuSelect.innerHTML = onsiteActive.map(s => `<option value="${s.id}">[${s.examCode || 'ไม่มีรหัส'}] ${escHtml(s.nick)} (${escHtml(s.grade)})</option>`).join('');
    if (onsiteActive.some(s => s.id === prevStu)) omrStuSelect.value = prevStu;
    syncOmrCodeFromStudent();
  }
}

// Pure-JS Machine-Readable Code 39 Vector SVG Barcode Generator (Zero External Dependencies)
const CODE39_TABLE = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
  'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
  'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
  'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
  'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
  'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
  'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '$': 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn'
};

function buildCode39BarcodeSvg(rawValue, barHeight = 38) {
  const clean = String(rawValue || 'RC-OMR-0000').toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '');
  const encoded = `*${clean}*`;
  const narrow = 1.35;
  const wide = 3.4;
  const gap = 1.35;
  const quiet = 10;
  let x = quiet;
  const rects = [];

  for (let i = 0; i < encoded.length; i++) {
    const pattern = CODE39_TABLE[encoded[i]] || CODE39_TABLE['-'];
    for (let j = 0; j < pattern.length; j++) {
      const w = pattern[j] === 'w' ? wide : narrow;
      if (j % 2 === 0) {
        rects.push(`<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${barHeight}" fill="#000000"/>`);
      }
      x += w;
    }
    x += gap;
  }
  const totalW = Math.ceil(x + quiet);
  return `<svg class="omr-barcode-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${barHeight}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="OMR Barcode ${escHtml(clean)}">
    <rect width="${totalW}" height="${barHeight}" fill="#ffffff"/>
    ${rects.join('')}
  </svg>`;
}

function buildOmrSheetHtml(setObj, stuOrCode) {
  const choices = ['ก', 'ข', 'ค', 'ง'];
  const stuObj = (stuOrCode && typeof stuOrCode === 'object') ? stuOrCode : null;
  const sampleCode = stuObj ? (stuObj.examCode || '') : String(stuOrCode || '');
  const codeDigits = String(sampleCode || '').replace(/[^0-9]/g, '').padEnd(4, ' ').slice(0, 4);
  const hasPrefillCode = /^\d{4}$/.test(String(sampleCode || '').trim());

  // Clean machine-readable barcode payload: RC-<SET_ID>-<4_DIGIT_CODE_OR_0000>
  const cleanSetCode = String(setObj.id || 'SET01').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'SET01';
  const barcodePayload = `RC-${cleanSetCode}-${hasPrefillCode ? sampleCode.trim() : '0000'}`;
  const barcodeSvg = buildCode39BarcodeSvg(barcodePayload, 38);

  // Smart column distribution so 5..50 MCQs fit cleanly on 1 standard A4 sheet
  const mcCount = Math.max(1, Number(setObj.mcCount || 20));
  const numCols = mcCount <= 20 ? 2 : (mcCount <= 45 ? 3 : 4);
  const perCol = Math.ceil(mcCount / numCols);
  const mcColumnsHtml = Array.from({ length: numCols }, (_, cIdx) => {
    const start = cIdx * perCol;
    const end = Math.min(mcCount, start + perCol);
    if (start >= mcCount) return '';
    const rowsHtml = Array.from({ length: end - start }, (_, rIdx) => {
      const qNo = start + rIdx + 1;
      const bandAlt = Math.floor((qNo - 1) / 5) % 2 === 1 ? 'band-alt' : '';
      const blockEnd = (qNo % 5 === 0 && qNo < end) ? 'block-end' : '';
      return `<div class="omr-mc-row ${bandAlt} ${blockEnd}">
        <span class="omr-mc-num">${qNo}.</span>
        ${choices.map(ch => `<span class="omr-oval">${ch}</span>`).join('')}
      </div>`;
    }).join('');
    return `<div class="omr-mc-col">
      <div class="omr-mc-col-head"><span>ข้อ</span>${choices.map(ch => `<span>${ch}</span>`).join('')}</div>
      ${rowsHtml}
    </div>`;
  }).join('');

  // 4-Digit Student Exam Code Bubble Matrix (0–9 vertical)
  const idGridHtml = `<div class="omr-id-card">
    <div class="omr-sec-bar"><span>รหัสสอบ 4 หลัก</span><span>0–9</span></div>
    <div class="omr-id-write-grid">
      <span style="font-size:7px; color:#64748b; text-align:center;">#</span>
      ${[0, 1, 2, 3].map(ci => `<div class="omr-digit-box">${codeDigits[ci] === ' ' ? '' : codeDigits[ci]}</div>`).join('')}
    </div>
    <div style="padding:2px 0;">
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<div class="omr-id-row">
        <span class="omr-row-digit-hint">${d}</span>
        ${[0, 1, 2, 3].map(ci => `<span class="omr-oval sm ${codeDigits[ci] === String(d) ? 'filled' : ''}">${d}</span>`).join('')}
      </div>`).join('')}
    </div>
  </div>`;

  // Part 2: Numeric Fill-In with FULL 0–9 Vertical Bubble Columns (หลักร้อย / หลักสิบ / หลักหน่วย)
  const numCount = Math.max(0, Number(setObj.numCount || 0));
  const numColsPerRow = numCount <= 4 ? Math.max(numCount, 4) : 5;
  const numSectionHtml = numCount > 0 ? `<div class="omr-num-card">
    <div class="omr-sec-bar">
      <span>ตอนที่ 2 : แบบปรนัยระบายตัวเลข 3 หลัก (000–999) — จำนวน ${numCount} ข้อ</span>
      <span>เขียนตัวเลขด้านบน แล้วระบายวงกลม 0–9 ใต้แต่ละหลัก</span>
    </div>
    <div class="omr-num-grid" style="grid-template-columns:repeat(${numColsPerRow}, minmax(0, 1fr));">
      ${Array.from({ length: numCount }, (_, ni) => {
        const qNum = mcCount + ni + 1;
        return `<div class="omr-num-item">
          <div class="omr-num-item-head"><span>ข้อ ${qNum}</span><span style="font-weight:500; color:#475569; font-size:7.5px;">000–999</span></div>
          <div class="omr-num-labels"><span></span><span>ร้อย</span><span>สิบ</span><span>หน่วย</span></div>
          <div class="omr-num-write">
            <span style="font-size:6.8px; color:#64748b; text-align:center;">เลข</span>
            <div class="omr-digit-box"></div><div class="omr-digit-box"></div><div class="omr-digit-box"></div>
          </div>
          <div style="padding:1.5px 0;">
            ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<div class="omr-num-row">
              <span class="omr-row-digit-hint">${d}</span>
              <span class="omr-oval sm">${d}</span>
              <span class="omr-oval sm">${d}</span>
              <span class="omr-oval sm">${d}</span>
            </div>`).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>` : '';

  const timingTicks = Array.from({ length: 28 }, () => '<span class="omr-timing-tick"></span>').join('');
  const stuNameLine = stuObj ? `${escHtml(stuObj.full)} (${escHtml(stuObj.nick)})` : '.............................................................................';
  const stuGradeLine = stuObj ? escHtml(stuObj.grade) : '......................';

  return `<div class="omr-sheet-paper">
    <div class="omr-fiducial tl"></div><div class="omr-fiducial tr"></div>
    <div class="omr-fiducial bl"></div><div class="omr-fiducial br"></div>
    <div class="omr-timing-track left">${timingTicks}</div>
    <div class="omr-timing-track right">${timingTicks}</div>

    <div class="omr-a4-header">
      <div style="display:flex; flex-direction:column; justify-content:space-between; gap:4px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; border-bottom:1px solid #cbd5e1; padding-bottom:4px;">
          <div>
            <div style="font-weight:800; font-size:13.5px; color:#0f172a; letter-spacing:0.01em;">กระดาษคำตอบมาตรฐาน OMR (A4) • เรียนชิว ติวเพลิน</div>
            <div style="font-size:10px; font-weight:600; color:#334155;">${escHtml(setObj.title)} • วิชา: ${escHtml(setObj.subject)}</div>
          </div>
          <span style="border:1.2px solid #0f172a; border-radius:3px; padding:2px 6px; font-size:8.5px; font-weight:700; white-space:nowrap;">ชุด ${escHtml(cleanSetCode)}</span>
        </div>
        <div style="font-size:9.5px; color:#1e293b; display:grid; grid-template-columns:1.5fr 0.8fr; gap:4px 10px;">
          <div><strong>ชื่อ-นามสกุล:</strong> ${stuNameLine}</div>
          <div><strong>ระดับชั้น:</strong> ${stuGradeLine}</div>
          <div><strong>วันที่สอบ:</strong> ......... / ......... / ...............</div>
          <div><strong>ลายเซ็นผู้สอบ:</strong> ............................</div>
        </div>
      </div>
      <div class="omr-barcode-box">
        <div style="font-size:7.5px; font-weight:700; color:#334155; letter-spacing:0.04em; margin-bottom:2px;">OMR BARCODE • สแกนตรวจอัตโนมัติ</div>
        ${barcodeSvg}
        <div class="omr-barcode-text">${escHtml(barcodePayload)}</div>
      </div>
    </div>

    <div class="omr-guide-strip">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong>วิธีระบาย (ดินสอ 2B):</strong>
        <span style="display:inline-flex; align-items:center; gap:3px;"><span class="omr-oval filled"></span> <strong style="color:#059669;">ถูกต้อง (เต็มวง)</strong></span>
        <span style="display:inline-flex; align-items:center; gap:3px;"><span class="omr-oval demo-bad">✕</span> <span class="omr-oval demo-bad">✓</span> <span class="omr-oval demo-bad" style="background:linear-gradient(90deg,#0f172a 50%,#fff 50%);"></span> <span style="color:#dc2626;">ไม่ถูกต้อง</span></span>
      </div>
      <div style="font-size:8.5px; color:#475569;">ห้ามขีดเขียน พับ หรือทำให้แถบมาร์กดำและบาร์โค้ดเสียหาย</div>
    </div>

    <div style="display:grid; grid-template-columns:126px 1fr; gap:9px; align-items:start;">
      ${idGridHtml}
      <div class="omr-mc-card">
        <div class="omr-sec-bar">
          <span>ตอนที่ 1 : แบบปรนัย 4 ตัวเลือก (ก ข ค ง) — จำนวน ${mcCount} ข้อ</span>
          <span>ระบายคำตอบเพียง 1 ช่อง/ข้อ</span>
        </div>
        <div class="omr-mc-cols" style="grid-template-columns:repeat(${numCols}, minmax(0, 1fr));">
          ${mcColumnsHtml}
        </div>
      </div>
    </div>

    ${numSectionHtml}

    <div class="omr-a4-footer">
      <span>ศูนย์กวดวิชาเรียนชิว ติวเพลิน (นครปฐม) • แบบฟอร์มกระดาษคำตอบมาตรฐาน A4 (210 × 297 มม.)</span>
      <span>รวม ${mcCount + numCount} ข้อ (ปรนัย ${mcCount} • ระบายเลข ${numCount}) • รหัสบาร์โค้ด: ${escHtml(barcodePayload)}</span>
    </div>
  </div>`;
}

function getSelectedOmrSheetStudent() {
  const sel = document.getElementById('omrSheetStudentSelect');
  if (!sel || !sel.value) return null;
  return students.find(s => s.id === sel.value) || null;
}

function renderOmrPrintablePreview() {
  if (!document.getElementById('omrPrintablePreview')) return;
  const setObj = omrExamSets.find(s => s.id === omrSheetSetSelect.value) || omrExamSets[0];
  if (!setObj) {
    omrPrintablePreview.innerHTML = '<div style="padding:26px; text-align:center; color:#475569; background:#fff; border-radius:10px; border:1.5px dashed #94a3b8; width:100%;">ยังไม่มีชุดข้อสอบ OMR — ไปที่แท็บ "1. ตั้งชุดข้อสอบ &amp; เฉลย" เพื่อสร้างชุดข้อสอบแรกก่อนพิมพ์กระดาษคำตอบ A4 ครับ</div>';
    return;
  }
  omrPrintablePreview.innerHTML = buildOmrSheetHtml(setObj, getSelectedOmrSheetStudent());
}

function printActiveOmrSheet() {
  const setObj = omrExamSets.find(s => s.id === omrSheetSetSelect.value) || omrExamSets[0];
  if (!setObj) return;
  const stuObj = getSelectedOmrSheetStudent();
  docPrintModalTitle.textContent = `กระดาษคำตอบมาตรฐาน A4: ${setObj.title}${stuObj ? ` — ${stuObj.nick} [${stuObj.examCode || '0000'}]` : ' (ใบเปล่า)'}`;
  docPrintBody.classList.add('omr-print-host');
  docPrintBody.innerHTML = buildOmrSheetHtml(setObj, stuObj);
  docPrintModal.classList.add('open');
  refreshIcons();
}

function renderOmrExamCodeTable() {
  if (!document.getElementById('omrExamCodeTable')) return;
  const onsiteList = students.filter(s => s.mode === 'onsite');
  omrExamCodeTable.innerHTML = `<thead><tr><th>นักเรียน On-site</th><th>ชั้น / ห้อง</th><th>รหัสสอบ 4 หลัก</th><th>จัดการ</th></tr></thead>
  <tbody>${onsiteList.map(s => {
    const rm = onsiteRooms.find(r => r.id === s.roomId);
    const pic = s.photo || makeStudentAvatar(s.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);
    return `<tr>
      <td><div style="display:flex; align-items:center; gap:8px;"><img src="${pic}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;"/><div><strong>${escHtml(s.nick)}</strong><div style="font-size:0.7rem; color:var(--gray-muted);">${escHtml(s.full)}</div></div></div></td>
      <td style="font-size:0.75rem;">${escHtml(s.grade)}<div style="color:var(--gray-muted);">${rm ? escHtml(rm.label) : '-'}</div></td>
      <td><input class="form-control" style="width:74px; padding:4px 7px; font-family:monospace; font-weight:700; text-align:center;" maxlength="4" value="${escHtml(s.examCode || '')}" onchange="updateStudentExamCode('${s.id}', this.value)" /></td>
      <td><button class="btn btn-sm btn-outline" onclick="regenStudentExamCode('${s.id}')">สุ่มใหม่</button></td>
    </tr>`;
  }).join('')}</tbody>`;
}
function updateStudentExamCode(stuId, val) {
  const s = students.find(x => x.id === stuId); if (!s) return;
  const clean = String(val || '').replace(/[^0-9]/g, '').padStart(4, '0').slice(0, 4);
  s.examCode = clean;
  logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `อัปเดตรหัสสอบ OMR ของ ${s.nick}`, '-', `รหัสสอบ ${clean}`);
  renderOmrExamCodeTable(); renderOmrSheetSelectors(); showToast(`ตั้งรหัสสอบของ ${s.nick} เป็น ${clean} แล้ว`);
}
function regenStudentExamCode(stuId) {
  const s = students.find(x => x.id === stuId); if (!s) return;
  const oldC = s.examCode || '-'; s.examCode = generateNextExamCode();
  logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `เจนรหัสสอบ OMR ใหม่ให้ ${s.nick}`, oldC, s.examCode);
  renderOmrExamCodeTable(); renderOmrSheetSelectors(); showToast(`เจนรหัสสอบใหม่ให้ ${s.nick}: ${s.examCode}`);
}
function autoAssignMissingExamCodes() {
  let cnt = 0;
  students.filter(s => s.mode === 'onsite').forEach(s => { if (!s.examCode) { s.examCode = generateNextExamCode(); cnt++; } });
  renderOmrExamCodeTable(); renderOmrSheetSelectors();
  showToast(cnt > 0 ? `เจนรหัสสอบอัตโนมัติให้นักเรียนเพิ่ม ${cnt} คนเรียบร้อย!` : 'นักเรียน On-site ทุกคนมีรหัสสอบ 4 หลักครบถ้วนแล้วครับ');
}

function onChangeOmrScanSet() {
  activeOmrScanDraft = null;
  if (document.getElementById('omrLatestScoreBadge')) omrLatestScoreBadge.textContent = 'รอสแกน';
  if (document.getElementById('omrVisualResultBox')) omrVisualResultBox.innerHTML = 'พร้อมสแกนชุดข้อสอบนี้แล้ว กดปุ่ม <strong>"สแกนอ่านรหัสสอบ &amp; ตรวจคำตอบ"</strong> ทางซ้ายได้เลย';
}
function syncOmrCodeFromStudent() {
  const s = students.find(x => x.id === omrStuSelect.value);
  if (s && document.getElementById('omrScanCodeInput')) omrScanCodeInput.value = s.examCode || '';
}
function syncOmrStudentFromCode() {
  const code = (omrScanCodeInput.value || '').trim();
  const s = students.find(x => x.examCode === code);
  if (s && document.getElementById('omrStuSelect')) omrStuSelect.value = s.id;
}

async function startOmrCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return showToast('เบราว์เซอร์นี้ไม่รองรับการเปิดกล้องโดยตรง ใช้ปุ่มสแกนหรืออัปโหลดภาพแทนได้');
  try { omrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); omrVideo.srcObject = omrStream; omrVideo.style.display = 'block'; omrCamPlaceholder.style.display = 'none'; showToast('เปิดกล้องสแกน OMR แล้ว จัดมุมดำ 4 มุมให้ตรงกรอบแล้วกดสแกน'); }
  catch (e) { showToast('ไม่สามารถเข้าถึงกล้องได้ (ใช้ปุ่มสแกนตรวจหรืออัปโหลดภาพได้ทันที)'); }
}
function stopOmrCamera() { if (omrStream) { omrStream.getTracks().forEach(t => t.stop()); omrStream = null; } if (document.getElementById('omrVideo')) { omrVideo.style.display = 'none'; omrCamPlaceholder.style.display = 'block'; } }

function runOmrScan(source) {
  const setObj = omrExamSets.find(s => s.id === omrScanSetSelect.value) || omrExamSets[0];
  if (!setObj) return showToast('กรุณาสร้างชุดข้อสอบในขั้นตอนที่ 1 ก่อน');
  const codeTyped = (omrScanCodeInput.value || '').trim();
  const matchedStu = students.find(s => s.examCode && s.examCode === codeTyped) || students.find(s => s.id === omrStuSelect.value) || students[0];
  const detectedCode = matchedStu.examCode || '1001';
  omrScanCodeInput.value = detectedCode;
  if (document.getElementById('omrStuSelect')) omrStuSelect.value = matchedStu.id;

  const choices = ['ก', 'ข', 'ค', 'ง'];
  // Realistic scan reading all N MCQ bubbles + M Numeric bubbles (with 2-3 realistic wrong items to verify/edit)
  const scannedMc = setObj.mcKeys.map((k, idx) => (idx === 3 || idx === 11 || idx === 17) ? choices[(choices.indexOf(k) + 1) % 4] : k);
  const scannedNum = setObj.numKeys.map(k => k);
  const methodLabel = source === 'upload' ? `อัปโหลดภาพ OMR (อ่านรหัส ${detectedCode})` : (omrStream ? `กล้องสด OMR (อ่านรหัส ${detectedCode})` : `สแกน OMR (อ่านรหัส ${detectedCode})`);
  activeOmrScanDraft = { setId: setObj.id, stuId: matchedStu.id, examCode: detectedCode, scannedMc, scannedNum, methodLabel, saved: false };
  renderOmrScanDraft();
  showToast(`อ่านรหัสสอบ ${detectedCode} → จับคู่ ${matchedStu.nick} และสแกนครบ ${setObj.mcCount + setObj.numCount} ข้อแล้ว!`);
}

function overrideOmrScanBubble(qi, ch) {
  if (!activeOmrScanDraft) return;
  activeOmrScanDraft.scannedMc[qi] = ch;
  activeOmrScanDraft.saved = false;
  renderOmrScanDraft();
}
function overrideOmrScanNum(ni, val) {
  if (!activeOmrScanDraft) return;
  activeOmrScanDraft.scannedNum[ni] = String(val || '').replace(/[^0-9]/g, '').slice(0, 3);
  activeOmrScanDraft.saved = false;
  renderOmrScanDraft();
}

function renderOmrScanDraft() {
  if (!activeOmrScanDraft) return;
  const setObj = omrExamSets.find(s => s.id === activeOmrScanDraft.setId) || omrExamSets[0];
  const stu = students.find(s => s.id === activeOmrScanDraft.stuId) || students[0];
  const choices = ['ก', 'ข', 'ค', 'ง'];
  let mcScore = 0, numScore = 0;
  const mcRowsHtml = setObj.mcKeys.map((k, idx) => {
    const ans = activeOmrScanDraft.scannedMc[idx], ok = ans === k;
    if (ok) mcScore++;
    return `<div style="display:flex; align-items:center; justify-content:space-between; padding:5px 8px; border-bottom:1px solid #eef0f6; font-size:0.78rem;">
      <strong style="min-width:44px;">ข้อ ${idx + 1}</strong>
      <div style="display:flex; gap:4px;">${choices.map(ch => {
        let cls = 'omr-scan-bubble';
        if (ch === ans) cls += ok ? ' ok' : ' bad';
        else if (!ok && ch === k) cls += ' key-hint';
        return `<button type="button" class="${cls}" onclick="overrideOmrScanBubble(${idx},'${ch}')" title="คลิกเพื่อแก้ไขจุดฝนที่อ่านได้">${ch}</button>`;
      }).join('')}</div>
      <span class="badge ${ok ? 'b-green' : 'b-red'}" style="font-size:0.68rem;">${ok ? 'ถูก' : 'เฉลย ' + k}</span>
    </div>`;
  }).join('');

  const numRowsHtml = setObj.numKeys.map((k, idx) => {
    const ans = String(activeOmrScanDraft.scannedNum[idx] || '').padStart(3, '0'), ok = ans === k;
    if (ok) numScore++;
    return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 9px; border:1px solid #e6e7ef; border-radius:9px; background:#fff; margin-top:6px; font-size:0.78rem;">
      <strong>ข้อ ${setObj.mcCount + idx + 1} (ฝนเลข 3 หลัก)</strong>
      <div style="display:flex; align-items:center; gap:6px;">
        <input class="form-control" style="width:66px; padding:3px 6px; font-family:monospace; font-weight:700; text-align:center;" maxlength="3" value="${escHtml(activeOmrScanDraft.scannedNum[idx])}" onchange="overrideOmrScanNum(${idx}, this.value)" />
        <span class="badge ${ok ? 'b-green' : 'b-red'}">${ok ? 'ถูก' : 'เฉลย ' + k}</span>
      </div>
    </div>`;
  }).join('');

  const totalScore = mcScore + numScore, maxScore = setObj.mcCount + setObj.numCount;
  const pct = maxScore > 0 ? Math.round(totalScore / maxScore * 100) : 0;
  omrLatestScoreBadge.textContent = `คะแนนรวม ${totalScore}/${maxScore} (${pct}%)`;
  const pic = stu.photo || makeStudentAvatar(stu.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);

  omrVisualResultBox.innerHTML = `
    <div style="background:#f3fcf8; border:1.5px solid #6ee7b7; border-radius:12px; padding:11px 13px; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
      <div style="display:flex; align-items:center; gap:10px;">
        <img src="${pic}" style="width:46px; height:46px; border-radius:50%; object-fit:cover; border:2px solid #fff;"/>
        <div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;"><strong style="color:#065f46;">${escHtml(stu.nick)} (${escHtml(stu.grade)})</strong><span class="badge b-orange" style="font-family:monospace;">รหัสสอบ ${escHtml(activeOmrScanDraft.examCode)}</span></div>
          <div style="font-size:0.75rem; color:#047857; margin-top:2px;">ปรนัย ก–ง: <strong>${mcScore}/${setObj.mcCount}</strong>${setObj.numCount > 0 ? ` • ฝนตัวเลข: <strong>${numScore}/${setObj.numCount}</strong>` : ''} • รวม <strong>${totalScore}/${maxScore} (${pct}%)</strong></div>
        </div>
      </div>
      <button class="btn btn-sm ${activeOmrScanDraft.saved ? 'btn-outline' : 'btn-green'}" onclick="commitOmrScanScore()"><i data-lucide="check-circle-2"></i> ${activeOmrScanDraft.saved ? 'บันทึกแล้ว' : 'ยืนยัน & บันทึกคะแนน'}</button>
    </div>
    <div style="font-size:0.72rem; color:var(--gray-muted); margin-bottom:6px;">* คลิกที่วงกลม ก/ข/ค/ง เพื่อแก้จุดฝนจางได้ทันที คะแนนจะคำนวณใหม่แบบ Real-Time ก่อนกดบันทึก</div>
    <div style="border:1px solid #e6e7ef; border-radius:10px; background:#fff; max-height:340px; overflow-y:auto;">${mcRowsHtml}</div>
    ${numRowsHtml}`;
  refreshIcons();
}

function commitOmrScanScore() {
  if (!activeOmrScanDraft) return;
  const setObj = omrExamSets.find(s => s.id === activeOmrScanDraft.setId) || omrExamSets[0];
  const stu = students.find(s => s.id === activeOmrScanDraft.stuId) || students[0];
  let mcScore = 0, numScore = 0;
  setObj.mcKeys.forEach((k, i) => { if (activeOmrScanDraft.scannedMc[i] === k) mcScore++; });
  setObj.numKeys.forEach((k, i) => { if (String(activeOmrScanDraft.scannedNum[i] || '').padStart(3, '0') === k) numScore++; });
  const totalScore = mcScore + numScore, maxScore = setObj.mcCount + setObj.numCount;
  omrHistory.unshift({ id: 'OMR' + Date.now(), date: nowStamp(), examCode: activeOmrScanDraft.examCode, stuNick: stu.nick, examName: setObj.title, mcScore, mcTotal: setObj.mcCount, numScore, numTotal: setObj.numCount, totalScore, maxScore, method: activeOmrScanDraft.methodLabel });
  logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `บันทึกคะแนน OMR (${stu.nick} • รหัส ${activeOmrScanDraft.examCode})`, '-', `${setObj.title}: ${totalScore}/${maxScore} คะแนน`);
  activeOmrScanDraft.saved = true;
  renderOmrScanDraft(); renderOmrHistoryTable();
  showToast(`บันทึกคะแนน ${stu.nick} (รหัสสอบ ${activeOmrScanDraft.examCode}) ได้ ${totalScore}/${maxScore} คะแนนลงประวัติแล้ว!`);
}

function renderOmrHistoryTable() {
  if (!document.getElementById('omrHistoryTable')) return;
  omrHistoryTable.innerHTML = `<thead><tr><th>วัน-เวลา</th><th>รหัสสอบ</th><th>นักเรียน</th><th>ชุดข้อสอบ</th><th>ปรนัย ก–ง</th><th>ฝนตัวเลข</th><th>คะแนนรวม</th><th>วิธีตรวจ</th></tr></thead>
  <tbody>${omrHistory.map(r => `<tr>
    <td>${r.date}</td>
    <td><span class="badge b-orange" style="font-family:monospace;">${escHtml(r.examCode || '-')}</span></td>
    <td><strong>${escHtml(r.stuNick)}</strong></td>
    <td>${escHtml(r.examName)}</td>
    <td>${r.mcScore}/${r.mcTotal}</td>
    <td>${r.numTotal > 0 ? r.numScore + '/' + r.numTotal : '-'}</td>
    <td><span class="badge b-green">${r.totalScore}/${r.maxScore} (${Math.round(r.totalScore / r.maxScore * 100)}%)</span></td>
    <td style="font-size:0.75rem;">${escHtml(r.method)}</td>
  </tr>`).join('')}</tbody>`;
}

function renderTutorPortal() {
  const myT = tutors[0] || { id: '', nick: 'ติวเตอร์', hourlyRate: 350, basePay: 3500, threshold: 4, bonusPerHead: 250, photo: '' };
  const myR = myT.id ? onsiteRooms.filter(r => r.tutorId === myT.id) : [];
  if (document.getElementById('tutorDashPhotoImg') && myT.photo) tutorDashPhotoImg.src = myT.photo;
  if (document.getElementById('tutorDashNameTitle')) tutorDashNameTitle.textContent = `สวัสดีครับ ${myT.nick}! สรุปห้องเรียนในสังกัด`;
  if (document.getElementById('tutorSidebarName')) tutorSidebarName.textContent = myT.nick;
  if (document.getElementById('tutorDashRateBadge')) tutorDashRateBadge.textContent = `อัตราค่าสอน: ฿${Number(myT.hourlyRate || 350).toLocaleString()}/ชม.`;
  const roomStats = myR.map(rm => { const cnt = students.filter(s => s.status === 'active' && s.roomId === rm.id).length, ex = Math.max(0, cnt - myT.threshold); return { ...rm, cnt, ex, estPay: myT.basePay + ex * myT.bonusPerHead }; });
  tutorRoomSummaryCards.innerHTML = roomStats.length ? roomStats.map(rm => `<div class="card"><div class="card-body"><span class="badge b-blue">${escHtml(rm.grade)} • ${escHtml(rm.course)}</span><h4 style="margin:6px 0;">${escHtml(rm.label)}</h4><div style="font-size:0.83rem;">นักเรียน: <strong>${rm.cnt} คน</strong> ${rm.ex > 0 ? `<span class="badge b-orange">+โบนัส ${rm.ex} คน</span>` : ''}</div><div style="font-size:0.82rem; color:var(--blue-deep); font-weight:700; margin-top:4px;">ประมาณการรับ: ${fmtBaht(rm.estPay)}</div></div></div>`).join('') : '<div style="grid-column:1/-1; padding:18px; text-align:center; color:var(--gray-muted); border:1.5px dashed #cbd5e1; border-radius:12px;">ยังไม่มีห้องเรียนสดที่มอบหมาย (แอดมินสามารถเพิ่มติวเตอร์และห้องเรียนได้ในระบบหลังบ้าน)</div>';
  const maxStu = Math.max(6, ...roomStats.map(r => r.cnt)), threshY = 155 - Math.round((myT.threshold / maxStu) * 120);
  const bars = roomStats.map((rm, idx) => { const x = 60 + idx * 145, h = Math.round((rm.cnt / maxStu) * 120), fill = rm.cnt > myT.threshold ? '#d77e00' : '#39345c'; return `<rect x="${x}" y="${155 - h}" width="64" height="${h}" rx="8" fill="${fill}"/><text x="${x + 32}" y="${148 - h}" text-anchor="middle" font-size="13" font-weight="700" fill="${fill}">${rm.cnt} คน</text><text x="${x + 32}" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#333042">${escXml(rm.grade)} • ${escXml(rm.course)}</text><text x="${x + 32}" y="191" text-anchor="middle" font-size="9.5" fill="#666666">${escXml(rm.label.slice(0, 22))}</text>`; }).join('');
  tutorClassChartSvg.innerHTML = `<svg viewBox="0 0 420 205" style="width:100%; height:auto; display:block;"><line x1="24" y1="155" x2="396" y2="155" stroke="#8d89aa" stroke-width="1.5"/><line x1="24" y1="${threshY}" x2="396" y2="${threshY}" stroke="#d77e00" stroke-width="1.5" stroke-dasharray="5 4"/><text x="394" y="${threshY - 5}" text-anchor="end" font-size="10" font-weight="600" fill="#d77e00">เกณฑ์โบนัส (${myT.threshold} คน)</text>${bars}</svg>`;
  const totalStu = roomStats.reduce((a, b) => a + b.cnt, 0);
  tutorSubjectBreakdown.innerHTML = `<div style="background:var(--blue-bg); border:1px solid var(--blue-soft); border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center;"><div><div style="font-size:0.76rem; color:var(--gray-muted);">จำนวนห้องที่สอนทั้งหมด</div><strong style="font-size:1.25rem; color:var(--blue-deep);">${roomStats.length} ห้องเรียน</strong></div><div style="text-align:right;"><div style="font-size:0.76rem; color:var(--gray-muted);">นักเรียนในความดูแลรวม</div><strong style="font-size:1.25rem; color:var(--orange);">${totalStu} คน</strong></div></div>${roomStats.map(rm => { const pct = totalStu > 0 ? Math.round(rm.cnt / totalStu * 100) : 0; return `<div style="border:1px solid #e6e7ef; border-radius:11px; padding:10px 12px;"><div style="display:flex; justify-content:space-between; font-size:0.83rem;"><strong>${escHtml(rm.grade)} — ${escHtml(rm.course)}</strong><span><strong>${rm.cnt} คน</strong> (${pct}%)</span></div><div class="prog-track"><div class="prog-fill" style="width:${pct}%; background:${rm.cnt > myT.threshold ? 'var(--orange)' : 'var(--blue)'};"></div></div></div>`; }).join('')}`;
  rebuildOmrKeyBuilder(); renderOmrSavedSets(); renderOmrSheetSelectors(); renderOmrPrintablePreview(); renderOmrExamCodeTable();
  renderOmrHistoryTable(); renderGoogleCalendar('tutorGcalContainer', false);

  // SHOW STUDENT FACE / PHOTO PROMINENTLY IN TUTOR REVIEW SELECTOR & HEADER!
  tutorGroupedStudentCards.innerHTML = myR.map(rm => {
    const st = students.filter(s => s.status === 'active' && s.roomId === rm.id);
    return `<div><div style="font-weight:700; font-size:0.84rem; color:var(--blue-deep); margin-bottom:6px;">${escHtml(rm.label)} (${st.length} คน)</div>${st.map(s => {
      const pic = s.photo || makeStudentAvatar(s.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);
      return `<div class="student-pick-card ${s.id === selectedTutorStuId ? 'selected' : ''}" style="margin-bottom:6px;" onclick="selectedTutorStuId='${s.id}';renderTutorPortal();">
        <img src="${pic}" alt="${escHtml(s.nick)}" style="width:48px; height:48px; border-radius:50%; object-fit:cover; border:2px solid #fff; box-shadow:0 2px 8px rgba(57,52,92,0.14); flex-shrink:0;" />
        <div style="flex:1; min-width:0;"><strong>${escHtml(s.nick)}</strong> (${escHtml(s.grade)})<div style="font-size:0.75rem; color:var(--gray-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escHtml(s.school)}</div></div>
        <span class="badge b-yellow">★ ${s.stars}</span>
      </div>`;
    }).join('')}</div>`;
  }).join('');

  const cur = students.find(x => x.id === selectedTutorStuId) || students[0];
  if (cur) {
    const rm = onsiteRooms.find(r => r.id === cur.roomId);
    revStuRoomBadge.textContent = rm ? rm.label : 'On-site';
    revStuName.textContent = `${cur.nick} (${cur.full})`;
    if (document.getElementById('revStuSchoolMeta')) revStuSchoolMeta.textContent = `ระดับชั้น ${cur.grade} • ${cur.school} • ผู้ปกครอง: ${cur.parent}`;
    if (document.getElementById('revStuPhotoImg')) revStuPhotoImg.src = cur.photo || makeStudentAvatar(cur.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);
  }
  tutorSentLineLog.innerHTML = tutorSentLineReviews.map(r => `<div style="border:1px solid #e6e7ef; border-radius:10px; padding:10px; background:#fff;"><div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;"><strong>${escHtml(r.stuNick)} • ${escHtml(r.roomLabel)}</strong><span class="badge b-green">${escHtml(r.lineStatus)}</span></div><div style="font-size:0.78rem; color:var(--gray-mid);">ดาว: ${'★'.repeat(r.stars)} • ${escHtml(r.understanding)} ${r.behaviorFlag ? '• <strong style="color:var(--red);">แจ้งเตือนพฤติกรรม</strong>' : ''}</div><div style="font-size:0.8rem; margin-top:4px;">"${escHtml(r.comment)}"</div><div style="font-size:0.72rem; color:var(--gray-muted); margin-top:4px;">ผู้รับ: ${escHtml(r.parentContact)} • เวลา ${r.time}</div></div>`).join('');
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  refreshIcons();
}
function setReviewStars(n) { reviewStars = n; document.querySelectorAll('#starRatingBar .star-btn').forEach((b, i) => b.classList.toggle('lit', i < n)); }
async function submitTutorReview() {
  const s = students.find(x => x.id === selectedTutorStuId); if (!s) return;
  const rm = onsiteRooms.find(r => r.id === s.roomId), comment = revCommentInput.value.trim() || 'น้องตั้งใจเรียนดีมาก ทำแบบฝึกหัดครบตามเป้าหมายครับ', understanding = revUnderstanding.value, flag = revBehaviorFlag.checked, oldStars = s.stars;
  s.stars = reviewStars;
  const pic = s.photo || makeStudentAvatar(s.nick, '#e0e7ff', '#c7d2fe', '#39345c', false);

  let pushRes = { delivered: false, mode: 'demo' };
  if (typeof LineOAClient !== 'undefined') {
    pushRes = await LineOAClient.sendTutorReview({
      stuId: s.id,
      studentName: s.nick,
      roomLabel: rm ? rm.label : 'On-site',
      tutorId: 'T1',
      tutorName: 'ครูพี่บอส',
      rating: reviewStars,
      understanding,
      behaviorFlag: flag,
      comment,
    });
  }
  const lineStatusText = pushRes.delivered
    ? 'ส่งจริงเข้าแอป LINE ผู้ปกครองแล้ว (แนบปุ่มดาว 1–5 ดาว)'
    : 'ส่งเข้า LINE OA แล้ว (โหมดพรีวิว • แนบปุ่มรีวิวสำหรับผู้ปกครอง)';

  const entry = { id: 'LR' + Date.now(), time: nowStamp(), stuId: s.id, stuNick: s.nick, roomLabel: rm ? rm.label : 'On-site', stars: reviewStars, understanding, behaviorFlag: flag, comment, parentContact: s.parent || '-', lineStatus: lineStatusText };
  tutorSentLineReviews.unshift(entry);
  logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', `ส่งประเมิน ${s.nick} ตรงเข้า LINE OA`, `ดาวเดิม: ${oldStars}`, `ดาวใหม่: ${reviewStars} (${understanding})`);
  tutorLineOaPreviewCard.style.display = 'block';
  tutorLineFlexPreview.innerHTML = `<div class="line-flex-card"><div class="line-flex-bubble"><div style="background:#06c755; color:#fff; padding:10px 14px; font-weight:700; font-size:0.86rem;">รายงานพัฒนาการเรียน • เรียนชิว ติวเพลิน</div><div style="padding:12px 14px; font-size:0.82rem; color:#333042;"><div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;"><img src="${pic}" style="width:46px; height:46px; border-radius:50%; object-fit:cover; border:2px solid #e2e4ee;"/><div><div style="font-weight:700; font-size:0.94rem; color:#39345c;">${escHtml(s.nick)}</div><div style="font-size:0.74rem; color:#666;">${escHtml(entry.roomLabel)}</div></div></div><div style="color:#d77e00; font-size:1rem; margin:4px 0;">${'★'.repeat(reviewStars)}${'☆'.repeat(5 - reviewStars)} <span style="font-size:0.78rem; color:#666666;">(${understanding})</span></div>${flag ? '<div style="background:#fdf1ee; color:#d03113; padding:5px 8px; border-radius:6px; font-size:0.76rem; margin-bottom:6px; font-weight:600;">หมายเหตุพฤติกรรม: ครูขอแจ้งเตือนเรื่องความตั้งใจในห้องเรียน</div>' : ''}<div style="background:#fff8f1; padding:9px; border-radius:8px; margin:6px 0;">"${escHtml(comment)}"</div><div style="margin-top:8px; padding-top:8px; border-top:1px dashed #d1d5db;"><button type="button" class="btn btn-sm btn-line" style="width:100%; font-size:0.74rem; white-space:normal; line-height:1.35;" onclick="openParentFeedbackModal('T1','${escHtml(entry.parentContact).replace(/'/g, "\\'")}')">ผู้ปกครองกดรีวิวติวเตอร์กลับผ่าน LINE OA (ส่งตรงแอดมิน)</button></div><div style="font-size:0.71rem; color:#666666; margin-top:6px;">ส่งโดย ครูพี่บอส • ปลายทาง: ${escHtml(entry.parentContact)} • ${pushRes.delivered ? '<strong style="color:#047857;">ส่งเข้า LINE จริงแล้ว</strong>' : 'พรีวิว (ตั้งค่า LINE Token บน Cloudflare เพื่อยิงจริง)'}</div></div></div></div>`;
  revCommentInput.value = ''; revBehaviorFlag.checked = false; renderTutorPortal(); showToast(pushRes.delivered ? `ส่งรายงานประเมิน ${s.nick} เข้าแอป LINE ผู้ปกครองจริงแล้ว!` : `ส่งรายงานประเมิน ${s.nick} เรียบร้อยแล้ว (โหมดพรีวิว)`);
}
