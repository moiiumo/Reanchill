// ==================== PRODUCTION DATA STATE & CMS (CLEAN SLATE FOR LIVE LAUNCH) ====================
// ข้อมูลจริงที่เก็บไว้: ข้อมูลติดต่อร้าน, LINE OA, Facebook Page, ช่อง YouTube จริง, อัตราค่าบริการ, บทเรียนชดเชย
// และตารางรายชื่อบทชีทสอนติวเตอร์ 140+ บท (js/core/curriculum-sheets.js)
// ข้อมูลจำลองทั้งหมด (นักเรียน/ติวเตอร์/สลิป/บัญชี/ข่าว/หนังสือ/คอร์สตัวอย่าง) ถูกล้างสะอาดพร้อมให้ลงข้อมูลจริงแล้ว

const contactInfo = { phone: '061-620-0690', phoneRaw: '0616200690', address: 'ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม' };

let homepageCms = {
  pageTitle: 'เรียนชิว ติวเพลิน | ติวออนไลน์ และสรุปเนื้อหา ใกล้โรงเรียนสิรินธรราชวิทยาลัย',
  heroBadge: 'ใกล้โรงเรียนสิรินธรราชวิทยาลัย • สายนักเรียน ป.6–ม.6 • สายสอบราชการ • สายสอบวิศวะ',
  heroTitle: 'เรียนชิว ติวเพลิน',
  heroSlogan: 'ติวสนุก เข้าใจลึก สอบติดมั่นใจ!',
  heroDesc: 'ครบทุกสายการสอบ พร้อมหนังสือสรุปพิมพ์สี & คลังข้อสอบออนไลน์ 20 ข้อ/ชุด',
  heroCtaPrimary: 'ดูคอร์สเรียนทั้งหมด',
  heroCtaSecondary: 'สมัครเรียนเลย',
  heroVideoTitle: 'วิดีโอแนะนำ เรียนชิว ติวเพลิน',
  heroVideoUrl: '',
  bullet1: 'ขาดเรียนสดดูชดเชยออนไลน์ 14 วัน',
  bullet2: 'ตรวจสลิปเปิดระบบไม่เกิน 1 วัน',
  newsTitle: 'ข่าวสารและกิจกรรมล่าสุด',
  newsSub: 'ประกาศรอบเปิดรับสมัคร โปรโมชัน และคลิปกิจกรรมล่าสุด',
  hofTitle: 'ความสำเร็จของลูกศิษย์ เรียนชิว ติวเพลิน',
  hofSub: 'ผลงานสอบติด เกรดดีขึ้นจริง และความสำเร็จของน้องๆ ที่เราภูมิใจ',
  coursesTitle: 'เลือกสายและคอร์สที่ใช่ แล้วกดสมัครได้ทันที',
  coursesSub: 'ครบทั้งสายนักเรียน ป.6–ม.6 • สายสอบราชการ • สายสอบวิศวะ',
  bookVidTitle: 'ทำไมต้องหนังสือสรุป เรียนชิว ติวเพลิน? ชมรีวิว & วิธีใช้งาน',
  bookVidSub: 'เปิดดูพรีวิวแนวตั้งได้ทุกเล่ม แถมคลังข้อสอบ 20 ข้อ/ชุด ฟรี 3 เดือน',
  bookVidUrl: '',
  shopTitle: 'หนังสือสรุปพิมพ์สีจัดส่งถึงบ้าน',
  shopSub: 'ดูพรีวิวแนวตั้งได้ทุกเล่ม • แถมรหัสคลังข้อสอบ 20 ข้อ/ชุด ฟรี 3 เดือน',
  careersTitle: 'โตขึ้นอยากเป็นอะไร? แนะแนวอาชีพ มหาลัย & เกณฑ์คัดเลือก',
  careersSub: 'กดดูรายละเอียดแต่ละอาชีพเพื่อเช็กมหาวิทยาลัยที่เปิดสอน คุณสมบัติ TCAS และวิชาที่ควรเตรียมตัว',
  socialTitle: 'ติดตามเพจ Facebook & ช่อง YouTube เรียนชิว ติวเพลิน',
  socialSub: 'อัปเดตบรรยากาศห้องเรียนและคลิปติวฟรีทุกสัปดาห์',
  phone: '061-620-0690',
  supportTitle: 'พบปัญหาในการใช้งาน การสมัครเรียน หรือการชำระเงิน?',
  supportMsg: 'หากลูกค้าหรือนักเรียนท่านใดพบปัญหาใดๆ สามารถติดต่อสอบถามเจ้าหน้าที่ได้ทันทีที่ LINE OA หรือโทร 061-620-0690 (เปิดให้บริการทุกวัน 09:00 – 20:00 น.)',
  footerDesc: 'เรียนชิว ติวเพลิน อยู่ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม ปูพื้นฐานแน่น เน้นความเข้าใจ ครบสายนักเรียน ป.6–ม.6 สายสอบราชการ และสายสอบวิศวะ',
  sectionOrder: ['news', 'halloffame', 'courses', 'book-video', 'shop', 'careers', 'social-showcase'],
  hiddenSections: {},
  onsitePublicActive: false
};

