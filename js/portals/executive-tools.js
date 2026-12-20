// ==================== EXECUTIVE CURRICULUM SHEET TRACKER (155 EXCEL ROWS) & EXAM BANK AI PDF IMPORTER ====================

const EXAM_SETS_STORAGE_KEY = 'reanchill_exam_sets_custom_v1';

// Load persisted custom exam bank questions/images on startup
(function hydrateSavedExamSets() {
  try {
    const raw = localStorage.getItem(EXAM_SETS_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved) && saved.length && typeof examSets !== 'undefined') {
      examSets.length = 0;
      saved.forEach((s) => examSets.push(s));
    }
  } catch (_) {}
})();

function persistExamSets() {
  try {
    if (typeof examSets !== 'undefined') {
      localStorage.setItem(EXAM_SETS_STORAGE_KEY, JSON.stringify(examSets));
    }
  } catch (_) {}
}

// -------------------- 1. EXECUTIVE SHEETS SUB-TABS & 155-ROW EXCEL CURRICULUM TRACKER --------------------
function switchExecSheetsSubTab(sub, btn) {
  document.querySelectorAll('.exec-sheets-sub').forEach((e) => (e.style.display = 'none'));
  const target = document.getElementById('execSheetsSub_' + sub);
  if (target) target.style.display = 'block';
  document.querySelectorAll('#exec_sheets .subtab-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sub === 'curriculum') renderCurriculumTracker();
  else if (typeof renderSheetsTable === 'function') renderSheetsTable();
  refreshIcons();
}

const CUR_STATUS_META = {
  todo: { label: 'ยังไม่ทำ', icon: '⬜', cls: 'b-gray', next: 'wip' },
  wip:  { label: 'กำลังทำ', icon: '🟡', cls: 'b-yellow', next: 'done' },
  done: { label: 'เสร็จแล้ว', icon: '✅', cls: 'b-green', next: 'todo' },
};

const CUR_FILE_SLOTS = [
  { key: 'mainSheet', icon: '📘', label: 'ชีทสอนหลัก', color: '#39345c', bg: '#eef2ff' },
  { key: 'pretest',   icon: '📝', label: 'โจทย์ Pre-test', color: '#d77e00', bg: '#fff7ed' },
  { key: 'posttest',  icon: '✅', label: 'โจทย์ Post-test', color: '#059669', bg: '#ecfdf5' },
  { key: 'quiz',      icon: '🎯', label: 'สอบเก็บคะแนน', color: '#d03113', bg: '#fef2f2' },
  { key: 'homework',  icon: '🏠', label: 'ชีทการบ้าน', color: '#2563eb', bg: '#eff6ff' },
];

// Ensure every curriculum row has 5 dedicated file slots (`slotFiles`) & tutor-sharing state
function ensureCurriculumFileFields() {
  if (typeof curriculumSheets === 'undefined') return;
  curriculumSheets.forEach((r, idx) => {
    if (!r.slotFiles || typeof r.slotFiles !== 'object') {
      r.slotFiles = { mainSheet: null, pretest: null, posttest: null, quiz: null, homework: null };
      if (idx === 0) {
        r.slotFiles.mainSheet = { name: 'ชีทหลัก_หรม_ครน_ป6.pdf', sizeLabel: '1.4 MB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.pretest = { name: 'Pretest_หรม_ครน_10ข้อ.pdf', sizeLabel: '520 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.posttest = { name: 'Posttest_หรม_ครน_10ข้อ.pdf', sizeLabel: '540 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.quiz = { name: 'สอบเก็บคะแนน_หรม_ครน.pdf', sizeLabel: '480 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.homework = { name: 'การบ้าน_หรม_ครน_ป6.pdf', sizeLabel: '610 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.sharedWithTutors = true;
        r.sharedTo = 'all';
      } else if (idx === 1) {
        r.slotFiles.mainSheet = { name: 'ชีทหลัก_เศษส่วน_ร้อยละ_ป6.pdf', sizeLabel: '1.8 MB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.pretest = { name: 'Pretest_เศษส่วน_ร้อยละ.pdf', sizeLabel: '490 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.slotFiles.homework = { name: 'การบ้าน_เศษส่วน_ร้อยละ.pdf', sizeLabel: '600 KB', dataUrl: '', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' };
        r.sharedWithTutors = true;
        r.sharedTo = 'ครูพี่บอส';
      }
    }
    if (typeof r.sharedWithTutors !== 'boolean') r.sharedWithTutors = false;
    if (!r.sharedTo) r.sharedTo = 'all';
  });
}

let _curFormDraftSlots = { mainSheet: null, pretest: null, posttest: null, quiz: null, homework: null };

function countRowFiles(r) {
  if (!r || !r.slotFiles) return 0;
  return CUR_FILE_SLOTS.filter((s) => Boolean(r.slotFiles[s.key])).length;
}

function renderCurForm5Slots() {
  const box = document.getElementById('curForm5SlotsGrid');
  if (!box) return;
  box.innerHTML = CUR_FILE_SLOTS.map((s) => {
    const f = _curFormDraftSlots[s.key];
    return `<div style="background:#fff; border:1.5px solid ${f ? '#6ee7b7' : '#e2e8f0'}; border-radius:11px; padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; margin-bottom:6px;">
        <strong style="font-size:0.79rem; color:${s.color};">${s.icon} ${s.label}</strong>
        <span class="badge ${f ? 'b-green' : 'b-gray'}" style="font-size:0.65rem;">${f ? '✓ มีไฟล์แล้ว' : 'ยังว่าง'}</span>
      </div>
      ${f
        ? `<div style="display:flex; align-items:center; justify-content:space-between; gap:4px; background:${s.bg}; border-radius:7px; padding:5px 7px; font-size:0.72rem; margin-bottom:6px;">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:${s.color};" title="${escHtml(f.name)}">📄 ${escHtml(f.name)}</span>
            <button type="button" style="border:none; background:none; color:var(--red); cursor:pointer; font-weight:700;" onclick="_curFormDraftSlots['${s.key}']=null; renderCurForm5Slots();" title="ลบไฟล์ช่องนี้">✕</button>
          </div>`
        : '<div style="font-size:0.71rem; color:var(--gray-muted); margin-bottom:6px;">ยังไม่ได้แนบไฟล์ในช่องนี้</div>'}
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        <label class="btn btn-sm btn-outline" style="flex:1; justify-content:center; padding:4px 6px; font-size:0.71rem; cursor:pointer; margin:0;">
          📎 ${f ? 'เปลี่ยนไฟล์' : 'อัปโหลดไฟล์'}
          <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp" style="display:none;" onchange="onCurFormSlotFile('${s.key}', this)" />
        </label>
        <button type="button" class="btn btn-sm btn-outline" style="padding:4px 7px; font-size:0.71rem;" onclick="onCurFormSlotLink('${s.key}')" title="วางลิงก์ Google Drive / PDF">🔗 ลิงก์</button>
      </div>
    </div>`;
  }).join('');
}

function readSlotFileObj(file, cb) {
  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = sizeKb >= 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB';
  if (file.size <= 1.2 * 1024 * 1024) {
    const r = new FileReader();
    r.onload = (e) => cb({ name: file.name, sizeLabel, dataUrl: e.target.result, url: '', uploadedAt: nowStamp().slice(0, 10) });
    r.readAsDataURL(file);
  } else {
    cb({ name: file.name, sizeLabel, dataUrl: '', url: URL.createObjectURL(file), uploadedAt: nowStamp().slice(0, 10) });
  }
}

function onCurFormSlotFile(slotKey, fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  readSlotFileObj(file, (obj) => {
    _curFormDraftSlots[slotKey] = obj;
    fileInput.value = '';
    renderCurForm5Slots();
    showToast(`แนบไฟล์ "${obj.name}" ในช่อง ${CUR_FILE_SLOTS.find(x => x.key === slotKey)?.label || slotKey} แล้ว!`);
  });
}

function onCurFormSlotLink(slotKey) {
  const meta = CUR_FILE_SLOTS.find((x) => x.key === slotKey);
  const url = prompt(`วางลิงก์ไฟล์สำหรับ "${meta ? meta.label : slotKey}" (Google Drive / PDF URL):`, 'https://drive.google.com/...');
  if (!url || !url.trim()) return;
  const topicHint = (document.getElementById('curTopicInp')?.value || 'บทเรียน').trim().slice(0, 18);
  _curFormDraftSlots[slotKey] = { name: `${meta ? meta.label : slotKey}_${topicHint}`, sizeLabel: 'ลิงก์ออนไลน์', dataUrl: '', url: url.trim(), uploadedAt: nowStamp().slice(0, 10) };
  renderCurForm5Slots();
  showToast(`แนบลิงก์ในช่อง ${meta ? meta.label : slotKey} แล้ว!`);
}

function uploadTableSlotFile(rowId, slotKey, fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  ensureCurriculumFileFields();
  readSlotFileObj(file, (obj) => {
    row.slotFiles[slotKey] = obj;
    row[slotKey] = 'done';
    try { saveCurriculumSheets(); } catch (_) {
      obj.dataUrl = '';
      obj.url = URL.createObjectURL(file);
      saveCurriculumSheets();
    }
    const meta = CUR_FILE_SLOTS.find((x) => x.key === slotKey);
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `อัปโหลดไฟล์ ${meta ? meta.label : slotKey} (${row.topic.slice(0, 28)})`, '-', obj.name);
    fileInput.value = '';
    renderCurriculumTracker();
    if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
    showToast(`อัปโหลด "${obj.name}" ลงช่อง ${meta ? meta.label : slotKey} แล้ว (สถานะเปลี่ยนเป็น ✅ อัตโนมัติ)`);
  });
}

function openCurriculumSlotFile(rowId, slotKey) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  const f = row && row.slotFiles && row.slotFiles[slotKey];
  if (!f) return showToast('ยังไม่มีไฟล์ในช่องนี้');
  if (f.dataUrl) {
    const a = document.createElement('a');
    a.href = f.dataUrl;
    a.download = f.name;
    a.click();
    showToast(`กำลังดาวน์โหลดไฟล์ "${f.name}"`);
  } else if (f.url) {
    window.open(f.url, '_blank');
  } else {
    showToast(`ไฟล์ตัวอย่าง "${f.name}" — กด "+ อัปไฟล์" หรือ "แก้" เพื่ออัปโหลดไฟล์ PDF/Word จริงได้เลยครับ`);
  }
}

function syncCurFormShareTutorOptions() {
  const sel = document.getElementById('curFormShareSelect');
  if (!sel || typeof tutors === 'undefined') return;
  const prev = sel.value || 'private';
  sel.innerHTML = `<option value="private">🔒 เก็บเฉพาะผู้บริหาร (ยังไม่ส่งให้ติวเตอร์)</option><option value="all">📤 ส่งให้ติวเตอร์ทุกคน</option>` +
    tutors.map((t) => `<option value="${escHtml(t.nick)}">📤 ส่งให้ ${escHtml(t.nick)}</option>`).join('');
  sel.value = [...sel.options].some((o) => o.value === prev) ? prev : 'private';
}

function renderCurriculumTracker() {
  if (!document.getElementById('curTrackerTbody') || typeof curriculumSheets === 'undefined') return;
  ensureCurriculumFileFields();
  syncCurFormShareTutorOptions();
  renderCurForm5Slots();

  const lvSel = document.getElementById('curFilterLevel');
  const sjSel = document.getElementById('curFilterSubject');
  const tmSel = document.getElementById('curFilterTerm');
  const stSel = document.getElementById('curFilterStatus');
  const qInp = document.getElementById('curFilterSearch');

  const prevLv = lvSel ? lvSel.value : 'all';
  const prevSj = sjSel ? sjSel.value : 'all';
  const prevTm = tmSel ? tmSel.value : 'all';

  const allLevels = [...new Set(curriculumSheets.map((r) => r.level).filter(Boolean))];
  const allSubjects = [...new Set(curriculumSheets.map((r) => r.subject).filter(Boolean))];
  const allTerms = [...new Set(curriculumSheets.filter((r) => (prevLv === 'all' || r.level === prevLv) && (prevSj === 'all' || r.subject === prevSj)).map((r) => r.term).filter(Boolean))];

  if (lvSel) {
    lvSel.innerHTML = '<option value="all">ทุกระดับชั้น / เนื้อหาพิเศษ</option>' + allLevels.map((v) => `<option value="${escHtml(v)}">${escHtml(v)}</option>`).join('');
    lvSel.value = allLevels.includes(prevLv) ? prevLv : 'all';
  }
  if (sjSel) {
    sjSel.innerHTML = '<option value="all">ทุกวิชา</option>' + allSubjects.map((v) => `<option value="${escHtml(v)}">${escHtml(v)}</option>`).join('');
    sjSel.value = allSubjects.includes(prevSj) ? prevSj : 'all';
  }
  if (tmSel) {
    tmSel.innerHTML = '<option value="all">ทุกเทอม / พาร์ต / หมวด</option>' + allTerms.map((v) => `<option value="${escHtml(v)}">${escHtml(v)}</option>`).join('');
    tmSel.value = allTerms.includes(prevTm) ? prevTm : 'all';
  }

  const dlLv = document.getElementById('curLevelsDatalist');
  const dlSj = document.getElementById('curSubjectsDatalist');
  const dlTm = document.getElementById('curTermsDatalist');
  if (dlLv) dlLv.innerHTML = allLevels.map((v) => `<option value="${escHtml(v)}">`).join('');
  if (dlSj) dlSj.innerHTML = allSubjects.map((v) => `<option value="${escHtml(v)}">`).join('');
  if (dlTm) dlTm.innerHTML = [...new Set(curriculumSheets.map((r) => r.term).filter(Boolean))].map((v) => `<option value="${escHtml(v)}">`).join('');

  const curLv = lvSel ? lvSel.value : 'all';
  const curSj = sjSel ? sjSel.value : 'all';
  const curTm = tmSel ? tmSel.value : 'all';
  const curSt = stSel ? stSel.value : 'all';
  const q = (qInp ? qInp.value : '').trim().toLowerCase();

  const filtered = curriculumSheets.filter((r) => {
    if (curLv !== 'all' && r.level !== curLv) return false;
    if (curSj !== 'all' && r.subject !== curSj) return false;
    if (curTm !== 'all' && r.term !== curTm) return false;
    if (curSt === 'has_files' && countRowFiles(r) === 0) return false;
    if (curSt === 'shared_tutor' && !r.sharedWithTutors) return false;
    if (curSt === 'done_all' && !(r.mainSheet === 'done' && r.pretest === 'done' && r.posttest === 'done' && r.quiz === 'done' && r.homework === 'done')) return false;
    if (curSt === 'has_wip' && ![r.mainSheet, r.pretest, r.posttest, r.quiz, r.homework].includes('wip')) return false;
    if (curSt === 'not_done' && r.mainSheet === 'done' && r.pretest === 'done' && r.posttest === 'done' && r.quiz === 'done' && r.homework === 'done') return false;
    if (q && !`${r.topic} ${r.level} ${r.subject} ${r.term} ${r.sharedTo || ''} ${r.note || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const kpiBox = document.getElementById('curTrackerKpis');
  if (kpiBox) {
    const n = Math.max(1, filtered.length);
    const cnt = (field) => filtered.filter((r) => r[field] === 'done').length;
    const sharedCnt = filtered.filter((r) => r.sharedWithTutors).length;
    const fileRowsCnt = filtered.filter((r) => countRowFiles(r) > 0).length;
    kpiBox.innerHTML = `
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">บทเรียนที่แสดง / ทั้งหมด</div><div style="font-size:1.35rem; font-weight:700; color:var(--blue-deep);">${filtered.length} / ${curriculumSheets.length}</div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">อัปโหลดไฟล์แล้ว / ส่งให้ติวเตอร์</div><div style="font-size:1.35rem; font-weight:700; color:var(--green);">${fileRowsCnt} / ${sharedCnt} บท</div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">Pre-test / Post-test เสร็จ</div><div style="font-size:1.35rem; font-weight:700; color:var(--orange);">${cnt('pretest')} / ${cnt('posttest')}</div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">สอบเก็บคะแนน / การบ้านเสร็จ</div><div style="font-size:1.35rem; font-weight:700; color:var(--blue);">${cnt('quiz')} / ${cnt('homework')}</div></div></div>`;
  }

  const renderSlotCell = (r, slotKey) => {
    const m = CUR_STATUS_META[r[slotKey]] || CUR_STATUS_META.todo;
    const f = r.slotFiles && r.slotFiles[slotKey];
    return `<div style="display:flex; flex-direction:column; align-items:center; gap:3px;">
      <button type="button" class="badge ${m.cls}" style="border:none; cursor:pointer; font-size:0.68rem; padding:3px 6px; white-space:nowrap;" onclick="cycleCurriculumStatus('${r.id}','${slotKey}')" title="คลิกสลับสถานะ">${m.icon} ${m.label}</button>
      ${f
        ? `<button type="button" style="border:1px solid #bfdbfe; background:#eff6ff; color:#1d4ed8; border-radius:6px; padding:2px 6px; font-size:0.66rem; cursor:pointer; max-width:96px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" onclick="openCurriculumSlotFile('${r.id}','${slotKey}')" title="เปิดไฟล์: ${escHtml(f.name)}">📄 เปิดไฟล์</button>`
        : `<label style="border:1px dashed #cbd5e1; background:#fff; color:#64748b; border-radius:6px; padding:1px 6px; font-size:0.65rem; cursor:pointer; margin:0; white-space:nowrap;">+ อัปไฟล์<input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp" style="display:none;" onchange="uploadTableSlotFile('${r.id}','${slotKey}',this)" /></label>`}
    </div>`;
  };

  const tutorNames = ['all', ...(typeof tutors !== 'undefined' ? tutors.map((t) => t.nick) : ['ครูพี่บอส', 'ครูพี่มิ้นท์'])];

  const tbody = document.getElementById('curTrackerTbody');
  tbody.innerHTML = filtered.length
    ? filtered.map((r, i) => `
      <tr>
        <td style="font-size:0.74rem; color:var(--gray-muted); text-align:center;">${i + 1}</td>
        <td style="min-width:205px;"><strong style="color:var(--blue-deep); font-size:0.81rem;">${escHtml(r.topic)}</strong><div style="font-size:0.68rem; color:var(--gray-muted); margin-top:2px;">ไฟล์ครบ ${countRowFiles(r)}/5 ช่อง</div></td>
        <td><span class="badge b-blue" style="font-size:0.68rem;">${escHtml(r.level)}</span></td>
        <td><span class="badge b-orange" style="font-size:0.68rem;">${escHtml(r.subject)}</span></td>
        <td style="font-size:0.74rem; color:var(--gray-mid); min-width:118px;">${escHtml(r.term)}</td>
        <td style="text-align:center;">${renderSlotCell(r, 'mainSheet')}</td>
        <td style="text-align:center;">${renderSlotCell(r, 'pretest')}</td>
        <td style="text-align:center;">${renderSlotCell(r, 'posttest')}</td>
        <td style="text-align:center;">${renderSlotCell(r, 'quiz')}</td>
        <td style="text-align:center;">${renderSlotCell(r, 'homework')}</td>
        <td style="min-width:155px; text-align:center;">
          <div style="display:flex; flex-direction:column; gap:4px; align-items:stretch;">
            <select class="form-control" style="padding:3px 6px; font-size:0.71rem;" onchange="setCurriculumTutorTarget('${r.id}', this.value)">
              ${tutorNames.map((t) => `<option value="${escHtml(t)}" ${(r.sharedTo || 'all') === t ? 'selected' : ''}>${t === 'all' ? 'ติวเตอร์ทุกคน' : escHtml(t)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm ${r.sharedWithTutors ? 'btn-green' : 'btn-orange'}" style="padding:4px 8px; font-size:0.71rem; justify-content:center;" onclick="toggleCurriculumTutorShare('${r.id}')">
              ${r.sharedWithTutors ? '✅ ส่งให้ติวเตอร์แล้ว' : '📤 กดส่งให้ติวเตอร์'}
            </button>
          </div>
        </td>
        <td style="min-width:120px;"><input class="form-control" style="padding:4px 7px; font-size:0.74rem;" value="${escHtml(r.note || '')}" placeholder="หมายเหตุ..." onchange="updateCurriculumInlineField('${r.id}','note',this.value)" /></td>
        <td style="white-space:nowrap;">
          <button type="button" class="btn btn-sm btn-yellow" style="padding:3px 7px;" onclick="editCurriculumRow('${r.id}')">แก้</button>
          <button type="button" class="btn btn-sm btn-outline" style="padding:3px 7px; color:var(--red);" onclick="deleteCurriculumRow('${r.id}')">ลบ</button>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="13" style="text-align:center; padding:20px; color:var(--gray-muted);">ไม่พบรายการบทเรียนตามตัวกรองที่เลือก</td></tr>';
}

function toggleCurriculumTutorShare(rowId) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  ensureCurriculumFileFields();
  row.sharedWithTutors = !row.sharedWithTutors;
  saveCurriculumSheets();
  const targetLbl = row.sharedTo === 'all' ? 'ติวเตอร์ทุกคน' : row.sharedTo;
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `${row.sharedWithTutors ? 'ส่งชุดชีทให้ติวเตอร์' : 'ยกเลิกสิทธิ์ชีทติวเตอร์'}: ${row.topic.slice(0, 32)}`, '-', row.sharedWithTutors ? `ส่งให้ ${targetLbl} (${countRowFiles(row)}/5 ไฟล์)` : 'เฉพาะผู้บริหาร');
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast(row.sharedWithTutors ? `ส่งชุดชีท "${row.topic.slice(0, 24)}..." (${countRowFiles(row)}/5 ไฟล์) ให้ ${targetLbl} แล้ว!` : 'ปิดสิทธิ์การมองเห็นจากติวเตอร์แล้ว');
}

function setCurriculumTutorTarget(rowId, targetVal) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  row.sharedTo = targetVal || 'all';
  row.teacher = targetVal === 'all' ? 'ติวเตอร์ทุกคน' : targetVal;
  saveCurriculumSheets();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
}

// -------------------- 1B. TUTOR PORTAL APPROVED CENTRAL SHEETS VIEW (5 CLEAR FILE SLOTS!) --------------------
function renderTutorSharedSheets() {
  const box = document.getElementById('tutorSharedSheetsList');
  if (!box || typeof curriculumSheets === 'undefined') return;
  ensureCurriculumFileFields();
  const activeTutorName = (typeof tutors !== 'undefined' && tutors[0]?.nick) ? tutors[0].nick : 'ครูพี่บอส';
  const sjSel = document.getElementById('tutSheetSubjFilter');
  const qInp = document.getElementById('tutSheetSearch');

  const allowed = curriculumSheets.filter(
    (r) => r.sharedWithTutors && (r.sharedTo === 'all' || r.sharedTo === activeTutorName)
  );
  const subjects = [...new Set(allowed.map((r) => r.subject).filter(Boolean))];
  if (sjSel) {
    const prev = sjSel.value || 'all';
    sjSel.innerHTML = '<option value="all">ทุกวิชาที่ผู้บริหารส่งให้</option>' + subjects.map((s) => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('');
    sjSel.value = subjects.includes(prev) ? prev : 'all';
  }
  const fSubj = sjSel ? sjSel.value : 'all';
  const q = (qInp ? qInp.value : '').trim().toLowerCase();
  const list = allowed.filter((r) => (fSubj === 'all' || r.subject === fSubj) && (!q || `${r.topic} ${r.level} ${r.subject} ${r.term}`.toLowerCase().includes(q)));

  const cntEl = document.getElementById('tutorSharedSheetsCount');
  if (cntEl) cntEl.textContent = `ผู้บริหารส่งให้แล้ว ${allowed.length} บทเรียน`;

  if (!list.length) {
    box.innerHTML = '<div style="text-align:center; padding:26px; color:var(--gray-muted); background:#fff; border-radius:14px; border:1px dashed #cbd5e1;">ยังไม่มีชุดชีทที่ผู้บริหารส่งให้ในหมวดนี้ (ติวเตอร์จะเห็นเฉพาะชุดชีทที่ผู้บริหารกดส่งให้เท่านั้น)</div>';
    return;
  }
  box.innerHTML = list.map((r) => `
    <div style="border:1.5px solid #c7d2fe; background:#fff; border-radius:14px; padding:14px 16px;">
      <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:5px;">
        <span class="badge b-blue">${escHtml(r.level)}</span>
        <span class="badge b-orange">${escHtml(r.subject)}</span>
        <span class="badge b-gray">${escHtml(r.term)}</span>
        <span class="badge b-green">ส่งโดยผู้บริหาร • มีไฟล์ ${countRowFiles(r)}/5 ช่อง</span>
      </div>
      <strong style="color:var(--blue-deep); font-size:0.95rem;">${escHtml(r.topic)}</strong>
      ${r.note ? `<div style="font-size:0.78rem; color:var(--gray-mid); margin-top:3px;">หมายเหตุผู้บริหาร: ${escHtml(r.note)}</div>` : ''}
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(175px,1fr)); gap:8px; margin-top:10px;">
        ${CUR_FILE_SLOTS.map((s) => {
          const f = r.slotFiles && r.slotFiles[s.key];
          return f
            ? `<button type="button" onclick="openCurriculumSlotFile('${r.id}','${s.key}')" style="text-align:left; border:1.5px solid ${s.color}44; background:${s.bg}; border-radius:10px; padding:8px 10px; cursor:pointer;">
                <div style="font-size:0.76rem; font-weight:700; color:${s.color};">${s.icon} ${s.label}</div>
                <div style="font-size:0.7rem; color:#374151; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; margin-top:2px;">📄 ${escHtml(f.name)}</div>
                <div style="font-size:0.66rem; color:${s.color}; margin-top:2px; font-weight:600;">คลิกดาวน์โหลด / เปิดสอน →</div>
              </button>`
            : `<div style="border:1px dashed #e2e8f0; background:#f8fafc; border-radius:10px; padding:8px 10px; opacity:0.65;">
                <div style="font-size:0.75rem; font-weight:600; color:#64748b;">${s.icon} ${s.label}</div>
                <div style="font-size:0.69rem; color:#94a3b8; margin-top:2px;">ยังไม่ได้แนบไฟล์</div>
              </div>`;
        }).join('')}
      </div>
    </div>`).join('');
  refreshIcons();
}

function cycleCurriculumStatus(id, field) {
  const row = curriculumSheets.find((r) => r.id === id);
  if (!row) return;
  const oldSt = row[field] || 'todo';
  row[field] = (CUR_STATUS_META[oldSt] || CUR_STATUS_META.todo).next;
  saveCurriculumSheets();
  renderCurriculumTracker();
}

function updateCurriculumInlineField(id, field, val) {
  const row = curriculumSheets.find((r) => r.id === id);
  if (!row) return;
  row[field] = val.trim();
  saveCurriculumSheets();
}

function toggleCurriculumEditorDrawer(forceOpen) {
  const drawer = document.getElementById('curInlineEditorDrawer');
  const btn = document.getElementById('curToggleEditorBtn');
  if (!drawer) return;
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : (drawer.style.display === 'none' || !drawer.style.display);
  drawer.style.display = shouldOpen ? 'block' : 'none';
  if (btn) {
    btn.innerHTML = shouldOpen
      ? '<i data-lucide="chevron-up"></i> ซ่อนฟอร์มเพิ่ม/แก้ไข'
      : '<i data-lucide="plus-circle"></i> เพิ่มบทเรียน / วิชาใหม่';
  }
  if (shouldOpen) {
    syncCurFormShareTutorOptions();
    renderCurForm5Slots();
  }
  refreshIcons();
}

function clearCurriculumForm() {
  if (!document.getElementById('curEditId')) return;
  _curFormDraftSlots = { mainSheet: null, pretest: null, posttest: null, quiz: null, homework: null };
  curEditId.value = '';
  curTopicInp.value = '';
  curLevelInp.value = '';
  curSubjectInp.value = '';
  curTermInp.value = '';
  curNoteInp.value = '';
  if (document.getElementById('curFormShareSelect')) curFormShareSelect.value = 'private';
  const titleEl = document.getElementById('curDrawerTitle');
  if (titleEl) titleEl.innerHTML = '<i data-lucide="plus-circle" style="vertical-align:-3px; color:var(--green);"></i> เพิ่มบทเรียน วิชา หรือหมวดหมู่ใหม่ (ตรงตามตาราง Excel)';
  renderCurForm5Slots();
  refreshIcons();
}

function editCurriculumRow(id) {
  const r = curriculumSheets.find((x) => x.id === id);
  if (!r) return;
  ensureCurriculumFileFields();
  syncCurFormShareTutorOptions();
  curEditId.value = r.id;
  curTopicInp.value = r.topic;
  curLevelInp.value = r.level;
  curSubjectInp.value = r.subject;
  curTermInp.value = r.term;
  curNoteInp.value = r.note || '';
  _curFormDraftSlots = {
    mainSheet: r.slotFiles.mainSheet ? { ...r.slotFiles.mainSheet } : null,
    pretest: r.slotFiles.pretest ? { ...r.slotFiles.pretest } : null,
    posttest: r.slotFiles.posttest ? { ...r.slotFiles.posttest } : null,
    quiz: r.slotFiles.quiz ? { ...r.slotFiles.quiz } : null,
    homework: r.slotFiles.homework ? { ...r.slotFiles.homework } : null,
  };
  if (document.getElementById('curFormShareSelect')) {
    curFormShareSelect.value = r.sharedWithTutors ? (r.sharedTo || 'all') : 'private';
  }
  const titleEl = document.getElementById('curDrawerTitle');
  if (titleEl) titleEl.innerHTML = `<i data-lucide="pencil" style="vertical-align:-3px; color:var(--orange);"></i> กำลังแก้ไขบทเรียน: ${escHtml(r.topic)}`;
  toggleCurriculumEditorDrawer(true);
  renderCurForm5Slots();
  document.getElementById('curUnifiedCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast(`โหลดบทเรียน "${r.topic.slice(0, 26)}..." และไฟล์ทั้ง 5 ช่องขึ้นมาแก้ไขแล้ว`);
}

function saveCurriculumRow() {
  const topic = curTopicInp.value.trim();
  const level = curLevelInp.value.trim() || 'เนื้อหาพิเศษ';
  const subject = curSubjectInp.value.trim() || 'ทั่วไป';
  const term = curTermInp.value.trim() || 'หมวดทั่วไป';
  const note = curNoteInp.value.trim();
  if (!topic) return showToast('กรุณากรอกชื่อบทเรียน / หัวข้อ');

  const shareMode = (document.getElementById('curFormShareSelect')?.value || 'private');
  const sharedWithTutors = shareMode !== 'private';
  const sharedTo = sharedWithTutors ? shareMode : 'all';
  const slotFiles = {
    mainSheet: _curFormDraftSlots.mainSheet ? { ..._curFormDraftSlots.mainSheet } : null,
    pretest: _curFormDraftSlots.pretest ? { ..._curFormDraftSlots.pretest } : null,
    posttest: _curFormDraftSlots.posttest ? { ..._curFormDraftSlots.posttest } : null,
    quiz: _curFormDraftSlots.quiz ? { ..._curFormDraftSlots.quiz } : null,
    homework: _curFormDraftSlots.homework ? { ..._curFormDraftSlots.homework } : null,
  };
  const fCount = CUR_FILE_SLOTS.filter((s) => Boolean(slotFiles[s.key])).length;

  const editId = curEditId.value.trim();
  if (editId) {
    const r = curriculumSheets.find((x) => x.id === editId);
    if (r) {
      const oldTopic = r.topic;
      r.topic = topic; r.level = level; r.subject = subject; r.term = term; r.note = note;
      r.slotFiles = slotFiles;
      CUR_FILE_SLOTS.forEach((s) => { if (slotFiles[s.key] && r[s.key] === 'todo') r[s.key] = 'done'; });
      r.sharedWithTutors = sharedWithTutors;
      r.sharedTo = sharedTo;
      r.teacher = sharedWithTutors ? (sharedTo === 'all' ? 'ติวเตอร์ทุกคน' : sharedTo) : '';
      logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `บันทึกบทเรียน & ไฟล์ 5 ช่อง (${subject})`, oldTopic, `${topic} • ${fCount}/5 ไฟล์ • ${sharedWithTutors ? 'ส่งให้ติวเตอร์' : 'เฉพาะผู้บริหาร'}`);
    }
  } else {
    const newId = 'CS' + Date.now().toString().slice(-5);
    curriculumSheets.unshift({
      id: newId, topic, level, subject, term,
      mainSheet: slotFiles.mainSheet ? 'done' : 'todo',
      pretest: slotFiles.pretest ? 'done' : 'todo',
      posttest: slotFiles.posttest ? 'done' : 'todo',
      quiz: slotFiles.quiz ? 'done' : 'todo',
      homework: slotFiles.homework ? 'done' : 'todo',
      teacher: sharedWithTutors ? (sharedTo === 'all' ? 'ติวเตอร์ทุกคน' : sharedTo) : '',
      note,
      slotFiles,
      sharedWithTutors,
      sharedTo,
    });
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `เพิ่มบทเรียน & ไฟล์ 5 ช่อง (${subject})`, '-', `${topic} • ${fCount}/5 ไฟล์ • ${sharedWithTutors ? 'ส่งให้ติวเตอร์' : 'เฉพาะผู้บริหาร'}`);
  }
  saveCurriculumSheets();
  clearCurriculumForm();
  toggleCurriculumEditorDrawer(false);
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast(`บันทึก "${topic.slice(0, 26)}" (${fCount}/5 ไฟล์ • ${sharedWithTutors ? 'ส่งให้ติวเตอร์แล้ว' : 'เก็บเฉพาะผู้บริหาร'}) เรียบร้อย!`);
}

function deleteCurriculumRow(id) {
  const idx = curriculumSheets.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const removed = curriculumSheets.splice(idx, 1)[0];
  saveCurriculumSheets();
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', 'ลบบทเรียนจากตารางเตรียมชีท', removed.topic, 'ลบแล้ว');
  renderCurriculumTracker();
  showToast('ลบรายการออกจากตารางเตรียมชีทแล้ว');
}

function exportCurriculumCSV() {
  const label = (s) => (CUR_STATUS_META[s] || CUR_STATUS_META.todo).label;
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = ['ชื่อบทเรียน / หัวข้อ', 'ระดับชั้น / เนื้อหาพิเศษ', 'ชื่อวิชา', 'เทอม / พาร์ต / หมวด', 'ชีทสอนหลัก', 'โจทย์ Pre-test', 'โจทย์ Post-test', 'สอบเก็บคะแนน', 'ชีทการบ้าน', 'ผู้สอน', 'หมายเหตุ'];
  const lines = [header.map(esc).join(',')];
  curriculumSheets.forEach((r) => {
    lines.push([r.topic, r.level, r.subject, r.term, label(r.mainSheet), label(r.pretest), label(r.posttest), label(r.quiz), label(r.homework), r.teacher, r.note].map(esc).join(','));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `reanchill_curriculum_sheets_${nowStamp().slice(0, 10)}.csv`;
  a.click();
  showToast(`ส่งออกตารางเตรียมชีท ${curriculumSheets.length} บทเรียนเป็นไฟล์ CSV (เปิดใน Excel ได้ทันที) แล้ว!`);
}

function importCurriculumCSV(fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = String(e.target.result || '').replace(/^\uFEFF/, '');
    const parseCsvLine = (line) => {
      const out = []; let cur = ''; let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = !inQ;
        else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    };
    const toSt = (s) => (s.includes('เสร็จ') || s.toLowerCase() === 'done' ? 'done' : s.includes('กำลัง') || s.toLowerCase() === 'wip' ? 'wip' : 'todo');
    const rawLines = text.split(/\r?\n/).filter((l) => l.trim());
    let added = 0;
    for (let i = 1; i < rawLines.length; i++) {
      const cols = parseCsvLine(rawLines[i]);
      if (!cols[0]) continue;
      curriculumSheets.push({
        id: 'CS_IMP_' + Date.now() + '_' + i,
        topic: cols[0],
        level: cols[1] || 'เนื้อหาพิเศษ',
        subject: cols[2] || 'ทั่วไป',
        term: cols[3] || 'ทั่วไป',
        mainSheet: toSt(cols[4] || ''),
        pretest: toSt(cols[5] || ''),
        posttest: toSt(cols[6] || ''),
        quiz: toSt(cols[7] || ''),
        homework: toSt(cols[8] || ''),
        teacher: cols[9] || '',
        note: cols[10] || '',
      });
      added++;
    }
    fileInput.value = '';
    saveCurriculumSheets();
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', 'นำเข้าตารางเตรียมชีทจากไฟล์ CSV', '-', `เพิ่ม ${added} บทเรียน`);
    renderCurriculumTracker();
    showToast(`นำเข้าบทเรียนจากไฟล์ CSV สำเร็จ +${added} แถว!`);
  };
  reader.readAsText(file, 'utf-8');
}

// -------------------- 2. EXECUTIVE EXAM BANK MANAGER + QUESTION IMAGES + AI PDF/BULK EXTRACTOR --------------------
let execAiDraftQuestions = [];

function switchExecExamSubTab(sub, btn) {
  document.querySelectorAll('.exec-exambank-sub').forEach((e) => (e.style.display = 'none'));
  const target = document.getElementById('exBankSub_' + sub);
  if (target) target.style.display = 'block';
  document.querySelectorAll('#admin_exambank .subtab-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderExecExamBank();
}

function selectExecExamSetCard(setId, goToSub) {
  const sel = document.getElementById('execExamSetSelect');
  if (sel) sel.value = setId;
  renderExecExamBank();
  if (goToSub) {
    switchExecExamSubTab(goToSub, document.getElementById('exBankBtn_' + goToSub));
  }
}

function renderExecExamBank() {
  if (!document.getElementById('execExamSetSelect') || typeof examSets === 'undefined') return;
  const sel = document.getElementById('execExamSetSelect');
  const bookSel = document.getElementById('execNewExamBookId');
  if (bookSel && typeof shopBooks !== 'undefined') {
    bookSel.innerHTML = shopBooks.length
      ? shopBooks.map((b) => `<option value="${b.id}">${escHtml(b.name)}</option>`).join('')
      : '<option value="">-- ยังไม่มีหนังสือ (สร้างชุดข้อสอบอิสระได้) --</option>';
  }
  if (!examSets.length) {
    sel.innerHTML = '<option value="">-- ยังไม่มีชุดข้อสอบ (กดสร้างชุดใหม่หรือดึงจาก PDF ได้เลย) --</option>';
    const coverEl = document.getElementById('execExamActiveCover');
    if (coverEl) coverEl.src = makeCover('คลังข้อสอบ', 'พร้อมเพิ่มชุดแรก', '#39345c', '#d77e00');
    const metaBox = document.getElementById('execExamActiveMeta');
    if (metaBox) metaBox.innerHTML = '<span class="badge b-gray">0 ชุดข้อสอบ</span>';
    const setsGrid = document.getElementById('execExamSetsGrid');
    if (setsGrid) setsGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:24px; color:var(--gray-muted); border:1.5px dashed #cbd5e1; border-radius:12px;">ยังไม่มีชุดข้อสอบในคลัง — กดสร้างชุดข้อสอบใหม่ หรือใช้แถบ "นำเข้าจาก PDF" ด้านบนได้เลยครับ</div>';
    const listBox = document.getElementById('execExamQuestionsList');
    if (listBox) listBox.innerHTML = '<div style="text-align:center; padding:18px; color:var(--gray-muted);">ยังไม่มีข้อสอบในชุดที่เลือก</div>';
    refreshIcons();
    return;
  }
  const prev = sel.value || examSets[0].id;
  sel.innerHTML = examSets.map((s) => `<option value="${s.id}">${escHtml(s.title)} (${s.questions.length} ข้อ)</option>`).join('');
  sel.value = examSets.some((s) => s.id === prev) ? prev : examSets[0].id;

  const activeSet = examSets.find((s) => s.id === sel.value) || examSets[0];
  const findBook = (bookId) => (typeof shopBooks !== 'undefined' ? shopBooks : []).find((b) => b.id === bookId);
  const activeBook = activeSet ? findBook(activeSet.bookId) : null;
  const coverEl = document.getElementById('execExamActiveCover');
  if (coverEl && activeSet) {
    coverEl.src = (activeBook && activeBook.img) || makeCover(activeSet.title.slice(0, 12), 'คลังข้อสอบ', '#39345c', '#d77e00');
  }

  const metaBox = document.getElementById('execExamActiveMeta');
  if (metaBox && activeSet) {
    const imgCnt = activeSet.questions.filter((q) => q.img).length;
    metaBox.innerHTML = `<span class="badge b-blue">${activeSet.questions.length} ข้อ</span> <span class="badge b-orange">มีรูปภาพ ${imgCnt} ข้อ</span> <span class="badge b-green">ซิงค์ห้องสอบนักเรียนทันที</span>`;
  }

  // Sub-tab 1: Clean Visual Cards of All Exam Sets
  const setsGrid = document.getElementById('execExamSetsGrid');
  if (setsGrid) {
    setsGrid.innerHTML = examSets.map((s) => {
      const bk = findBook(s.bookId);
      const imgCnt = s.questions.filter((q) => q.img).length;
      const isCur = activeSet && s.id === activeSet.id;
      return `<div class="card" style="border:${isCur ? '2px solid var(--blue)' : '1px solid #e2e8f0'}; background:${isCur ? '#f8fbff' : '#fff'};">
        <div class="card-body">
          <div style="display:flex; gap:10px; align-items:flex-start; margin-bottom:10px;">
            <img src="${(bk && bk.img) || makeCover(s.title.slice(0, 12), 'ข้อสอบ', '#39345c', '#d77e00')}" style="width:54px; height:68px; object-fit:cover; border-radius:8px; border:1px solid #e2e8f0; flex-shrink:0;" />
            <div style="flex:1; min-width:0;">
              <div style="display:flex; gap:4px; flex-wrap:wrap; margin-bottom:4px;">
                ${isCur ? '<span class="badge b-blue">กำลังเลือกอยู่</span>' : ''}
                <span class="badge b-green">${s.questions.length} ข้อ</span>
                ${imgCnt ? `<span class="badge b-orange">รูป ${imgCnt} ข้อ</span>` : ''}
              </div>
              <strong style="font-size:0.86rem; color:var(--blue-deep); display:block; line-height:1.35;">${escHtml(s.title)}</strong>
              <div style="font-size:0.72rem; color:var(--gray-muted); margin-top:2px;">หนังสือ: ${escHtml(bk ? bk.name : '-')}</div>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-blue" style="flex:1;" onclick="selectExecExamSetCard('${s.id}','list')"><i data-lucide="list-checks"></i> จัดการข้อสอบ</button>
            <button type="button" class="btn btn-sm btn-orange" onclick="selectExecExamSetCard('${s.id}','ai')"><i data-lucide="file-up"></i> นำเข้า PDF</button>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  // Sub-tab 2: Filtered Question List
  const listBox = document.getElementById('execExamQuestionList');
  if (listBox && activeSet) {
    const imgF = document.getElementById('execExamListImgFilter')?.value || 'all';
    const qSearch = (document.getElementById('execExamListSearch')?.value || '').trim().toLowerCase();
    const indexed = activeSet.questions
      .map((q, qi) => ({ q, qi }))
      .filter(({ q }) => {
        if (imgF === 'with_img' && !q.img) return false;
        if (imgF === 'no_img' && q.img) return false;
        if (qSearch && !`${q.q} ${(q.opts || []).join(' ')} ${q.exp || ''}`.toLowerCase().includes(qSearch)) return false;
        return true;
      });
    listBox.innerHTML = indexed.length
      ? indexed.map(({ q, qi }) => `
      <div style="border:1px solid #e6e7ef; border-radius:12px; padding:12px; background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <strong style="color:var(--blue-deep); font-size:0.86rem;">ข้อ ${qi + 1}. ${escHtml(q.q)}</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <label class="btn btn-sm btn-outline" style="cursor:pointer; margin:0;">
              <i data-lucide="image-plus"></i> ${q.img ? 'เปลี่ยนรูป' : 'แนบรูปประกอบ'}
              <input type="file" accept="image/*" style="display:none;" onchange="execAttachQuestionImage('${activeSet.id}', ${qi}, this)" />
            </label>
            ${q.img ? `<button type="button" class="btn btn-sm btn-outline" style="color:var(--orange);" onclick="execRemoveQuestionImage('${activeSet.id}', ${qi})">ลบรูป</button>` : ''}
            <button type="button" class="btn btn-sm btn-outline" style="color:var(--red);" onclick="execDeleteQuestion('${activeSet.id}', ${qi})">ลบข้อนี้</button>
          </div>
        </div>
        ${q.img ? `<div style="margin:6px 0 8px;"><img src="${q.img}" style="max-width:340px; max-height:170px; border-radius:10px; border:1px solid #d1d5db; object-fit:contain; background:#fafafa;"/></div>` : ''}
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:6px; font-size:0.78rem; margin-bottom:6px;">
          ${q.opts.map((o, oi) => `<div style="padding:5px 8px; border-radius:8px; border:1px solid ${oi === q.ans ? '#6ee7b7' : '#e5e7eb'}; background:${oi === q.ans ? '#ecfdf5' : '#f9fafb'}; font-weight:${oi === q.ans ? '700' : '400'}; color:${oi === q.ans ? '#065f46' : '#374151'};">${escHtml(o)} ${oi === q.ans ? '✓' : ''}</div>`).join('')}
        </div>
        <div style="font-size:0.75rem; color:var(--gray-muted);"><strong>เฉลยละเอียด:</strong> ${escHtml(q.exp || '-')}</div>
      </div>`).join('')
      : '<div style="text-align:center; padding:22px; color:var(--gray-muted);">ไม่พบข้อสอบตามตัวกรองที่เลือก</div>';
  }
  renderExecAiDraftList();
  refreshIcons();
}

function execCreateExamSet() {
  const title = (document.getElementById('execNewExamTitle')?.value || '').trim();
  const bookId = document.getElementById('execNewExamBookId')?.value || 'SH1';
  if (!title) return showToast('กรุณากรอกชื่อชุดข้อสอบใหม่');
  const newId = 'EX_' + Date.now().toString().slice(-5);
  examSets.push({ id: newId, bookId, title, questions: [] });
  persistExamSets();
  document.getElementById('execNewExamTitle').value = '';
  document.getElementById('execExamSetSelect').value = newId;
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', 'สร้างชุดคลังข้อสอบใหม่', '-', title);
  renderExecExamBank();
  if (typeof renderStudentPortal === 'function') renderStudentPortal();
  showToast(`สร้างชุดข้อสอบ "${title}" เรียบร้อยแล้ว!`);
}

function execAddSingleQuestion() {
  const setId = document.getElementById('execExamSetSelect')?.value;
  const set = examSets.find((s) => s.id === setId);
  if (!set) return;
  const qText = (document.getElementById('exqStem')?.value || '').trim();
  const o0 = (document.getElementById('exqOpt0')?.value || '').trim();
  const o1 = (document.getElementById('exqOpt1')?.value || '').trim();
  const o2 = (document.getElementById('exqOpt2')?.value || '').trim();
  const o3 = (document.getElementById('exqOpt3')?.value || '').trim();
  const ans = Number(document.getElementById('exqAns')?.value || 0);
  const exp = (document.getElementById('exqExp')?.value || '').trim() || 'ตรวจสอบขั้นตอนการคำนวณและเฉลยจากหนังสือสรุป';
  if (!qText || !o0 || !o1 || !o2 || !o3) return showToast('กรุณากรอกโจทย์และตัวเลือกให้ครบทั้ง ก / ข / ค / ง');

  const opts = [
    o0.startsWith('ก.') ? o0 : 'ก. ' + o0,
    o1.startsWith('ข.') ? o1 : 'ข. ' + o1,
    o2.startsWith('ค.') ? o2 : 'ค. ' + o2,
    o3.startsWith('ง.') ? o3 : 'ง. ' + o3,
  ];
  const commit = (imgData) => {
    set.questions.push({ q: qText, opts, ans, exp, img: imgData || '' });
    persistExamSets();
    logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `เพิ่มข้อสอบใหม่ใน ${set.title}`, '-', `${qText.slice(0, 45)} ${imgData ? '(มีรูปภาพ)' : ''}`);
    ['exqStem', 'exqOpt0', 'exqOpt1', 'exqOpt2', 'exqOpt3', 'exqExp', 'exqImgFile'].forEach((id) => {
      const el = document.getElementById(id); if (el) el.value = '';
    });
    renderExecExamBank();
    if (typeof renderStudentPortal === 'function') renderStudentPortal();
    showToast(`เพิ่มข้อสอบข้อที่ ${set.questions.length} ลงชุด "${set.title}" แล้ว!`);
  };
  const fileEl = document.getElementById('exqImgFile');
  if (fileEl && fileEl.files && fileEl.files[0]) {
    const r = new FileReader();
    r.onload = (e) => commit(e.target.result);
    r.readAsDataURL(fileEl.files[0]);
  } else {
    commit('');
  }
}

function execAttachQuestionImage(setId, qi, fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const set = examSets.find((s) => s.id === setId);
  if (!set || !set.questions[qi]) return;
  const r = new FileReader();
  r.onload = (e) => {
    set.questions[qi].img = e.target.result;
    persistExamSets();
    logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `แนบรูปภาพประกอบข้อสอบข้อ ${qi + 1}`, '-', set.title);
    renderExecExamBank();
    if (typeof renderStudentPortal === 'function') renderStudentPortal();
    showToast(`แนบรูปภาพประกอบข้อที่ ${qi + 1} เรียบร้อยแล้ว!`);
  };
  r.readAsDataURL(file);
}

function execRemoveQuestionImage(setId, qi) {
  const set = examSets.find((s) => s.id === setId);
  if (!set || !set.questions[qi]) return;
  set.questions[qi].img = '';
  persistExamSets();
  renderExecExamBank();
  showToast(`ลบรูปประกอบข้อที่ ${qi + 1} แล้ว`);
}

function execDeleteQuestion(setId, qi) {
  const set = examSets.find((s) => s.id === setId);
  if (!set || !set.questions[qi]) return;
  set.questions.splice(qi, 1);
  persistExamSets();
  renderExecExamBank();
  if (typeof renderStudentPortal === 'function') renderStudentPortal();
  showToast('ลบข้อสอบออกจากชุดนี้แล้ว');
}

// Smart Thai Exam Parser (handles numbered questions + ก/ข/ค/ง or A/B/C/D + เฉลย + คำอธิบาย)
function parseThaiExamText(rawText) {
  const cleaned = String(rawText || '').replace(/\r/g, '\n').trim();
  if (!cleaned) return [];
  // Split by question numbering like "1.", "ข้อ 1.", "1)"
  const blocks = cleaned.split(/\n(?=(?:ข้อ\s*)?\d+\s*[.)]\s+)/g).map((b) => b.trim()).filter(Boolean);
  const parsed = [];
  const ansMap = { 'ก': 0, 'ข': 1, 'ค': 2, 'ง': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3, '1': 0, '2': 1, '3': 2, '4': 3 };

  blocks.forEach((blk) => {
    const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    let stem = lines[0].replace(/^(?:ข้อ\s*)?\d+\s*[.)]\s*/, '').trim();
    const opts = ['', '', '', ''];
    let ans = 0;
    let exp = '';
    const extraStem = [];

    for (let i = 1; i < lines.length; i++) {
      const l = lines[i];
      const mOpt = l.match(/^(ก|ข|ค|ง|A|B|C|D)\s*[.)]\s*(.+)/i);
      const mAns = l.match(/^(?:เฉลย|คำตอบ|ตอบ|Answer)\s*[:：]?\s*(ก|ข|ค|ง|A|B|C|D|[1-4])/i);
      const mExp = l.match(/^(?:คำอธิบาย|วิธีคิด|เหตุผล|Explanation)\s*[:：]?\s*(.+)/i);
      if (mOpt) {
        const idx = ansMap[mOpt[1].toLowerCase()];
        const thaiPrefix = ['ก. ', 'ข. ', 'ค. ', 'ง. '][idx];
        opts[idx] = thaiPrefix + mOpt[2].trim();
      } else if (mAns) {
        ans = ansMap[mAns[1].toLowerCase()] ?? 0;
      } else if (mExp) {
        exp = mExp[1].trim();
      } else if (!opts[0]) {
        extraStem.push(l);
      }
    }
    if (extraStem.length) stem += ' ' + extraStem.join(' ');
    // Also detect inline choices on the same line: "ก. ... ข. ... ค. ... ง. ..."
    if (!opts[0] || !opts[1]) {
      const inlineMatch = blk.match(/ก\.\s*(.+?)\s+ข\.\s*(.+?)\s+ค\.\s*(.+?)\s+ง\.\s*([^\n]+)/);
      if (inlineMatch) {
        opts[0] = 'ก. ' + inlineMatch[1].trim();
        opts[1] = 'ข. ' + inlineMatch[2].trim();
        opts[2] = 'ค. ' + inlineMatch[3].trim();
        opts[3] = 'ง. ' + inlineMatch[4].trim();
        stem = stem.split(/\s*ก\.\s*/)[0].trim();
      }
    }
    if (stem && opts.filter(Boolean).length >= 2) {
      parsed.push({
        q: stem,
        opts: opts.map((o, idx) => o || ['ก. (เติมตัวเลือก ก)', 'ข. (เติมตัวเลือก ข)', 'ค. (เติมตัวเลือก ค)', 'ง. (เติมตัวเลือก ง)'][idx]),
        ans,
        exp: exp || 'สกัดโดย AI อัตโนมัติ (สามารถแก้ไขคำอธิบายเพิ่มเติมได้)',
        img: '',
      });
    }
  });
  return parsed;
}

function loadPdfJsLib() {
  return new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve(window.pdfjsLib);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      } else reject(new Error('โหลด PDF.js ไม่สำเร็จ'));
    };
    s.onerror = () => reject(new Error('ไม่สามารถโหลดตัวอ่าน PDF จาก CDN ได้'));
    document.head.appendChild(s);
  });
}

