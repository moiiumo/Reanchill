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

// Ensure every curriculum row has central-files & tutor-sharing metadata (seed 2 demo shared files on first load)
function ensureCurriculumFileFields() {
  if (typeof curriculumSheets === 'undefined') return;
  curriculumSheets.forEach((r, idx) => {
    if (!Array.isArray(r.files)) {
      if (idx === 0) {
        r.files = [{ id: 'CF_DEMO_1', name: 'ชีทหลัก_หรม_ครน_ป6_เข้าม1.pdf', sizeLabel: '1.4 MB', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' }];
        r.sharedWithTutors = true;
        r.sharedTo = 'all';
      } else if (idx === 1) {
        r.files = [{ id: 'CF_DEMO_2', name: 'ชีทหลัก_เศษส่วน_ร้อยละ_ป6.pdf', sizeLabel: '1.8 MB', url: '', isDemo: true, uploadedAt: '10 ธ.ค. 2026' }];
        r.sharedWithTutors = true;
        r.sharedTo = 'ครูพี่บอส';
      } else {
        r.files = [];
      }
    }
    if (typeof r.sharedWithTutors !== 'boolean') r.sharedWithTutors = false;
    if (!r.sharedTo) r.sharedTo = 'all';
  });
}

let _curFormDraftFiles = [];

function renderCurFormAttachedFiles() {
  const box = document.getElementById('curFormAttachedFilesList');
  if (!box) return;
  if (!_curFormDraftFiles.length) {
    box.innerHTML = '<span style="font-size:0.74rem; color:var(--gray-muted);">ยังไม่มีไฟล์แนบในฟอร์มนี้ (อัปโหลดไฟล์ PDF/Word/รูปภาพ หรือแนบลิงก์ Google Drive ด้านบนได้เลย)</span>';
    return;
  }
  box.innerHTML = _curFormDraftFiles.map((f, idx) => `
    <span style="display:inline-flex; align-items:center; gap:6px; background:#fff; border:1px solid #cbd5e1; border-radius:999px; padding:4px 10px; font-size:0.74rem; color:var(--blue-deep);">
      <span>📄 ${escHtml(f.name)} ${f.sizeLabel ? `(${escHtml(f.sizeLabel)})` : ''}</span>
      <button type="button" style="border:none; background:none; color:var(--red); cursor:pointer; font-weight:700; padding:0;" onclick="_curFormDraftFiles.splice(${idx},1); renderCurFormAttachedFiles();" title="ลบไฟล์นี้">✕</button>
    </span>`).join('');
}

function onCurFormFilesSelected(fileInput) {
  const fl = fileInput && fileInput.files ? Array.from(fileInput.files) : [];
  if (!fl.length) return;
  fl.forEach((file) => {
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb >= 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB';
    if (file.size <= 1.5 * 1024 * 1024) {
      const r = new FileReader();
      r.onload = (e) => {
        _curFormDraftFiles.push({ id: 'CF_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), name: file.name, sizeLabel, dataUrl: e.target.result, url: '', uploadedAt: nowStamp().slice(0, 10) });
        renderCurFormAttachedFiles();
      };
      r.readAsDataURL(file);
    } else {
      _curFormDraftFiles.push({ id: 'CF_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), name: file.name, sizeLabel, dataUrl: '', url: URL.createObjectURL(file), uploadedAt: nowStamp().slice(0, 10) });
      renderCurFormAttachedFiles();
    }
  });
  fileInput.value = '';
}

function addCurFormDraftLink() {
  const inp = document.getElementById('curFormLinkUrl');
  const url = (inp ? inp.value : '').trim();
  if (!url) return showToast('กรุณาวางลิงก์ไฟล์ชีท (Google Drive / PDF URL) ก่อนกดแนบ');
  const topicHint = (document.getElementById('curTopicInp')?.value || 'ชีทสอน').trim().slice(0, 22);
  _curFormDraftFiles.push({ id: 'CF_' + Date.now(), name: `ลิงก์ชีท_${topicHint}`, sizeLabel: 'ลิงก์ออนไลน์', dataUrl: '', url, uploadedAt: nowStamp().slice(0, 10) });
  if (inp) inp.value = '';
  renderCurFormAttachedFiles();
  showToast('แนบลิงก์ไฟล์ชีทลงในฟอร์มแล้ว!');
}

function syncCurFormShareTutorOptions() {
  const sel = document.getElementById('curFormShareSelect');
  if (!sel || typeof tutors === 'undefined') return;
  const prev = sel.value || 'private';
  sel.innerHTML = `<option value="private">🔒 เก็บเฉพาะผู้บริหาร (ยังไม่ส่งให้ติวเตอร์)</option><option value="all">📤 เปิดสิทธิ์ส่งให้ติวเตอร์ทุกคน</option>` +
    tutors.map((t) => `<option value="${escHtml(t.nick)}">📤 ส่งเฉพาะ ${escHtml(t.nick)}</option>`).join('');
  sel.value = [...sel.options].some((o) => o.value === prev) ? prev : 'private';
}

function renderCurriculumTracker() {
  if (!document.getElementById('curTrackerTbody') || typeof curriculumSheets === 'undefined') return;
  ensureCurriculumFileFields();
  syncCurFormShareTutorOptions();
  renderCurFormAttachedFiles();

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

  // Populate datalists for Add/Edit form so Executive can pick existing OR type new ones freely!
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
    if (curSt === 'has_files' && !(r.files && r.files.length)) return false;
    if (curSt === 'shared_tutor' && !r.sharedWithTutors) return false;
    if (curSt === 'done_all' && !(r.mainSheet === 'done' && r.pretest === 'done' && r.posttest === 'done' && r.quiz === 'done' && r.homework === 'done')) return false;
    if (curSt === 'has_wip' && ![r.mainSheet, r.pretest, r.posttest, r.quiz, r.homework].includes('wip')) return false;
    if (curSt === 'not_done' && r.mainSheet === 'done' && r.pretest === 'done' && r.posttest === 'done' && r.quiz === 'done' && r.homework === 'done') return false;
    if (q && !`${r.topic} ${r.level} ${r.subject} ${r.term} ${r.teacher} ${r.note}`.toLowerCase().includes(q)) return false;
    return true;
  });

  // KPI Cards for filtered scope
  const kpiBox = document.getElementById('curTrackerKpis');
  if (kpiBox) {
    const n = Math.max(1, filtered.length);
    const cnt = (field) => filtered.filter((r) => r[field] === 'done').length;
    const pct = (c) => Math.round((c / n) * 100);
    kpiBox.innerHTML = `
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">บทเรียนที่แสดง / ทั้งหมด</div><div style="font-size:1.35rem; font-weight:700; color:var(--blue-deep);">${filtered.length} / ${curriculumSheets.length}</div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">ชีทสอนหลักพร้อมแล้ว</div><div style="font-size:1.35rem; font-weight:700; color:var(--green);">${cnt('mainSheet')} <span style="font-size:0.82rem;">(${pct(cnt('mainSheet'))}%)</span></div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">Pre-test / Post-test เสร็จ</div><div style="font-size:1.35rem; font-weight:700; color:var(--orange);">${cnt('pretest')} / ${cnt('posttest')}</div></div></div>
      <div class="card"><div class="card-body" style="padding:12px;"><div style="font-size:0.74rem; color:var(--gray-muted);">สอบเก็บคะแนน / การบ้านเสร็จ</div><div style="font-size:1.35rem; font-weight:700; color:var(--blue);">${cnt('quiz')} / ${cnt('homework')}</div></div></div>`;
  }

  const renderBtn = (id, field, val) => {
    const m = CUR_STATUS_META[val] || CUR_STATUS_META.todo;
    return `<button type="button" class="badge ${m.cls}" style="border:none; cursor:pointer; font-size:0.7rem; padding:4px 7px; white-space:nowrap;" onclick="cycleCurriculumStatus('${id}','${field}')" title="คลิกเพื่อสลับสถานะ (ยังไม่ทำ → กำลังทำ → เสร็จแล้ว)">${m.icon} ${m.label}</button>`;
  };

  const tbody = document.getElementById('curTrackerTbody');
  tbody.innerHTML = filtered.length
    ? filtered.map((r, i) => {
      const files = r.files || [];
      return `
      <tr>
        <td style="font-size:0.74rem; color:var(--gray-muted); text-align:center;">${i + 1}</td>
        <td style="min-width:210px;"><strong style="color:var(--blue-deep); font-size:0.82rem;">${escHtml(r.topic)}</strong></td>
        <td><span class="badge b-blue" style="font-size:0.69rem;">${escHtml(r.level)}</span></td>
        <td><span class="badge b-orange" style="font-size:0.69rem;">${escHtml(r.subject)}</span></td>
        <td style="font-size:0.75rem; color:var(--gray-mid); min-width:125px;">${escHtml(r.term)}</td>
        <td style="text-align:center;">${renderBtn(r.id, 'mainSheet', r.mainSheet)}</td>
        <td style="text-align:center;">${renderBtn(r.id, 'pretest', r.pretest)}</td>
        <td style="text-align:center;">${renderBtn(r.id, 'posttest', r.posttest)}</td>
        <td style="text-align:center;">${renderBtn(r.id, 'quiz', r.quiz)}</td>
        <td style="text-align:center;">${renderBtn(r.id, 'homework', r.homework)}</td>
        <td style="text-align:center; min-width:165px;">
          <div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
            ${files.length
              ? `<button type="button" class="badge b-blue" style="border:none; cursor:pointer; font-size:0.69rem;" onclick="openCurriculumFile('${r.id}','${files[0].id}')" title="${files.map(f => escHtml(f.name)).join(', ')}">📄 ${files.length} ไฟล์ (กดเปิด)</button>`
              : `<button type="button" class="badge b-gray" style="border:none; cursor:pointer; font-size:0.68rem;" onclick="editCurriculumRow('${r.id}')">+ แนบไฟล์ด้านบน</button>`}
            <button type="button" class="badge ${r.sharedWithTutors ? 'b-green' : 'b-gray'}" style="border:none; cursor:pointer; font-size:0.68rem;" onclick="toggleCurriculumTutorShare('${r.id}')" title="คลิกเพื่อสลับเปิด/ปิดสิทธิ์ส่งให้ติวเตอร์">
              ${r.sharedWithTutors ? `📤 ${r.sharedTo === 'all' ? 'ส่งทุกคน' : escHtml(r.sharedTo)}` : '🔒 เฉพาะผู้บริหาร'}
            </button>
          </div>
        </td>
        <td style="min-width:105px;"><input class="form-control" style="padding:4px 7px; font-size:0.75rem;" value="${escHtml(r.teacher || '')}" placeholder="ระบุผู้สอน" onchange="updateCurriculumInlineField('${r.id}','teacher',this.value)" /></td>
        <td style="min-width:125px;"><input class="form-control" style="padding:4px 7px; font-size:0.75rem;" value="${escHtml(r.note || '')}" placeholder="หมายเหตุ..." onchange="updateCurriculumInlineField('${r.id}','note',this.value)" /></td>
        <td style="white-space:nowrap;">
          <button type="button" class="btn btn-sm btn-yellow" style="padding:3px 7px;" onclick="editCurriculumRow('${r.id}')">แก้ / อัปไฟล์</button>
          <button type="button" class="btn btn-sm btn-outline" style="padding:3px 7px; color:var(--red);" onclick="deleteCurriculumRow('${r.id}')">ลบ</button>
        </td>
      </tr>`;
    }).join('')
    : '<tr><td colspan="14" style="text-align:center; padding:20px; color:var(--gray-muted);">ไม่พบรายการบทเรียนตามตัวกรองที่เลือก</td></tr>';
}

function uploadCurriculumFile(rowId, fileInput) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  ensureCurriculumFileFields();
  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = sizeKb >= 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB';

  const saveMeta = (dataUrl) => {
    const fileObj = { id: 'CF_' + Date.now(), name: file.name, sizeLabel, dataUrl: dataUrl || '', url: '', uploadedAt: nowStamp().slice(0, 10) };
    row.files.push(fileObj);
    if (row.mainSheet === 'todo') row.mainSheet = 'done';
    try { saveCurriculumSheets(); } catch (_) {
      // If DataURL exceeds localStorage quota, keep object URL for current session and strip heavy dataUrl before persisting
      const objUrl = URL.createObjectURL(file);
      fileObj.dataUrl = '';
      fileObj.url = objUrl;
      saveCurriculumSheets();
    }
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `อัปโหลดไฟล์ชีทส่วนกลาง (${row.topic.slice(0, 32)})`, '-', `${file.name} (${sizeLabel})`);
    fileInput.value = '';
    renderCurriculumTracker();
    if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
    showToast(`อัปโหลดไฟล์ "${file.name}" ลงคลังส่วนกลางแล้ว! (กดปุ่ม "🔒 เฉพาะผู้บริหาร" เพื่อเปิดส่งให้ติวเตอร์)`);
  };

  if (file.size <= 1.5 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = (e) => saveMeta(e.target.result);
    reader.readAsDataURL(file);
  } else {
    const objUrl = URL.createObjectURL(file);
    row.files.push({ id: 'CF_' + Date.now(), name: file.name, sizeLabel, dataUrl: '', url: objUrl, uploadedAt: nowStamp().slice(0, 10) });
    if (row.mainSheet === 'todo') row.mainSheet = 'done';
    saveCurriculumSheets();
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `อัปโหลดไฟล์ชีทส่วนกลาง (${row.topic.slice(0, 32)})`, '-', `${file.name} (${sizeLabel})`);
    fileInput.value = '';
    renderCurriculumTracker();
    if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
    showToast(`อัปโหลดไฟล์ "${file.name}" (${sizeLabel}) เรียบร้อยแล้ว!`);
  }
}

function addCurriculumFileLink(rowId) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  const url = prompt('วางลิงก์ไฟล์ชีทส่วนกลาง (Google Drive / PDF URL):', 'https://drive.google.com/...');
  if (!url || !url.trim()) return;
  const name = prompt('ตั้งชื่อไฟล์ที่จะแสดงให้ติวเตอร์เห็น:', `ชีท_${row.subject}_${row.topic.slice(0, 20)}.pdf`) || 'ลิงก์ไฟล์ชีทสอน';
  ensureCurriculumFileFields();
  row.files.push({ id: 'CF_' + Date.now(), name: name.trim(), sizeLabel: 'ลิงก์ออนไลน์', dataUrl: '', url: url.trim(), uploadedAt: nowStamp().slice(0, 10) });
  if (row.mainSheet === 'todo') row.mainSheet = 'done';
  saveCurriculumSheets();
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `แนบลิงก์ชีทส่วนกลาง (${row.topic.slice(0, 32)})`, '-', name.trim());
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast(`แนบลิงก์ไฟล์ "${name.trim()}" เรียบร้อยแล้ว!`);
}