const bizCatMeta = {
  onsite: { label: 'ติว On-site (เรียนสด)', short: 'On-site', color: '#d77e00', bg: '#fff6ea', badge: 'b-orange', cardClass: 'ch-onsite', taxTag: 'onsite_tuition' },
  online: { label: 'ติว Online / ราชการ / วิศวะ', short: 'Online/ราชการ/วิศวะ', color: '#39345c', bg: '#f2f1f8', badge: 'b-blue', cardClass: 'ch-online', taxTag: 'online_course' },
  book:   { label: 'ขายหนังสือ & ชีทเรียน', short: 'หนังสือ/ชีท', color: '#059669', bg: '#ecfdf5', badge: 'b-green', cardClass: 'ch-book', taxTag: 'book_sales' },
  general:{ label: 'ค่าใช้จ่ายกลาง / ฟิกซ์คอส', short: 'ฟิกซ์คอส/กลาง', color: '#666666', bg: '#fff8f1', badge: 'b-gray', cardClass: '', taxTag: 'expense_fixed' }
};

const stuStatusMeta = {
  active:    { label: 'กำลังเรียนอยู่', badge: 'b-green' },
  paused:    { label: 'พักการเรียนชั่วคราว', badge: 'b-yellow' },
  left:      { label: 'เรียนจบ / ออกแล้ว', badge: 'b-gray' },
  cancelled: { label: 'ยกเลิกการสมัคร', badge: 'b-red' }
};

let currentAuthSession = null;

// บัญชีเจ้าหน้าที่เริ่มต้นสำหรับเข้าจัดการระบบ (นักเรียนจริงจะสร้างบัญชีเองผ่านหน้าสมัครเรียน)
let registeredAccounts = [
  { user: 'boss_exec', pass: '123456', role: 'exec', name: 'ผู้บริหาร', email: 'exec@reanchill.ac.th', phone: '061-620-0690' },
  { user: 'may_admin', pass: '123456', role: 'admin', name: 'แอดมิน', email: 'admin@reanchill.ac.th', phone: '061-620-0690' },
  { user: 'kru_boss', pass: '123456', role: 'tutor', name: 'ติวเตอร์', email: 'tutor@reanchill.ac.th', phone: '061-620-0690' }
];

let otpChannel = 'email', activeOtpCode = '', activeOtpUser = '', otpCountdownInt = null, otpSecondsLeft = 0;

let currentCourseCat = 'online', currentCourseGradeFilter = 'all';
let selectedStaffRole = 'exec', loginTargetMode = 'student';
let activeMakeupStuId = null, selectedMakeupChapterIds = new Set();
let selectedTutorStuId = '', reviewStars = 5, parentFeedbackStars = 5;
let playInterval = null, currentVideoSec = 0, screenStrikeCount = 0;
let stuStudyExpanded = false;
let activePreviewBook = null, activePreviewIdx = 0;
let activeOrderBook = null;
let lockedCourseForReg = null, regPickerFilter = 'all', selectedRegCourseId = '';
let regAccountMode = 'new', verifiedExistingAcc = null;
let activeStuCourseIdx = 0, activeStuPartIdx = 0;
let receiptCounter = 0;
let hofSlideIdx = 0, hofTimer = null;
let omrStream = null;

let currentStudentProfile = {
  id: '', nick: 'นักเรียน', full: '', grade: '',
  school: '', phone: '', email: '',
  photo: makeStudentAvatar('นร', '#dbeafe', '#bfdbfe', '#39345c', false)
};

// อัตราค่าบริการเรียนสดมาตรฐาน (แสดงเมื่อผู้บริหารกด Active คอร์สสด)
let rateTableConfig = {
  makeupPolicy: 'นักเรียนขาด/ลา คิดเต็มเดือนและชดเชยออนไลน์ฟรี 14 วัน • ติวเตอร์ขาด/ลา คืนเงินหรือหักส่วนลดเดือนถัดไป',
  singleChapter: '250 บ./ชม./คน (จับคู่ขั้นต่ำ 2 คน)',
  rows: [
    { level: 'ป.6 (เตรียมเข้า ม.1)', math: '1,200 บ./เดือน (6 ชม.)', sci: '1,200 บ./เดือน (6 ชม.)', eng: '800 บ./เดือน (4 ชม.)' },
    { level: 'ม.1 – ม.3 (เตรียมเข้า ม.4)', math: '1,600 บ./เดือน (8 ชม.)', sci: '1,600 บ./เดือน (8 ชม.)', eng: '800 บ./เดือน (4 ชม.)' },
    { level: 'ม.4 – ม.6 (เตรียมเข้ามหาวิทยาลัย / วิศวะ)', math: '2,000 บ./เดือน (8 ชม.)', sci: '2,000 บ./เดือน (8 ชม.)', eng: '1,000 บ./เดือน (4 ชม.)' }
  ]
};