async function execAiExtractFromPdf(fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const statusEl = document.getElementById('execPdfExtractStatus');
  if (statusEl) statusEl.innerHTML = `<span class="badge b-yellow">⏳ AI กำลังอ่านไฟล์ PDF "${escHtml(file.name)}" และแยกข้อสอบอัตโนมัติ...</span>`;
  try {
    const pdfjs = await loadPdfJsLib();
    const buf = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: buf }).promise;
    let fullText = '';
    for (let p = 1; p <= Math.min(pdf.numPages, 25); p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const pageStr = tc.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join('');
      fullText += pageStr + '\n';
    }
    const ta = document.getElementById('execBulkExamText');
    if (ta) ta.value = fullText.trim();
    const extracted = parseThaiExamText(fullText);
    execAiDraftQuestions = extracted;
    if (statusEl) {
      statusEl.innerHTML = extracted.length
        ? `<span class="badge b-green">✅ อ่าน PDF สำเร็จ (${pdf.numPages} หน้า) — AI สกัดข้อสอบได้ ${extracted.length} ข้อ! ตรวจสอบ/แนบรูปด้านล่างแล้วกดนำเข้าได้เลย</span>`
        : `<span class="badge b-orange">อ่านข้อความจาก PDF (${pdf.numPages} หน้า) ลงช่องด้านล่างแล้ว (หากเป็น PDF สแกนภาพ หรือรูปแบบข้อต่างออกไป สามารถปรับจัดบรรทัดแล้วกด "AI แยกข้อสอบ" ได้ทันที)</span>`;
    }
    renderExecAiDraftList();
  } catch (err) {
    if (statusEl) statusEl.innerHTML = `<span class="badge b-red">ไม่สามารถอ่านไฟล์ PDF นี้ได้: ${escHtml(err.message || err)}</span>`;
  }
}