function openCurriculumFile(rowId, fileId) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  const f = row && (row.files || []).find((x) => x.id === fileId);
  if (!f) return;
  if (f.dataUrl) {
    const a = document.createElement('a');
    a.href = f.dataUrl;
    a.download = f.name;
    a.click();
    showToast(`กำลังดาวน์โหลดไฟล์ "${f.name}"`);
  } else if (f.url) {
    window.open(f.url, '_blank');
  } else {
    showToast(`ไฟล์ตัวอย่าง "${f.name}" — อัปโหลดไฟล์ PDF/Word จริงหรือแนบลิงก์ Google Drive เพื่อดาวน์โหลดจริงได้เลยครับ`);
  }
}

function deleteCurriculumFile(rowId, fileId) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row || !Array.isArray(row.files)) return;
  row.files = row.files.filter((x) => x.id !== fileId);
  saveCurriculumSheets();
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast('ลบไฟล์ออกจากบทเรียนนี้แล้ว');
}

function toggleCurriculumTutorShare(rowId) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  ensureCurriculumFileFields();
  if (!row.sharedWithTutors && !(row.files && row.files.length)) {
    showToast('แนะนำให้อัปโหลดไฟล์ชีทก่อนส่งให้ติวเตอร์ (เปิดสิทธิ์ไว้ให้แล้ว สามารถอัปโหลดไฟล์เพิ่มได้ทันที)');
  }
  row.sharedWithTutors = !row.sharedWithTutors;
  saveCurriculumSheets();
  const targetLbl = row.sharedTo === 'all' ? 'ติวเตอร์ทุกคน' : row.sharedTo;
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `${row.sharedWithTutors ? 'เปิดสิทธิ์ส่งชีทให้ติวเตอร์' : 'ปิดสิทธิ์ชีทติวเตอร์'}: ${row.topic.slice(0, 32)}`, '-', row.sharedWithTutors ? `ส่งให้ ${targetLbl}` : 'เฉพาะผู้บริหาร');
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast(row.sharedWithTutors ? `เปิดสิทธิ์ส่งชีท "${row.topic.slice(0, 26)}..." ให้ ${targetLbl} แล้ว!` : 'ปิดสิทธิ์การมองเห็นจากติวเตอร์แล้ว (เฉพาะผู้บริหาร)');
}