// ช่องทางจริงของเรียนชิว ติวเพลิน (Facebook Page จริง, LINE OA จริง, YouTube ช่องจริง)
let socialLinks = {
  fb: 'https://www.facebook.com/profile.php?id=61592854474016',
  fbPostUrl: '',
  line: 'https://lin.ee/ntKWxmm',
  tiktok: 'https://www.tiktok.com/@reanchill',
  yt: 'https://www.youtube.com/@%E0%B9%80%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%99%E0%B8%8A%E0%B8%B4%E0%B8%A7%E0%B8%95%E0%B8%B4%E0%B8%A7%E0%B9%80%E0%B8%9E%E0%B8%A5%E0%B8%B4%E0%B8%99',
  ytChannelId: 'UCiYuf450iC8Iqq4MAhKwasQ',
  ytFeaturedVideos: [
    { url: 'https://www.youtube.com/watch?v=gRpadecbHVM', title: 'เติมน้ำมันตอนกลางคืน ได้น้ำมันเยอะกว่าจริงไหม?! ⛽🌙', published: '2026-11-30' },
    { url: 'https://www.youtube.com/watch?v=aUQbettIetU', title: 'อาหารร้อนในกล่องโฟม ปลอดภัยจริงหรือ? รู้ทันกลไกสารสไตรีนและวิธีป้องกันอย่างถูกวิธี', published: '2026-11-30' },
    { url: 'https://www.youtube.com/watch?v=mYWF90fjiQ4', title: 'ดื่มกาแฟทีไรปวดฉี่ทุกที เกิดจากอะไร? ไขคำตอบใน 50 วินาที! ☕⚡', published: '2026-11-29' },
    { url: 'https://www.youtube.com/watch?v=fW9s4fRHQ7c', title: 'กินแคลเซียมเยอะๆ ทำให้สูงจริงไหม? ไขความลับ Growth Plate ตัวจริงเรื่องความสูง!', published: '2026-11-28' },
    { url: 'https://www.youtube.com/watch?v=Ptp4hH6N1_4', title: 'กินของมันแล้วไปวิ่ง ช่วย "ล้างไขมันในเส้นเลือด" ได้จริงเหรอ? ⚠️🏃‍♂️', published: '2026-11-27' },
    { url: 'https://www.youtube.com/watch?v=dAf8fYO6sy8', title: 'รู้ทัน "สารหนู (As)" คืออะไร? อันตรายแค่ไหน และป้องกันตัวอย่างไร 🔬💧', published: '2026-11-27' }
  ],
  ig: 'https://www.instagram.com/reanchill'
};

// ==================== CLEAN PRODUCTION ARRAYS (พร้อมให้ลงข้อมูลจริงเองทั้งหมด) ====================
let newsItems = [];
let hallOfFame = [];
let courses = [];
let careers = [];
let shopBooks = [];
let bookOrders = [];
let teachingSheets = [];
let sheetHistory = [];

const examSets = [];
let redeemedExamPasses = [];
let trialAttemptsLeft = {};
let currentExamQuestions = [];
let currentExamAnswers = {};
let stuExamHistory = [];

let tutors = [];
let onsiteRooms = [];
let students = [];

function generateNextExamCode() {
  const used = new Set(students.map(s => String(s.examCode || '').trim()).filter(Boolean));
  let n = 1001;
  while (used.has(String(n))) n++;
  return String(n).padStart(4, '0');
}