function execParseBulkExamText() {
  const raw = (document.getElementById('execBulkExamText')?.value || '').trim();
  if (!raw) return showToast('กรุณาอัปโหลดไฟล์ PDF หรือวางข้อความข้อสอบในช่องก่อนครับ');
  const extracted = parseThaiExamText(raw);
  if (!extracted.length) return showToast('ยังไม่พบรูปแบบข้อสอบ (แนะนำให้ขึ้นต้นแต่ละข้อด้วย 1. ตามด้วย ก. ข. ค. ง. และ เฉลย: ค)');
  execAiDraftQuestions = extracted;
  renderExecAiDraftList();
  showToast(`AI แยกข้อสอบได้ทั้งหมด ${extracted.length} ข้อ! ตรวจสอบและแนบรูปภาพรายข้อได้เลย`);
}

function execLoadSampleBulkText() {
  const ta = document.getElementById('execBulkExamText');
  if (!ta) return;
  ta.value = `1. จากรูปสามเหลี่ยมมุมฉาก ABC มีด้านประกอบมุมฉากยาว 6 ซม. และ 8 ซม. ด้านตรงข้ามมุมฉากยาวกี่เซนติเมตร?
ก. 9 ซม.
ข. 10 ซม.
ค. 12 ซม.
ง. 14 ซม.
เฉลย: ข
คำอธิบาย: จากทฤษฎีบทพีทาโกรัส c² = 6² + 8² = 36 + 64 = 100 ดังนั้น c = 10 ซม.

2. วงจรไฟฟ้าที่มีความต้านทาน 4 โอห์ม ต่อกับแหล่งจ่ายไฟ 12 โวลต์ จะมีกระแสไฟฟ้าไหลกี่แอมแปร์?
ก. 2 แอมแปร์
ข. 3 แอมแปร์
ค. 4 แอมแปร์
ง. 6 แอมแปร์
เฉลย: ข
คำอธิบาย: จากกฎของโอห์ม I = V / R = 12 / 4 = 3 แอมแปร์`;
  execParseBulkExamText();
}

