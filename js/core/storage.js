// ==================== PERSISTENT PER-PART COMPLETION & EXACT TIMESTAMP RESUME ====================
const STU_PROG_STORAGE_KEY = 'reanchill_stu_part_progress_v1';
function parseDurSec(durStr) {
  const parts = String(durStr || '25:00').split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) return Math.max(60, parts[0] * 60 + parts[1]);
  return 1500;
}
function loadStuProgressState() {
  const def = {
    parts: {
      'C_P6::P1': { completed: true, lastSec: 1470, totalSec: 1470, updatedAt: '2026-12-08 19:20' },
      'C_P6::P2': { completed: true, lastSec: 1695, totalSec: 1695, updatedAt: '2026-12-08 20:10' },
      'C_P6::P3': { completed: false, lastSec: 860, totalSec: 1900, updatedAt: '2026-12-09 18:15' },
      'C_ENG1::E1': { completed: true, lastSec: 1740, totalSec: 1740, updatedAt: '2026-12-08 21:00' }
    },
    lastWatched: { courseId: 'C_P6', partId: 'P3', lastSec: 860 }
  };
  try {
    const raw = localStorage.getItem(STU_PROG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.parts) return parsed;
    }
  } catch (e) {}
  return def;
}
let stuProgressState = loadStuProgressState();
function saveStuProgressState() {
  try { localStorage.setItem(STU_PROG_STORAGE_KEY, JSON.stringify(stuProgressState)); } catch (e) {}
}
function getPartProgKey(courseId, partId) { return `${courseId}::${partId}`; }
function getPartProgress(courseId, part) {
  const totalSec = parseDurSec(part && part.duration);
  const rec = stuProgressState.parts[getPartProgKey(courseId, part && part.id)];
  if (!rec) return { completed: false, lastSec: 0, totalSec, pct: 0 };
  const lastSec = Math.min(totalSec, Math.max(0, Number(rec.lastSec || 0)));
  const pct = rec.completed ? 100 : (totalSec > 0 ? Math.min(99, Math.round((lastSec / totalSec) * 100)) : 0);
  return { completed: !!rec.completed, lastSec, totalSec, pct, updatedAt: rec.updatedAt || '' };
}
function getCourseProgressSummary(courseId, fallbackTitle) {
  const lesson = getCourseLessonData(courseId, fallbackTitle);
  const parts = lesson.parts || [];
  let doneCnt = 0, resumePartIdx = -1, resumeSec = 0, resumePart = null;
  parts.forEach((pt, idx) => {
    const pr = getPartProgress(courseId, pt);
    if (pr.completed) doneCnt++;
    else if (pr.lastSec > 0 && resumePartIdx === -1) { resumePartIdx = idx; resumeSec = pr.lastSec; resumePart = pt; }
  });
  if (resumePartIdx === -1) {
    const firstNotDone = parts.findIndex(pt => !getPartProgress(courseId, pt).completed);
    resumePartIdx = firstNotDone >= 0 ? firstNotDone : 0;
    resumePart = parts[resumePartIdx] || null;
    resumeSec = resumePart ? getPartProgress(courseId, resumePart).lastSec : 0;
  }
  const pct = parts.length ? Math.round((doneCnt / parts.length) * 100) : 0;
  return { totalParts: parts.length, doneCnt, pct, resumePartIdx, resumePart, resumeSec, allDone: parts.length > 0 && doneCnt === parts.length };
}
function recordPartWatchProgress(courseId, part, sec, forceComplete) {
  if (!courseId || !part) return;
  const totalSec = parseDurSec(part.duration);
  const key = getPartProgKey(courseId, part.id);
  const prev = stuProgressState.parts[key] || { completed: false, lastSec: 0, totalSec };
  const clamped = Math.min(totalSec, Math.max(0, Math.floor(sec)));
  const autoDone = clamped >= Math.floor(totalSec * 0.95);
  const completed = typeof forceComplete === 'boolean' ? forceComplete : (prev.completed || autoDone);
  stuProgressState.parts[key] = { completed, lastSec: completed ? totalSec : clamped, totalSec, updatedAt: nowStamp() };
  stuProgressState.lastWatched = { courseId, partId: part.id, lastSec: completed ? totalSec : clamped };
  saveStuProgressState();
  if (typeof SupabaseAPI !== 'undefined' && SupabaseAPI.isReady()) {
    const stuUser = (typeof currentAuthSession !== 'undefined' && currentAuthSession && currentAuthSession.user) ? currentAuthSession.user : 'tonkla_rc601';
    SupabaseAPI.syncVideoProgress(stuUser, courseId, part.id, { watchedSec: completed ? totalSec : clamped, durationSec: totalSec, completed });
  }
}

let stuBookmarks = [
  { sec: 245, time: '04:05', course: 'คณิต ป.6 บทที่ 4', note: 'สูตรลัดย้ายข้างสมการไม่ให้ผิดเครื่องหมาย' },
  { sec: 755, time: '12:35', course: 'คณิต ป.6 บทที่ 4', note: 'ตัวอย่างโจทย์อายุ ออกสอบบ่อยมาก!' }
];