// รายชื่อบทเรียนมาตรฐานสำหรับจัดชดเชยออนไลน์ (คงไว้ใช้งานจริงได้ทันที)
const makeupCatalog = [
  { id: 'CH01', grade: 'ป.6', subj: 'คณิตศาสตร์', title: 'บทที่ 1: ห.ร.ม. และ ค.ร.น. ประยุกต์' },
  { id: 'CH02', grade: 'ป.6', subj: 'คณิตศาสตร์', title: 'บทที่ 2: เศษส่วน ทศนิยม และโจทย์ซ้อน' },
  { id: 'CH03', grade: 'ป.6', subj: 'คณิตศาสตร์', title: 'บทที่ 3: อัตราส่วนและร้อยละ' },
  { id: 'CH04', grade: 'ป.6', subj: 'คณิตศาสตร์', title: 'บทที่ 4: สมการและโจทย์ปัญหาอายุ' },
  { id: 'CH05', grade: 'ป.6', subj: 'วิทยาศาสตร์', title: 'บทที่ 3: ไฟฟ้าและวงจรไฟฟ้าอย่างง่าย' },
  { id: 'CH06', grade: 'ป.6', subj: 'วิทยาศาสตร์', title: 'บทที่ 4: หิน แร่ และปรากฏการณ์ลมฟ้าอากาศ' },
  { id: 'CH07', grade: 'ป.6', subj: 'ภาษาอังกฤษ', title: 'Grammar: Tenses พื้นฐาน & Reading เข้า ม.1' },
  { id: 'CH08', grade: 'ม.1', subj: 'คณิตศาสตร์', title: 'บทที่ 1: จำนวนเต็มและสมบัติการดำเนินการ' },
  { id: 'CH09', grade: 'ม.1', subj: 'คณิตศาสตร์', title: 'บทที่ 2: เลขยกกำลังและสมการเชิงเส้นตัวแปรเดียว' },
  { id: 'CH10', grade: 'ม.1', subj: 'วิทยาศาสตร์', title: 'บทที่ 2: สารบริสุทธิ์และการแยกสาร' },
  { id: 'CH11', grade: 'ม.2', subj: 'คณิตศาสตร์', title: 'บทที่ 1: ทฤษฎีบทพีทาโกรัส & ความรู้เบื้องต้นจำนวนจริง' },
  { id: 'CH12', grade: 'ม.2', subj: 'วิทยาศาสตร์', title: 'บทที่ 3: งาน พลังงาน และเครื่องกลอย่างง่าย' },
  { id: 'CH13', grade: 'ม.2', subj: 'ภาษาอังกฤษ', title: 'Reading Comprehension & Conversation ม.ต้น' },
  { id: 'CH14', grade: 'ม.3', subj: 'คณิตศาสตร์', title: 'บทที่ 2: สมการกำลังสองและพาราโบลา' },
  { id: 'CH15', grade: 'ม.3', subj: 'วิทยาศาสตร์', title: 'บทที่ 4: พันธุศาสตร์และการถ่ายทอดลักษณะ' },
  { id: 'CH16', grade: 'ม.4–ม.6', subj: 'ฟิสิกส์', title: 'กลศาสตร์: การเคลื่อนที่แนวตรง & กฎนิวตัน' },
  { id: 'CH17', grade: 'ม.4–ม.6', subj: 'เคมี', title: 'ปริมาณสารสัมพันธ์ (Stoichiometry) & โมล' },
  { id: 'CH18', grade: 'ม.4–ม.6', subj: 'ชีววิทยา', title: 'โครงสร้างเซลล์และการแบ่งเซลล์ (Mitosis/Meiosis)' }
];

let studentMakeupRecords = [];
let pendingSlips = [];
let receiptHistory = [];

let omrExamSets = [];
let omrBuilderMcKeys = Array(20).fill('ก');
let omrBuilderNumKeys = [];
let activeOmrScanDraft = null;
let omrHistory = [];

let calendarEvents = [];
let calendarHistory = [];
let ledger = [];
let accountingEditHistory = [];
let tutorAdjustments = [];
let tutorAbsenceCredits = [];
let parentFeedbacks = [];
let tutorSentLineReviews = [];
let auditLogs = [];

let adminNotifications = [];
let adminAlarmAudioCtx = null;
let adminAlarmLoopId = null;
let adminTitleFlashId = null;
let adminAlarmMuted = false;
const BASE_DOC_TITLE = document.title;

let courseVideoLibrary = {};
function getCourseLessonData(courseId, fallbackTitle) {
  if (!courseVideoLibrary[courseId]) {
    courseVideoLibrary[courseId] = {
      intro: `ภาพรวมบทเรียน "${fallbackTitle || 'คอร์สเรียน'}" — แนะนำให้เรียนตามลำดับพาร์ทและปักหมุดจุดสำคัญไว้ทบทวนก่อนสอบครับ`,
      parts: []
    };
  }
  return courseVideoLibrary[courseId];
}

let coursePreviewLibrary = {};
function getCoursePreviewData(courseId, fallbackCourse) {
  const c = fallbackCourse || courses.find(x => x.id === courseId);
  if (!coursePreviewLibrary[courseId]) {
    const isOnsite = c && c.cat === 'onsite';
    coursePreviewLibrary[courseId] = {
      enabled: !isOnsite,
      title: `ตัวอย่างการสอน: ${c ? c.name : 'คอร์สเรียน'}`,
      duration: '04:30',
      url: '',
      sourceType: 'demo',
      highlights: 'ชมสไตล์การสอนจริงและตัวอย่างเนื้อหาก่อนตัดสินใจสมัครเรียน',
      updatedAt: ''
    };
  }
  return coursePreviewLibrary[courseId];
}

let stuActiveCourses = [];