function execAttachDraftImg(idx, fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file || !execAiDraftQuestions[idx]) return;
  const r = new FileReader();
  r.onload = (e) => { execAiDraftQuestions[idx].img = e.target.result; renderExecAiDraftList(); };
  r.readAsDataURL(file);
}

function renderExecAiDraftList() {
  const box = document.getElementById('execAiDraftContainer');
  if (!box) return;
  if (!execAiDraftQuestions.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `
    <div style="border:1.5px solid #93c5fd; background:#eff6ff; border-radius:14px; padding:14px; margin-top:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong style="color:var(--blue-deep);">✨ พรีวิวข้อสอบที่ AI สกัดได้ (${execAiDraftQuestions.length} ข้อ) — แนบรูปและปรับเฉลยได้ก่อนนำเข้า</strong>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-sm btn-green" onclick="execCommitAiDraftQuestions()"><i data-lucide="check-circle"></i> นำเข้าทั้งหมด (${execAiDraftQuestions.length} ข้อ) ลงชุดข้อสอบที่เลือก</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="execAiDraftQuestions=[]; renderExecAiDraftList();">ล้าง</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${execAiDraftQuestions.map((dq, i) => `
          <div style="background:#fff; border:1px solid #dbeafe; border-radius:10px; padding:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <strong style="font-size:0.83rem; color:var(--blue-deep);">ร่างข้อ ${i + 1}. ${escHtml(dq.q)}</strong>
              <div style="display:flex; gap:6px; align-items:center;">
                <select class="form-control" style="padding:3px 6px; font-size:0.74rem; width:auto;" onchange="execAiDraftQuestions[${i}].ans=Number(this.value)">
                  <option value="0" ${dq.ans === 0 ? 'selected' : ''}>เฉลย: ก</option>
                  <option value="1" ${dq.ans === 1 ? 'selected' : ''}>เฉลย: ข</option>
                  <option value="2" ${dq.ans === 2 ? 'selected' : ''}>เฉลย: ค</option>
                  <option value="3" ${dq.ans === 3 ? 'selected' : ''}>เฉลย: ง</option>
                </select>
                <label class="btn btn-sm btn-outline" style="cursor:pointer; margin:0; padding:3px 8px; font-size:0.72rem;">
                  <i data-lucide="image"></i> ${dq.img ? 'เปลี่ยนรูป' : 'แนบรูป'}
                  <input type="file" accept="image/*" style="display:none;" onchange="execAttachDraftImg(${i}, this)" />
                </label>
                <button type="button" class="btn btn-sm btn-outline" style="padding:3px 7px; color:var(--red);" onclick="execAiDraftQuestions.splice(${i},1); renderExecAiDraftList();">✕</button>
              </div>
            </div>
            ${dq.img ? `<img src="${dq.img}" style="max-height:110px; border-radius:8px; border:1px solid #d1d5db; margin-bottom:6px;"/>` : ''}
            <div style="font-size:0.75rem; color:var(--gray-mid);">${dq.opts.map((o) => escHtml(o)).join(' &nbsp;|&nbsp; ')}</div>
            <div style="font-size:0.72rem; color:var(--blue); margin-top:3px;">คำอธิบาย: ${escHtml(dq.exp)}</div>
          </div>`).join('')}
      </div>
    </div>`;
  refreshIcons();
}

function execCommitAiDraftQuestions() {
  const setId = document.getElementById('execExamSetSelect')?.value;
  const set = examSets.find((s) => s.id === setId);
  if (!set || !execAiDraftQuestions.length) return;
  const count = execAiDraftQuestions.length;
  execAiDraftQuestions.forEach((dq) => set.questions.push({ ...dq }));
  execAiDraftQuestions = [];
  persistExamSets();
  logAudit('แอดมินเมย์', 'คอร์ส/ราคา', `นำเข้าข้อสอบแบบกลุ่ม/AI PDF (+${count} ข้อ)`, '-', `${set.title} (รวม ${set.questions.length} ข้อ)`);
  if (document.getElementById('execBulkExamText')) execBulkExamText.value = '';
  renderExecExamBank();
  if (typeof renderStudentPortal === 'function') renderStudentPortal();
  showToast(`นำเข้าข้อสอบ +${count} ข้อลง "${set.title}" เรียบร้อยแล้ว! (ซิงค์เข้าห้องสอบนักเรียนทันที)`);
}