function setCurriculumTutorTarget(rowId, targetVal) {
  const row = curriculumSheets.find((r) => r.id === rowId);
  if (!row) return;
  row.sharedTo = targetVal || 'all';
  saveCurriculumSheets();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
}

// -------------------- 1B. TUTOR PORTAL APPROVED CENTRAL SHEETS VIEW --------------------
function renderTutorSharedSheets() {
  const box = document.getElementById('tutorSharedSheetsList');
  if (!box || typeof curriculumSheets === 'undefined') return;
  ensureCurriculumFileFields();
  const activeTutorName = 'ครูพี่บอส';
  const sjSel = document.getElementById('tutSheetSubjFilter');
  const qInp = document.getElementById('tutSheetSearch');

  const allowed = curriculumSheets.filter(
    (r) => r.sharedWithTutors && (r.sharedTo === 'all' || r.sharedTo === activeTutorName)
  );
  const subjects = [...new Set(allowed.map((r) => r.subject).filter(Boolean))];
  if (sjSel) {
    const prev = sjSel.value || 'all';
    sjSel.innerHTML = '<option value="all">ทุกวิชาที่ได้รับสิทธิ์</option>' + subjects.map((s) => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('');
    sjSel.value = subjects.includes(prev) ? prev : 'all';
  }
  const fSubj = sjSel ? sjSel.value : 'all';
  const q = (qInp ? qInp.value : '').trim().toLowerCase();
  const list = allowed.filter((r) => (fSubj === 'all' || r.subject === fSubj) && (!q || `${r.topic} ${r.level} ${r.subject} ${r.term}`.toLowerCase().includes(q)));

  const cntEl = document.getElementById('tutorSharedSheetsCount');
  if (cntEl) cntEl.textContent = `ได้รับสิทธิ์จากผู้บริหาร ${allowed.length} บทเรียน`;

  if (!list.length) {
    box.innerHTML = '<div style="text-align:center; padding:26px; color:var(--gray-muted); background:#fff; border-radius:14px; border:1px dashed #cbd5e1;">ยังไม่มีไฟล์ชีทที่ผู้บริหารเปิดสิทธิ์ส่งให้ในหมวดนี้ (ติวเตอร์จะเห็นเฉพาะไฟล์ที่ผู้บริหารกดเปิดส่งให้เท่านั้น)</div>';
    return;
  }
  box.innerHTML = list.map((r) => `
    <div style="border:1.5px solid #c7d2fe; background:#fff; border-radius:14px; padding:14px 16px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
        <div>
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:4px;">
            <span class="badge b-blue">${escHtml(r.level)}</span>
            <span class="badge b-orange">${escHtml(r.subject)}</span>
            <span class="badge b-gray">${escHtml(r.term)}</span>
            <span class="badge b-green">อนุมัติโดยผู้บริหาร (${r.sharedTo === 'all' ? 'ติวเตอร์ทุกคน' : escHtml(r.sharedTo)})</span>
          </div>
          <strong style="color:var(--blue-deep); font-size:0.95rem;">${escHtml(r.topic)}</strong>
          ${r.note ? `<div style="font-size:0.78rem; color:var(--gray-mid); margin-top:3px;">หมายเหตุผู้บริหาร: ${escHtml(r.note)}</div>` : ''}
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
        ${(r.files || []).length
          ? r.files.map((f) => `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:8px 12px;">
              <div><strong style="font-size:0.83rem; color:var(--blue-deep);">📄 ${escHtml(f.name)}</strong> <span style="font-size:0.73rem; color:var(--gray-muted);">• ${escHtml(f.sizeLabel || '')} • อัปโหลด ${escHtml(f.uploadedAt || '')}</span></div>
              <button type="button" class="btn btn-sm btn-blue" onclick="openCurriculumFile('${r.id}','${f.id}')"><i data-lucide="download"></i> เปิดดู / ดาวน์โหลดไปสอน</button>
            </div>`).join('')
          : '<div style="font-size:0.78rem; color:var(--gray-muted);">ผู้บริหารเปิดสิทธิ์บทเรียนนี้แล้ว (รออัปโหลดไฟล์แนบ)</div>'}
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

function clearCurriculumForm() {
  if (!document.getElementById('curEditId')) return;
  _curFormDraftFiles = [];
  curEditId.value = '';
  curTopicInp.value = '';
  curLevelInp.value = '';
  curSubjectInp.value = '';
  curTermInp.value = '';
  curTeacherInp.value = '';
  curNoteInp.value = '';
  if (document.getElementById('curFormLinkUrl')) curFormLinkUrl.value = '';
  if (document.getElementById('curFormShareSelect')) curFormShareSelect.value = 'private';
  renderCurFormAttachedFiles();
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
  curTeacherInp.value = r.teacher || '';
  curNoteInp.value = r.note || '';
  _curFormDraftFiles = (r.files || []).map((f) => ({ ...f }));
  if (document.getElementById('curFormShareSelect')) {
    curFormShareSelect.value = r.sharedWithTutors ? (r.sharedTo || 'all') : 'private';
  }
  renderCurFormAttachedFiles();
  document.getElementById('curFormCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  showToast(`โหลดบทเรียน "${r.topic.slice(0, 28)}..." และไฟล์แนบขึ้นฟอร์มด้านบนแล้ว`);
}

function saveCurriculumRow() {
  const topic = curTopicInp.value.trim();
  const level = curLevelInp.value.trim() || 'เนื้อหาพิเศษ';
  const subject = curSubjectInp.value.trim() || 'ทั่วไป';
  const term = curTermInp.value.trim() || 'หมวดทั่วไป';
  const teacher = curTeacherInp.value.trim();
  const note = curNoteInp.value.trim();
  if (!topic) return showToast('กรุณากรอกชื่อบทเรียน / หัวข้อ');

  const shareMode = (document.getElementById('curFormShareSelect')?.value || 'private');
  const sharedWithTutors = shareMode !== 'private';
  const sharedTo = sharedWithTutors ? shareMode : 'all';
  const filesToSave = _curFormDraftFiles.map((f) => ({ ...f }));

  const editId = curEditId.value.trim();
  if (editId) {
    const r = curriculumSheets.find((x) => x.id === editId);
    if (r) {
      const oldTopic = r.topic;
      r.topic = topic; r.level = level; r.subject = subject; r.term = term; r.teacher = teacher; r.note = note;
      r.files = filesToSave;
      r.sharedWithTutors = sharedWithTutors;
      r.sharedTo = sharedTo;
      if (filesToSave.length && r.mainSheet === 'todo') r.mainSheet = 'done';
      logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `แก้ไขบทเรียน & ไฟล์ชีทส่วนกลาง (${subject})`, oldTopic, `${topic} • ${filesToSave.length} ไฟล์ • ${sharedWithTutors ? 'ส่งให้ติวเตอร์' : 'เฉพาะผู้บริหาร'}`);
    }
  } else {
    const newId = 'CS' + Date.now().toString().slice(-5);
    curriculumSheets.unshift({
      id: newId, topic, level, subject, term,
      mainSheet: filesToSave.length ? 'done' : 'todo',
      pretest: 'todo', posttest: 'todo', quiz: 'todo', homework: 'todo',
      teacher, note,
      files: filesToSave,
      sharedWithTutors,
      sharedTo,
    });
    logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `เพิ่มบทเรียน & ไฟล์ชีทส่วนกลาง (${subject})`, '-', `${topic} • ${filesToSave.length} ไฟล์ • ${sharedWithTutors ? 'ส่งให้ติวเตอร์' : 'เฉพาะผู้บริหาร'}`);
  }
  saveCurriculumSheets();
  clearCurriculumForm();
  renderCurriculumTracker();
  if (typeof renderTutorSharedSheets === 'function') renderTutorSharedSheets();
  showToast(`บันทึก "${topic.slice(0, 28)}" (${filesToSave.length} ไฟล์ • ${sharedWithTutors ? 'เปิดส่งให้ติวเตอร์แล้ว' : 'เก็บเฉพาะผู้บริหาร'}) เรียบร้อย!`);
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

function renderExecExamBank() {
  if (!document.getElementById('execExamSetSelect') || typeof examSets === 'undefined') return;
  const sel = document.getElementById('execExamSetSelect');
  const prev = sel.value || examSets[0].id;
  sel.innerHTML = examSets.map((s) => `<option value="${s.id}">${escHtml(s.title)} (${s.questions.length} ข้อ)</option>`).join('');
  sel.value = examSets.some((s) => s.id === prev) ? prev : examSets[0].id;

  const bookSel = document.getElementById('execNewExamBookId');
  if (bookSel && typeof shopBooks !== 'undefined') {
    bookSel.innerHTML = shopBooks.map((b) => `<option value="${b.id}">${escHtml(b.name)}</option>`).join('');
  }

  const activeSet = examSets.find((s) => s.id === sel.value) || examSets[0];
  const metaBox = document.getElementById('execExamActiveMeta');
  if (metaBox && activeSet) {
    const imgCnt = activeSet.questions.filter((q) => q.img).length;
    metaBox.innerHTML = `<span class="badge b-blue">${activeSet.questions.length} ข้อในชุดนี้</span> <span class="badge b-orange">มีรูปภาพประกอบ ${imgCnt} ข้อ</span> <span class="badge b-green">ซิงค์ห้องสอบนักเรียนทันที</span>`;
  }

  const listBox = document.getElementById('execExamQuestionList');
  if (listBox && activeSet) {
    listBox.innerHTML = activeSet.questions.map((q, qi) => `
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
      </div>`).join('');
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
  logAudit('ผู้บริหาร', 'คอร์ส/ราคา', 'สร้างชุดคลังข้อสอบใหม่', '-', title);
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
    logAudit('ผู้บริหาร', 'คอร์ส/ราคา', `เพิ่มข้อสอบใหม่ใน ${set.title}`, '-', `${qText.slice(0, 45)} ${imgData ? '(มีรูปภาพ)' : ''}`);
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
    logAudit('ผู้บริหาร', 'คอร์ส/ราคา', `แนบรูปภาพประกอบข้อสอบข้อ ${qi + 1}`, '-', set.title);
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
  logAudit('ผู้บริหาร', 'คอร์ส/ราคา', `นำเข้าข้อสอบแบบกลุ่ม/AI PDF (+${count} ข้อ)`, '-', `${set.title} (รวม ${set.questions.length} ข้อ)`);
  if (document.getElementById('execBulkExamText')) execBulkExamText.value = '';
  renderExecExamBank();
  if (typeof renderStudentPortal === 'function') renderStudentPortal();
  showToast(`นำเข้าข้อสอบ +${count} ข้อลง "${set.title}" เรียบร้อยแล้ว! (ซิงค์เข้าห้องสอบนักเรียนทันที)`);
}
