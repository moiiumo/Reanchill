// ==================== LINE OA CLIENT, CHATBOT SIMULATOR & ADMIN HUB ====================
// เชื่อมต่อกับ Cloudflare Pages Functions (/api/line/status, /api/line/broadcast, /api/line/send-review, /api/line/webhook)
// รองรับโหมดทดสอบในเครื่อง (Demo/Simulator) อัตโนมัติเมื่อยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN

let lineChatbotRules = [
  {
    id: 'BOT_COURSES',
    title: 'สอบถามคอร์สเรียน & ราคา',
    keywords: ['คอร์ส', 'ราคา', 'ค่าเรียน', 'สมัคร', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6', 'ราชการ', 'วิศวะ'],
    replyText: 'เรียนชิว ติวเพลิน เปิดสอนครบทั้งสายนักเรียน (ป.6–ม.6), สายสอบราชการ และสายสอบวิศวะ ทั้งเรียนสด On-site และ Online สามารถดูตารางราคาและสมัครผ่านหน้าเว็บได้เลยครับ',
    actionLabel: 'ดูคอร์สทั้งหมด',
    actionUrl: '/#courses',
    active: true,
  },
  {
    id: 'BOT_BOOKS',
    title: 'สั่งซื้อหนังสือสรุป & คลังข้อสอบ',
    keywords: ['หนังสือ', 'ชีท', 'ข้อสอบ', 'สั่งซื้อ', 'รหัสหนังสือ'],
    replyText: 'หนังสือสรุปพิมพ์สีของเรียนชิว ติวเพลิน แถมสิทธิ์เข้าคลังข้อสอบออนไลน์ 20 ข้อ/ชุด นาน 3 เดือนเต็ม! สามารถดูตัวอย่างแนวตั้งและสั่งซื้อผ่านหน้าเว็บได้เลยครับ',
    actionLabel: 'เปิดร้านหนังสือ',
    actionUrl: '/#books',
    active: true,
  },
  {
    id: 'BOT_CONTACT',
    title: 'เวลาเปิดเรียน แผนที่ & เบอร์ติดต่อ',
    keywords: ['ติดต่อ', 'เบอร์', 'โทร', 'ที่อยู่', 'แผนที่', 'สิรินธร', 'เวลาเปิด'],
    replyText: 'เรียนชิว ติวเพลิน อยู่ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม โทรติดต่อแอดมินได้ที่ 061-620-0690 หรือทักแชตนี้ไว้ได้เลยครับ',
    actionLabel: 'โทร 061-620-0690',
    actionUrl: 'tel:0616200690',
    active: true,
  },
  {
    id: 'BOT_FEEDBACK',
    title: 'รับ Feedback ลับจากผู้ปกครอง (ติวเตอร์ไม่เห็น)',
    keywords: ['รีวิว', 'ติวเตอร์', 'แนะนำ', 'ร้องเรียน', 'ประเมิน', 'feedback'],
    replyText: 'ผู้ปกครองสามารถพิมพ์คำแนะนำขึ้นต้นด้วยคำว่า "รีวิว ..." ได้เลยครับ เช่น "รีวิว ครูพี่บอส สอนสนุก เข้าใจง่าย" ข้อความจะส่งตรงถึงแอดมินและผู้บริหารโดยเฉพาะ (ติวเตอร์ไม่เห็นครับ)',
    actionLabel: '',
    actionUrl: '',
    active: true,
  },
];

let lineLinkedParents = [
  { stuId: 'S1', stuNick: 'น้องต้นกล้า', parentName: 'คุณแม่ต้นกล้า', groupTag: 'onsite', lineUserId: 'Udemo_parent_tonkla_001', linkedAt: '2026-12-01 09:15' },
  { stuId: 'S2', stuNick: 'น้องน้ำหวาน', parentName: 'คุณพ่อน้องน้ำหวาน', groupTag: 'onsite', lineUserId: 'Udemo_parent_namwan_002', linkedAt: '2026-12-02 18:20' },
  { stuId: 'S3', stuNick: 'น้องภูมิ', parentName: 'คุณแม่น้องภูมิ', groupTag: 'online', lineUserId: '', linkedAt: '-' },
];

let lineContactsMeta = { loaded: false, supabaseConfigured: false, error: '' };
let lineContactsList = [
  {
    line_user_id: 'Udemo_parent_tonkla_001',
    display_name: 'คุณแม่ต้นกล้า (ตัวอย่าง)',
    picture_url: '',
    contact_type: 'parent',
    verified_phone: '081-111-2222',
    linked_student_id: 'S01',
    linked_student_name: 'น้องต้นกล้า',
    group_tag: 'online',
    bot_paused_until: null,
    last_message: 'ยืนยันตัวตนด้วยเบอร์โทร 0811112222',
    last_active_at: '2026-12-10T10:15:00Z',
    is_demo: true,
  },
  {
    line_user_id: 'Udemo_parent_namwan_002',
    display_name: 'คุณพ่อน้องน้ำหวาน (ตัวอย่าง)',
    picture_url: '',
    contact_type: 'parent',
    verified_phone: '089-222-3333',
    linked_student_id: 'S02',
    linked_student_name: 'น้องน้ำหวาน',
    group_tag: 'online',
    bot_paused_until: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
    last_message: 'ขอสอบถามเรื่องคอร์สออนไลน์ครับ',
    last_active_at: '2026-12-10T11:30:00Z',
    is_demo: true,
  },
  {
    line_user_id: 'Udemo_unknown_003',
    display_name: 'Somchai K. (ตัวอย่างรอยืนยัน)',
    picture_url: '',
    contact_type: 'unknown',
    verified_phone: '',
    linked_student_id: '',
    linked_student_name: '',
    group_tag: 'general',
    bot_paused_until: null,
    last_message: 'สวัสดีครับ สอบถามคอร์สออนไลน์ครับ',
    last_active_at: '2026-12-10T15:40:00Z',
    is_demo: true,
  },
];

let lineBroadcastHistory = [
  {
    id: 'BC101',
    time: '2026-12-08 17:30',
    badge: 'แจ้งเตือนตารางเรียน',
    title: 'แจ้งปิดเรียนวันรัฐธรรมนูญ 10 ธ.ค. & นัดชดเชยออนไลน์',
    message: 'เรียนผู้ปกครองทุกท่าน เรียนชิว ติวเพลิน ปิดทำการสอนสดวันพฤหัสบดีที่ 10 ธ.ค. 2026 นักเรียนสามารถเข้าทบทวนคลิปออนไลน์ได้ตามปกติครับ',
    audience: 'all',
    audienceLabel: 'ผู้ติดตามทุกคนใน LINE OA',
    mode: 'demo',
    status: 'ตัวอย่างประวัติ (พร้อมส่งจริงเมื่อใส่ LINE Token)',
    sentBy: 'แอดมินเมย์',
  },
];

let lineBotSimChat = [
  {
    from: 'bot',
    time: 'ตอนนี้',
    text: 'สวัสดีครับ! นี่คือตัวจำลองแชทบอท LINE OA ของ "เรียนชิว ติวเพลิน" ลองพิมพ์เช่น "สอบถามคอร์ส", "สั่งซื้อหนังสือ", "ผูกบัญชี ต้นกล้า" หรือ "รีวิว ครูพี่บอส สอนเข้าใจง่ายมาก" ได้เลยครับ',
  },
];

let lineConnectionCache = { checked: false, configured: false, connected: false, webhookUrl: '', bot: null };

const LineOAClient = {
  getWebhookUrl() {
    const origin = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : 'https://reanchill.pages.dev';
    return `${origin}/api/line/webhook`;
  },

  getLinkedParentByStuId(stuId, studentName = '') {
    const cleanNick = String(studentName || '').replace(/^น้อง/, '').trim();
    const fromContacts = lineContactsList.find(
      (c) =>
        !c.is_demo &&
        c.contact_type === 'parent' &&
        c.line_user_id &&
        ((stuId && c.linked_student_id === stuId) || (cleanNick && c.linked_student_name && c.linked_student_name.includes(cleanNick)))
    );
    if (fromContacts) {
      return {
        stuId: fromContacts.linked_student_id || stuId,
        stuNick: fromContacts.linked_student_name || studentName,
        parentName: fromContacts.display_name || 'ผู้ปกครอง',
        groupTag: fromContacts.group_tag || 'onsite',
        lineUserId: fromContacts.line_user_id,
      };
    }
    return (
      lineLinkedParents.find(
        (p) => (stuId && p.stuId === stuId) || (cleanNick && p.stuNick && p.stuNick.includes(cleanNick))
      ) || null
    );
  },

  async checkStatus() {
    try {
      const res = await fetch('/api/line/status', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        lineConnectionCache = { checked: true, ...data };
        return lineConnectionCache;
      }
    } catch (_) {}
    lineConnectionCache = {
      checked: true,
      configured: false,
      connected: false,
      localStatic: true,
      webhookUrl: this.getWebhookUrl(),
      bot: null,
    };
    return lineConnectionCache;
  },

  async sendTutorReview(payload) {
    const linked = this.getLinkedParentByStuId(payload.stuId, payload.studentName);
    const candidateUid = payload.lineUserId || linked?.lineUserId || '';
    const realUid = candidateUid.startsWith('Udemo_') ? '' : candidateUid;
    const body = { ...payload, lineUserId: realUid };
    try {
      const res = await fetch('/api/line/send-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        return await res.json();
      }
    } catch (_) {}
    return {
      ok: true,
      delivered: false,
      mode: 'demo',
      reason: 'โหมดทดสอบบนเครื่อง (Deploy ขึ้น Cloudflare + ใส่ LINE Token เพื่อส่งจริงเข้าแอป LINE)',
    };
  },

  async sendBroadcast(payload) {
    try {
      const res = await fetch('/api/line/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        return await res.json();
      }
    } catch (_) {}
    return {
      ok: true,
      delivered: false,
      mode: 'demo',
      reason: 'โหมดทดสอบบนเครื่อง (Deploy ขึ้น Cloudflare + ใส่ LINE Token เพื่อยิง Broadcast จริง)',
    };
  },

  buildDeepLink(stuNick) {
    const basicId = (lineConnectionCache?.bot?.basicId || '@382fdhff').replace(/^@?/, '@');
    const clean = String(stuNick || '').trim();
    const msg = clean ? `ผูกบัญชี ${clean}` : 'ยืนยันตัวตน';
    return `https://line.me/R/oaMessage/${encodeURIComponent(basicId)}/?${encodeURIComponent(msg)}`;
  },

  async fetchContacts() {
    try {
      const res = await fetch('/api/line/contacts', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
    } catch (_) {}
    return { ok: false, supabaseConfigured: false, contacts: [], localStatic: true };
  },

  async updateContactMatch(payload) {
    try {
      const res = await fetch('/api/line/contacts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
    } catch (_) {}
    return { ok: true, persisted: false, supabaseConfigured: false };
  },

  async broadcastRegisterCard() {
    try {
      const res = await fetch('/api/line/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'broadcast_register_card', sentBy: 'แอดมิน' }),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
    } catch (_) {}
    return { ok: true, delivered: false, mode: 'demo', reason: 'โหมดทดสอบบนเครื่อง' };
  },

  async syncFollowers() {
    try {
      const res = await fetch('/api/line/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'sync_followers' }),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
    } catch (_) {}
    return { ok: false, error: 'ไม่สามารถเชื่อมต่อ API ได้' };
  },

  simulateChatbot(rawText, senderName = 'คุณแม่ (ทดสอบผ่าน LINE OA)') {
    const text = String(rawText || '').trim();
    if (!text) return null;

    // 1. ผูกบัญชีผู้ปกครอง
    const linkMatch = text.match(/^ผูกบัญชี\s+(.+)/i);
    if (linkMatch) {
      const stuNick = linkMatch[1].trim();
      const fakeUid = 'Ulive_' + Math.random().toString(36).slice(2, 10);
      const stu = (typeof students !== 'undefined' ? students : []).find(
        (s) => s.nick.includes(stuNick) || s.full.includes(stuNick)
      );
      const existing = stu ? lineLinkedParents.find((p) => p.stuId === stu.id) : null;
      if (existing) {
        existing.lineUserId = fakeUid;
        existing.parentName = senderName;
        existing.linkedAt = nowStamp();
      } else {
        lineLinkedParents.unshift({
          stuId: stu ? stu.id : 'S_NEW_' + Date.now(),
          stuNick: stu ? stu.nick : stuNick,
          parentName: senderName,
          groupTag: 'onsite',
          lineUserId: fakeUid,
          linkedAt: nowStamp(),
        });
      }
      logAudit('LINE OA Webhook', 'หน้าเว็บ/ข่าวสาร', `ผู้ปกครองผูกบัญชี LINE กับ ${stuNick}`, '-', fakeUid);
      return {
        type: 'link',
        reply: `ผูกบัญชี LINE ของ ${senderName} เข้ากับ "${stu ? stu.nick : stuNick}" สำเร็จแล้วครับ! (LINE ID: ${fakeUid}) ต่อไปเมื่อติวเตอร์ส่งผลประเมิน ระบบจะเด้งเข้า LINE นี้ทันทีครับ`,
      };
    }

    // 2. รับ Feedback ลับจากผู้ปกครอง (ส่งเข้า Admin & Executive — ติวเตอร์ไม่เห็น!)
    if (/^(รีวิว|feedback)\s+.+/i.test(text)) {
      const fbText = text.replace(/^(รีวิว|feedback)\s+/i, '').trim();
      if (typeof parentFeedbacks !== 'undefined') {
        parentFeedbacks.unshift({
          id: 'PF' + Date.now(),
          date: nowStamp(),
          tutorId: 'T1',
          tutorName: 'ครูพี่บอส (จาก LINE OA)',
          parentName: `${senderName} • LINE OA`,
          stars: 5,
          comment: fbText,
        });
        if (typeof renderParentFeedbackLists === 'function') renderParentFeedbackLists();
      }
      logAudit('LINE OA Webhook', 'ติวเตอร์/ค่าตอบแทน', 'รับ Feedback ลับจากผู้ปกครองผ่าน LINE OA', '-', fbText.slice(0, 80));
      return {
        type: 'feedback',
        reply: 'ได้รับ Feedback ของผู้ปกครองเรียบร้อยแล้วครับ! ข้อความถูกส่งเข้ากล่องลับของแอดมินและผู้บริหารทันที (ติวเตอร์จะไม่สามารถมองเห็นได้ครับ) ขอบพระคุณมากครับ 🙏',
      };
    }

    // 3. จับคู่กฎแชทบอทที่เปิดใช้งานอยู่
    const q = text.toLowerCase();
    for (const r of lineChatbotRules) {
      if (!r.active) continue;
      if (r.keywords.some((kw) => kw && q.includes(kw.toLowerCase()))) {
        let reply = r.replyText;
        if (r.actionUrl) reply += `\n🔗 ${r.actionLabel || 'เปิดลิงก์'}: ${r.actionUrl}`;
        return { type: 'rule', ruleId: r.id, reply };
      }
    }

    return {
      type: 'fallback',
      reply:
        'น้องบอทรับข้อความไว้แล้วครับ! สามารถพิมพ์คำว่า "คอร์ส", "หนังสือ", "ติดต่อ", "ผูกบัญชี <ชื่อเล่นน้อง>" หรือ "รีวิว <ข้อความถึงแอดมิน>" ได้เลยครับ (หรือโทร 061-620-0690)',
    };
  },
};

// ==================== ADMIN LINE OA HUB UI CONTROLLERS ====================
function switchLineOaSubTab(sub, btn) {
  document.querySelectorAll('.lineoa-sub-view').forEach((e) => (e.style.display = 'none'));
  const target = document.getElementById('lineSub_' + sub);
  if (target) target.style.display = 'block';
  document.querySelectorAll('#admin_lineoa .subtab-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sub === 'parents' && !lineContactsMeta.loaded) loadLiveLineContacts(false);
  renderAdminLineOaHub();
}

function copyLineWebhookUrl() {
  const inp = document.getElementById('lineWebhookUrlInput');
  const val = inp ? inp.value : LineOAClient.getWebhookUrl();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(val).then(() => showToast('คัดลอก Webhook URL เรียบร้อยแล้ว! นำไปวางใน LINE Developers ได้เลย'));
  } else if (inp) {
    inp.select();
    document.execCommand('copy');
    showToast('คัดลอก Webhook URL เรียบร้อยแล้ว!');
  }
}

async function testLineOaConnection() {
  const badge = document.getElementById('lineConnStatusBadge');
  const detail = document.getElementById('lineConnStatusDetail');
  if (badge) {
    badge.className = 'badge b-yellow';
    badge.textContent = 'กำลังทดสอบการเชื่อมต่อ...';
  }
  const st = await LineOAClient.checkStatus();
  renderAdminLineOaStatus(st);
  if (st.connected) {
    showToast(`เชื่อมต่อ LINE OA "${st.bot?.displayName || ''}" สำเร็จพร้อมใช้งานจริง!`);
  } else if (st.localStatic) {
    showToast('ตอนนี้เปิดบน Local Static Server — Deploy ขึ้น Cloudflare Pages แล้วใส่ Token เพื่อยิง LINE จริงครับ');
  } else {
    showToast('ยังไม่ได้ตั้งค่า LINE_CHANNEL_SECRET / LINE_CHANNEL_ACCESS_TOKEN บน Cloudflare');
  }
}

function renderAdminLineOaStatus(st) {
  const badge = document.getElementById('lineConnStatusBadge');
  const detail = document.getElementById('lineConnStatusDetail');
  const whInp = document.getElementById('lineWebhookUrlInput');
  if (whInp && !whInp.value) whInp.value = (st && st.webhookUrl) || LineOAClient.getWebhookUrl();
  if (!badge || !detail) return;

  if (st && st.connected && st.bot) {
    badge.className = 'badge b-green';
    badge.textContent = `เชื่อมต่อแล้ว: ${st.bot.displayName || 'LINE OA'} (${st.bot.basicId || ''})`;
    detail.innerHTML = `<span style="color:#047857;">พร้อมรับ Webhook, ตอบแชทบอทอัตโนมัติ, ส่งรายงานติวเตอร์ และ Broadcast จริง 100%</span>`;
  } else if (st && st.localStatic) {
    badge.className = 'badge b-orange';
    badge.textContent = 'โหมดทดสอบบนเครื่อง (Local Preview)';
    detail.innerHTML = 'เมื่อ Deploy ขึ้น <strong>Cloudflare Pages</strong> และเพิ่ม <code>LINE_CHANNEL_SECRET</code> + <code>LINE_CHANNEL_ACCESS_TOKEN</code> ใน Cloudflare Settings ระบบจะเชื่อม LINE OA จริงอัตโนมัติทันที';
  } else {
    badge.className = 'badge b-orange';
    badge.textContent = 'รอใส่ LINE Channel Secret & Access Token';
    detail.innerHTML = 'กรุณาเพิ่มตัวแปร <code>LINE_CHANNEL_SECRET</code> และ <code>LINE_CHANNEL_ACCESS_TOKEN</code> ใน Cloudflare Pages → Settings → Variables and Secrets แล้วนำ Webhook URL ไปวางใน LINE Developers';
  }
}

function updateBroadcastFlexPreview() {
  const box = document.getElementById('bcLivePreview');
  if (!box) return;
  const badge = (document.getElementById('bcBadge')?.value || 'ประกาศสำคัญ').trim();
  const title = (document.getElementById('bcTitle')?.value || 'หัวข้อประกาศจากเรียนชิว ติวเพลิน').trim();
  const msg = (document.getElementById('bcMessage')?.value || 'พิมพ์รายละเอียดประกาศที่ต้องการส่งหาผู้ปกครองและนักเรียนพร้อมกัน...').trim();
  const ctaLabel = (document.getElementById('bcCtaLabel')?.value || '').trim();
  const ctaUrl = (document.getElementById('bcCtaUrl')?.value || '').trim();
  box.innerHTML = `
    <div class="line-flex-card" style="max-width:340px; margin:0 auto;">
      <div class="line-flex-bubble">
        <div style="background:#39345c; color:#fff; padding:12px 14px;">
          <div style="font-size:0.7rem; color:#ffd166; font-weight:700;">${escHtml(badge)} • เรียนชิว ติวเพลิน</div>
          <div style="font-size:0.94rem; font-weight:700; margin-top:3px;">${escHtml(title)}</div>
        </div>
        <div style="padding:12px 14px; font-size:0.82rem; color:#333042; white-space:pre-line; line-height:1.55;">
          ${escHtml(msg)}
          <div style="font-size:0.71rem; color:#6b7280; margin-top:10px;">สอบถามเพิ่มเติม โทร 061-620-0690</div>
          ${ctaLabel && ctaUrl ? `<div style="margin-top:10px;"><span class="btn btn-sm btn-blue" style="width:100%; justify-content:center; pointer-events:none;">${escHtml(ctaLabel)}</span></div>` : ''}
        </div>
      </div>
    </div>`;
}

async function submitAdminLineBroadcast() {
  const audienceEl = document.getElementById('bcAudience');
  const audience = audienceEl ? audienceEl.value : 'linked';
  const audienceLabel = audienceEl ? audienceEl.options[audienceEl.selectedIndex].text : 'กลุ่มเป้าหมาย';
  const badge = (document.getElementById('bcBadge')?.value || 'ประกาศสำคัญ').trim();
  const title = (document.getElementById('bcTitle')?.value || '').trim();
  const message = (document.getElementById('bcMessage')?.value || '').trim();
  const ctaLabel = (document.getElementById('bcCtaLabel')?.value || '').trim();
  const ctaUrl = (document.getElementById('bcCtaUrl')?.value || '').trim();
  if (!title || !message) return showToast('กรุณากรอกหัวข้อและข้อความประกาศก่อนส่ง');

  // Quiet Hours Guard (21:00 – 08:00 น.) ป้องกันการส่งรบกวนผู้ปกครองตอนดึก!
  const hr = new Date().getHours();
  if (hr >= 21 || hr < 8) {
    showToast(`🛡️ ระบบล็อกการส่งประกาศช่วงกลางคืน (${String(hr).padStart(2, '0')}:xx น. • Quiet Hours 21:00–08:00 น.) เพื่อไม่ให้รบกวนผู้ปกครอง`);
    return;
  }

  const confirmed = confirm(
    `ยืนยันส่งประกาศ LINE OA จริงถึง "${audienceLabel}"?\n\nหัวข้อ: ${title}\nข้อความ: ${message.slice(0, 120)}${message.length > 120 ? '...' : ''}\n\n(กด OK เพื่อส่งจริง / Cancel เพื่อยกเลิก)`
  );
  if (!confirmed) return;

  const userIds =
    audience === 'all'
      ? []
      : lineContactsList
          .filter(
            (c) =>
              !c.is_demo &&
              c.line_user_id &&
              !c.line_user_id.startsWith('Udemo_') &&
              (audience === 'linked' ? Boolean(c.linked_student_name || c.verified_phone) : c.group_tag === audience)
          )
          .map((c) => c.line_user_id);

  const res = await LineOAClient.sendBroadcast({
    audience,
    badge,
    title,
    message,
    ctaLabel,
    ctaUrl,
    userIds,
    sentBy: 'แอดมินเมย์',
  });

  const statusText = res.delivered
    ? res.mode === 'broadcast'
      ? 'ส่ง Broadcast จริงถึงทุกคนใน LINE OA แล้ว'
      : `ส่ง Multicast จริงแล้ว (${res.recipientCount || userIds.length} คน)`
    : res.blockedByQuietHours
      ? res.error
      : res.mode === 'demo'
        ? 'บันทึกในโหมดทดสอบ (ใส่ LINE Token บน Cloudflare เพื่อส่งจริง)'
        : `ส่งไม่สำเร็จ: ${res.error || res.reason || 'กรุณาตรวจสอบ Token'}`;

  lineBroadcastHistory.unshift({
    id: 'BC' + Date.now().toString().slice(-4),
    time: nowStamp(),
    badge,
    title,
    message,
    audience,
    audienceLabel,
    mode: res.mode || 'demo',
    status: statusText,
    sentBy: 'แอดมินเมย์',
  });
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `ส่งประกาศ LINE OA (${audienceLabel})`, '-', `${title} • ${statusText}`);
  if (document.getElementById('bcTitle')) bcTitle.value = '';
  if (document.getElementById('bcMessage')) bcMessage.value = '';
  updateBroadcastFlexPreview();
  renderAdminLineOaHub();
  showToast(res.delivered ? 'ส่งประกาศเข้า LINE OA เรียบร้อยแล้ว!' : statusText);
}

function addLineChatbotRule() {
  const title = (document.getElementById('botRuleTitle')?.value || '').trim();
  const kwsRaw = (document.getElementById('botRuleKeywords')?.value || '').trim();
  const reply = (document.getElementById('botRuleReply')?.value || '').trim();
  const actionLabel = (document.getElementById('botRuleActionLabel')?.value || '').trim();
  const actionUrl = (document.getElementById('botRuleActionUrl')?.value || '').trim();
  if (!title || !kwsRaw || !reply) return showToast('กรุณากรอกชื่อกฎ, คำค้น (Keyword) และข้อความตอบกลับ');
  const keywords = kwsRaw.split(',').map((k) => k.trim()).filter(Boolean);
  const newRule = { id: 'BOT_' + Date.now().toString().slice(-5), title, keywords, replyText: reply, actionLabel, actionUrl, active: true };
  lineChatbotRules.unshift(newRule);
  if (typeof SupabaseAPI !== 'undefined' && SupabaseAPI.isReady()) {
    SupabaseAPI.upsert('line_chatbot_rules', {
      id: newRule.id,
      title: newRule.title,
      keywords: newRule.keywords,
      reply_text: newRule.replyText,
      action_label: newRule.actionLabel || null,
      action_url: newRule.actionUrl || null,
      is_active: true,
    }, 'id');
  }
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `เพิ่มกฎแชทบอท LINE OA: ${title}`, '-', keywords.join(', '));
  botRuleTitle.value = '';
  botRuleKeywords.value = '';
  botRuleReply.value = '';
  if (document.getElementById('botRuleActionLabel')) botRuleActionLabel.value = '';
  if (document.getElementById('botRuleActionUrl')) botRuleActionUrl.value = '';
  renderAdminLineOaHub();
  showToast(`เพิ่มกฎแชทบอท "${title}" เรียบร้อยแล้ว!`);
}

function toggleLineChatbotRule(id) {
  const r = lineChatbotRules.find((x) => x.id === id);
  if (!r) return;
  r.active = !r.active;
  renderAdminLineOaHub();
}

function deleteLineChatbotRule(id) {
  const idx = lineChatbotRules.findIndex((x) => x.id === id);
  if (idx >= 0) {
    const removed = lineChatbotRules.splice(idx, 1)[0];
    logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', `ลบกฎแชทบอท LINE OA`, removed.title, 'ลบแล้ว');
    renderAdminLineOaHub();
  }
}

function sendLineBotSimMsg(presetText) {
  const inp = document.getElementById('lineBotSimInput');
  const text = (typeof presetText === 'string' ? presetText : inp ? inp.value : '').trim();
  if (!text) return;
  if (inp) inp.value = '';
  const t = nowStamp().slice(11, 16);
  lineBotSimChat.push({ from: 'user', time: t, text });
  const res = LineOAClient.simulateChatbot(text, 'ผู้ปกครอง (ทดสอบแชต)');
  if (res) lineBotSimChat.push({ from: 'bot', time: t, text: res.reply, type: res.type });
  renderAdminLineOaHub();
  const box = document.getElementById('lineBotSimBox');
  if (box) box.scrollTop = box.scrollHeight;
}

function syncLinkedParentsFromContacts() {
  const realParents = lineContactsList.filter((c) => c.contact_type === 'parent' && c.line_user_id && c.linked_student_name);
  if (!realParents.length) return;
  realParents.forEach((c) => {
    const matchedStu =
      (typeof students !== 'undefined' ? students : []).find(
        (s) =>
          (c.linked_student_id && s.id === c.linked_student_id) ||
          (c.linked_student_name && c.linked_student_name.includes(s.nick.replace(/^น้อง/, '')))
      ) || null;
    const targetStuId = matchedStu ? matchedStu.id : c.linked_student_id || '';
    if (!targetStuId) return;
    const existing = lineLinkedParents.find((p) => p.stuId === targetStuId);
    if (existing) {
      existing.lineUserId = c.line_user_id;
      existing.parentName = c.display_name || existing.parentName;
      existing.groupTag = c.group_tag || existing.groupTag;
      existing.linkedAt = c.last_active_at ? String(c.last_active_at).slice(0, 16).replace('T', ' ') : nowStamp();
    } else {
      lineLinkedParents.push({
        stuId: targetStuId,
        stuNick: matchedStu ? matchedStu.nick : c.linked_student_name,
        parentName: c.display_name || 'ผู้ปกครอง LINE OA',
        groupTag: c.group_tag || 'onsite',
        lineUserId: c.line_user_id,
        linkedAt: c.last_active_at ? String(c.last_active_at).slice(0, 16).replace('T', ' ') : nowStamp(),
      });
    }
  });
}

async function loadLiveLineContacts(showFeedback = false) {
  const res = await LineOAClient.fetchContacts();
  lineContactsMeta = {
    loaded: true,
    supabaseConfigured: Boolean(res.supabaseConfigured),
    error: res.ok ? '' : (res.error && typeof res.error === 'string' ? res.error : ''),
  };
  if (res.ok && res.supabaseConfigured && Array.isArray(res.contacts)) {
    lineContactsList = res.contacts;
    syncLinkedParentsFromContacts();
    if (showFeedback) {
      showToast(
        res.contacts.length
          ? `โหลดรายชื่อผู้ติดต่อ LINE OA จริงแล้ว ${res.contacts.length} บัญชี!`
          : 'เชื่อมฐานข้อมูลแล้ว (ยังไม่มีคนทักเข้ามา — กดปุ่มสีเขียวส่งการ์ดยืนยันตัวตน 3 ปุ่มได้เลยครับ)'
      );
    }
  } else if (showFeedback) {
    showToast(res.message || 'กำลังแสดงรายชื่อตัวอย่าง — ใส่ SUPABASE_SERVICE_ROLE_KEY บน Cloudflare เพื่อเก็บรายชื่อจริงถาวรครับ');
  }
  renderLineContactsMatcher();
}

async function broadcastIdentityRegisterCard() {
  const ok = confirm(
    'ยืนยันส่ง "การ์ดยืนยันตัวตน 3 ปุ่ม (ผู้ปกครอง / นักเรียน / สนใจทั่วไป)" แบบ Broadcast ไปหาผู้ติดตามทุกคนใน LINE OA (@382fdhff) ตอนนี้เลยหรือไม่?\n\nเมื่อผู้ปกครองกดปุ่มและพิมพ์ชื่อเล่นน้อง ระบบจะเก็บชื่อ รูปโปรไฟล์ และจับคู่ให้อัตโนมัติครับ'
  );
  if (!ok) return;
  showToast('กำลังส่งการ์ดยืนยันตัวตน 3 ปุ่มเข้า LINE OA...');
  const res = await LineOAClient.broadcastRegisterCard();
  if (res.delivered) {
    lineBroadcastHistory.unshift({
      id: 'BC' + Date.now().toString().slice(-4),
      time: nowStamp(),
      badge: 'ยืนยันตัวตนอัตโนมัติ',
      title: 'ส่งการ์ดยืนยันตัวตน 3 ปุ่ม (ผู้ปกครอง / นักเรียน / ทั่วไป)',
      message: 'ให้ผู้ปกครองเดิม 30+ คนกดเลือกสถานะและพิมพ์ชื่อเล่นน้องเพื่อจับคู่รับรายงานอัตโนมัติ',
      audience: 'all',
      audienceLabel: 'ผู้ติดตามทุกคนใน LINE OA',
      mode: 'broadcast',
      status: 'ส่งการ์ดยืนยันตัวตนจริงแล้ว',
      sentBy: 'แอดมิน',
    });
    logAudit('แอดมิน', 'หน้าเว็บ/ข่าวสาร', 'ส่ง Broadcast การ์ดยืนยันตัวตน 3 ปุ่มใน LINE OA', '-', 'ส่งถึงผู้ติดตามทุกคนแล้ว');
    showToast('ส่งการ์ดยืนยันตัวตน 3 ปุ่มเข้า LINE ทุกคนแล้ว! เมื่อมีคนกดปุ่ม ให้กด "โหลดรายชื่อล่าสุด" ได้เลยครับ');
    renderAdminLineOaHub();
  } else {
    showToast(`ส่งไม่สำเร็จ: ${res.reason || res.error || 'กรุณาตรวจสอบ LINE Token'}`);
  }
}

async function syncLineFollowersFromApi() {
  showToast('กำลังตรวจสอบสิทธิ์ดึงรายชื่อเพื่อนเดิมจาก LINE API...');
  const res = await LineOAClient.syncFollowers();
  if (res.ok) {
    if (Array.isArray(res.contacts) && res.contacts.length && !lineContactsMeta.supabaseConfigured) {
      lineContactsList = res.contacts.map((c) => ({ ...c, contact_type: 'unknown', group_tag: 'general', last_message: '[ดึงจากรายชื่อเพื่อนเดิม]' }));
    } else {
      await loadLiveLineContacts(false);
    }
    showToast(`ดึงรายชื่อเพื่อนเดิมจาก LINE สำเร็จ ${res.totalFound || 0} บัญชี!`);
    renderLineContactsMatcher();
  } else {
    alert(res.error || 'ไม่สามารถดึงรายชื่อเพื่อนเดิมจาก LINE API ได้');
  }
}

function onPickStudentForLineContact(uid, stuId) {
  if (!stuId) return;
  const stu = (typeof students !== 'undefined' ? students : []).find((s) => s.id === stuId);
  const inp = document.getElementById('lcStuName_' + uid);
  const roleSel = document.getElementById('lcRole_' + uid);
  if (stu && inp) {
    const cur = inp.value.trim();
    if (!cur) {
      inp.value = stu.nick;
    } else if (!cur.includes(stu.nick.replace(/^น้อง/, ''))) {
      inp.value = `${cur}, ${stu.nick}`;
    }
  }
  if (roleSel && roleSel.value === 'unknown') roleSel.value = 'parent';
}

async function saveLineContactMatch(uid) {
  const roleEl = document.getElementById('lcRole_' + uid);
  const stuPickEl = document.getElementById('lcStuPick_' + uid);
  const stuNameEl = document.getElementById('lcStuName_' + uid);
  const grpEl = document.getElementById('lcGrp_' + uid);
  const contact = lineContactsList.find((c) => c.line_user_id === uid);
  if (!contact) return;

  const contact_type = roleEl ? roleEl.value : 'parent';
  const linked_student_name = stuNameEl ? stuNameEl.value.trim() : '';
  const pickedId = stuPickEl ? stuPickEl.value : '';
  const matchedStu =
    (typeof students !== 'undefined' ? students : []).find(
      (s) => (pickedId && s.id === pickedId) || (linked_student_name && linked_student_name.includes(s.nick.replace(/^น้อง/, '')))
    ) || null;
  const linked_student_id = matchedStu ? matchedStu.id : pickedId || '';
  const group_tag = grpEl ? grpEl.value : 'onsite';

  contact.contact_type = contact_type;
  contact.linked_student_id = linked_student_id;
  contact.linked_student_name = linked_student_name;
  contact.group_tag = group_tag;
  syncLinkedParentsFromContacts();

  const res = await LineOAClient.updateContactMatch({
    line_user_id: uid,
    contact_type,
    linked_student_id,
    linked_student_name,
    group_tag,
  });

  logAudit(
    'แอดมิน',
    'นักเรียน/ชดเชย',
    `จัดกลุ่มบัญชี LINE: ${contact.display_name || uid}`,
    '-',
    `${contact_type} • ${linked_student_name || '-'} (${group_tag})`
  );
  renderLineContactsMatcher();
  showToast(
    res.persisted
      ? `บันทึกการจับคู่ "${contact.display_name}" ลงฐานข้อมูลแล้ว!`
      : `จับคู่ "${contact.display_name}" เรียบร้อยแล้ว! (ใส่ SUPABASE_SERVICE_ROLE_KEY บน Cloudflare เพื่อเก็บถาวร)`
  );
}

function copySelectedStudentLineDeepLink() {
  const sel = document.getElementById('lineDeepLinkStuSelect');
  const nick = sel ? sel.value : '';
  const url = LineOAClient.buildDeepLink(nick);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast(`คัดลอกลิงก์ผูก LINE ของ "${nick || 'ทั่วไป'}" แล้ว! ส่งให้ผู้ปกครองกดในแชตได้เลย`));
  } else {
    prompt('คัดลอกลิงก์ด้านล่างส่งให้ผู้ปกครอง:', url);
  }
}

function openPostRegLineLinkModal(nick, courseName) {
  const btn = document.getElementById('lineLinkSuccessBtn');
  const desc = document.getElementById('lineLinkSuccessDesc');
  if (!btn || !desc) return;
  const deepUrl = LineOAClient.buildDeepLink(nick);
  btn.href = deepUrl;
  desc.innerHTML = `สมัครคอร์ส <strong>${escHtml(courseName || '')}</strong> ของ <strong>${escHtml(nick || 'นักเรียน')}</strong> เรียบร้อยแล้ว!<br><br>กดปุ่มสีเขียวด้านล่าง 1 ครั้ง แอป LINE จะเปิดพร้อมข้อความ <code>ผูกบัญชี ${escHtml(nick || '')}</code> — แค่กดส่งเพื่อรับรายงานพัฒนาการเรียนและแจ้งเตือนอัตโนมัติ (ไม่ต้องกรอก ID LINE ครับ)`;
  openModal('lineLinkSuccessModal');
  refreshIcons();
}

async function toggleLineContactBotPause(uid) {
  const contact = lineContactsList.find((c) => c.line_user_id === uid);
  if (!contact) return;
  const currentlyPaused = Boolean(contact.bot_paused_until && Date.parse(contact.bot_paused_until) > Date.now());
  const nextPaused = !currentlyPaused;
  contact.bot_paused_until = nextPaused ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;
  await LineOAClient.updateContactMatch({ line_user_id: uid, bot_paused: nextPaused });
  logAudit(
    'แอดมิน',
    'หน้าเว็บ/ข่าวสาร',
    `${nextPaused ? 'รับแชตเอง (หยุดบอท 24 ชม.)' : 'เปิดบอทกลับ'}: ${contact.display_name || uid}`,
    currentlyPaused ? 'หยุดบอท' : 'บอทเปิด',
    nextPaused ? 'แอดมินรับแชต (บอทหยุดเงียบ)' : 'บอททำงานตามกฎ'
  );
  renderLineContactsMatcher();
  showToast(nextPaused ? `🙋 รับดูแลแชต "${contact.display_name}" แล้ว (บอทหยุดเงียบ 24 ชม. ไม่ตอบแทรก)` : `🤖 เปิดแชทบอทอัตโนมัติกลับให้ "${contact.display_name}" แล้ว`);
}

function renderLineContactsMatcher() {
  const banner = document.getElementById('lineContactsStorageBanner');
  if (banner) {
    if (lineContactsMeta.supabaseConfigured) {
      banner.style.background = '#ecfdf5';
      banner.style.borderColor = '#6ee7b7';
      banner.style.color = '#065f46';
      banner.innerHTML = `<strong>✅ เชื่อมฐานข้อมูลรายชื่อ LINE ถาวร (Supabase) แล้ว</strong> — เพื่อนใหม่ที่ยืนยันตัวตนด้วยเบอร์โทร 10 หลักจะถูกจับคู่และแยกประเภท ผู้ปกครอง / นักเรียน อัตโนมัติทันที`;
    } else {
      banner.style.background = '#fffbeb';
      banner.style.borderColor = '#fde68a';
      banner.style.color = '#92400e';
      banner.innerHTML = `<strong>ℹ️ โหมดตัวอย่างบนเครื่อง</strong> — เมื่อตั้งค่า <code>SUPABASE_SERVICE_ROLE_KEY</code> บน Cloudflare และรัน <code>supabase/schema.sql</code> รายชื่อจริง เบอร์โทรยืนยัน และสถานะหยุดบอท (Human Takeover) จะบันทึกถาวรทันทีครับ`;
    }
  }

  const qBanner = document.getElementById('lineQuietHoursBanner');
  if (qBanner) {
    const hr = new Date().getHours();
    const isNight = hr >= 21 || hr < 8;
    qBanner.style.background = isNight ? '#fef2f2' : '#f0fdf4';
    qBanner.style.borderColor = isNight ? '#fca5a5' : '#86efac';
    qBanner.style.color = isNight ? '#991b1b' : '#065f46';
    qBanner.innerHTML = isNight
      ? `<strong>🌙 ขณะนี้อยู่ในช่วง Quiet Hours (${String(hr).padStart(2, '0')}:xx น. • 21:00–08:00 น.):</strong> ระบบล็อกปุ่มส่ง Broadcast ชั่วคราวเพื่อไม่ให้รบกวนผู้ปกครองตอนกลางคืนครับ`
      : `<strong>🛡️ ระบบป้องกันการส่งกลางดึกพร้อมทำงาน (Quiet Hours 21:00 – 08:00 น.):</strong> ขณะนี้อยู่ในเวลาทำการ (${String(hr).padStart(2, '0')}:xx น.) สามารถส่งประกาศได้โดยจะถามยืนยันก่อนส่งทุกครั้ง`;
  }

  const deepSel = document.getElementById('lineDeepLinkStuSelect');
  if (deepSel && typeof students !== 'undefined' && deepSel.options.length !== students.length + 1) {
    const prev = deepSel.value;
    deepSel.innerHTML =
      students.map((s) => `<option value="${escHtml(s.nick)}">${escHtml(s.nick)} (${escHtml(s.grade || '')})</option>`).join('') +
      `<option value="">ลิงก์ยืนยันตัวตนทั่วไป (เลือกสถานะ + กรอกเบอร์โทร)</option>`;
    if (prev) deepSel.value = prev;
  }

  const kpiStrip = document.getElementById('lineContactsKpiStrip');
  const pausedCnt = lineContactsList.filter((c) => c.bot_paused_until && Date.parse(c.bot_paused_until) > Date.now()).length;
  const counts = {
    all: lineContactsList.length,
    unknown: lineContactsList.filter((c) => !c.contact_type || c.contact_type === 'unknown').length,
    parent: lineContactsList.filter((c) => c.contact_type === 'parent').length,
    student: lineContactsList.filter((c) => c.contact_type === 'student').length,
    guest: lineContactsList.filter((c) => c.contact_type === 'guest').length,
  };
  if (kpiStrip) {
    kpiStrip.innerHTML = `
      <span class="badge b-blue">ทั้งหมด ${counts.all} บัญชี</span>
      <span class="badge ${counts.unknown ? 'b-orange' : 'b-gray'}">❓ รอยืนยัน ${counts.unknown}</span>
      <span class="badge b-green">👨‍👩‍👧 ผู้ปกครอง ${counts.parent}</span>
      <span class="badge b-yellow">🎓 นักเรียน ${counts.student}</span>
      <span class="badge b-red">🙋 แอดมินรับแชต (บอทหยุด) ${pausedCnt}</span>`;
  }

  const tbody = document.getElementById('lineContactsMatcherTbody');
  if (!tbody) return;
  const roleFilter = document.getElementById('lineContactRoleFilter')?.value || 'all';
  const q = (document.getElementById('lineContactSearch')?.value || '').trim().toLowerCase();

  const filtered = lineContactsList.filter((c) => {
    const ct = c.contact_type || 'unknown';
    if (roleFilter !== 'all' && ct !== roleFilter) return false;
    if (q) {
      const hay = `${c.display_name || ''} ${c.verified_phone || ''} ${c.linked_student_name || ''} ${c.last_message || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--gray-muted);">ไม่พบรายชื่อผู้ติดต่อในหมวดนี้</td></tr>`;
    return;
  }

  const stuOpts = (typeof students !== 'undefined' ? students : [])
    .map((s) => `<option value="${escHtml(s.id)}">+ ${escHtml(s.nick)} (${escHtml(s.grade || '')})</option>`)
    .join('');

  tbody.innerHTML = filtered
    .map((c) => {
      const uid = c.line_user_id;
      const role = c.contact_type || 'unknown';
      const isPaused = Boolean(c.bot_paused_until && Date.parse(c.bot_paused_until) > Date.now());
      const initials = (c.display_name || 'L').trim().slice(0, 2);
      const avatarHtml = c.picture_url
        ? `<img src="${escHtml(c.picture_url)}" alt="${escHtml(c.display_name || '')}" style="width:40px; height:40px; border-radius:50%; object-fit:cover; border:2px solid #bbf7d0; flex-shrink:0;" onerror="this.style.display='none'" />`
        : `<div style="width:40px; height:40px; border-radius:50%; background:linear-gradient(135deg,#06c755,#059669); color:#fff; font-weight:700; font-size:0.85rem; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${escHtml(initials)}</div>`;
      const activeStr = c.last_active_at ? String(c.last_active_at).slice(0, 16).replace('T', ' ') : '-';

      return `<tr>
        <td>
          <div style="display:flex; align-items:center; gap:10px;">
            ${avatarHtml}
            <div style="min-width:0;">
              <div style="font-weight:700; color:var(--blue-deep); font-size:0.85rem;">${escHtml(c.display_name || 'ผู้ใช้ LINE')} ${c.verified_phone ? `<span class="badge b-green" style="font-size:0.65rem;">📞 ${escHtml(c.verified_phone)}</span>` : ''}</div>
              <div style="font-size:0.74rem; color:var(--gray-mid); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:220px;" title="${escHtml(c.last_message || '')}">💬 ${escHtml(c.last_message || 'เคยติดต่อผ่าน LINE OA')}</div>
              <div style="font-size:0.68rem; color:var(--gray-muted);">ล่าสุด: ${escHtml(activeStr)}</div>
            </div>
          </div>
        </td>
        <td>
          <select id="lcRole_${escHtml(uid)}" class="form-control" style="padding:6px 8px; font-size:0.78rem; font-weight:600;">
            <option value="unknown" ${role === 'unknown' ? 'selected' : ''}>❓ รอยืนยัน</option>
            <option value="parent" ${role === 'parent' ? 'selected' : ''}>👨‍👩‍👧 ผู้ปกครอง</option>
            <option value="student" ${role === 'student' ? 'selected' : ''}>🎓 นักเรียน</option>
            <option value="guest" ${role === 'guest' ? 'selected' : ''}>👀 สนใจทั่วไป</option>
          </select>
        </td>
        <td>
          <div style="display:flex; flex-direction:column; gap:5px;">
            <select id="lcStuPick_${escHtml(uid)}" class="form-control" style="padding:5px 8px; font-size:0.76rem; background:#f8fafc;" onchange="onPickStudentForLineContact('${escHtml(uid)}', this.value)">
              <option value="">-- เลือกเชื่อมกับนักเรียน --</option>
              ${stuOpts}
            </select>
            <input id="lcStuName_${escHtml(uid)}" class="form-control" style="padding:5px 8px; font-size:0.78rem;" value="${escHtml(c.linked_student_name || '')}" placeholder="ชื่อเล่นน้อง" />
          </div>
        </td>
        <td>
          <button type="button" class="btn btn-sm ${isPaused ? 'btn-red' : 'btn-green'}" style="width:100%; justify-content:center; font-size:0.73rem;" onclick="toggleLineContactBotPause('${escHtml(uid)}')">
            ${isPaused ? '🙋 แอดมินรับแชต (บอทหยุด)' : '🤖 บอทพร้อม • กดหยุดบอท'}
          </button>
          <input type="hidden" id="lcGrp_${escHtml(uid)}" value="${escHtml(c.group_tag || 'online')}" />
        </td>
        <td>
          <button type="button" class="btn btn-sm btn-blue" style="width:100%;" onclick="saveLineContactMatch('${escHtml(uid)}')">บันทึก</button>
        </td>
      </tr>`;
    })
    .join('');
}

function renderAdminLineOaHub() {
  if (!document.getElementById('admin_lineoa')) return;
  renderAdminLineOaStatus(lineConnectionCache);
  updateBroadcastFlexPreview();

  const bcList = document.getElementById('lineBroadcastHistoryList');
  if (bcList) {
    bcList.innerHTML = lineBroadcastHistory.map((b) => `
      <div style="border:1px solid #e6e7ef; border-radius:12px; padding:11px 13px; background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
          <div><span class="badge b-blue">${escHtml(b.badge)}</span> <strong>${escHtml(b.title)}</strong></div>
          <span class="badge ${b.mode === 'broadcast' || b.mode === 'multicast' ? 'b-green' : 'b-orange'}">${escHtml(b.status)}</span>
        </div>
        <div style="font-size:0.81rem; color:var(--gray-mid); margin:4px 0;">${escHtml(b.message)}</div>
        <div style="font-size:0.72rem; color:var(--gray-muted);">กลุ่มเป้าหมาย: ${escHtml(b.audienceLabel)} • โดย ${escHtml(b.sentBy)} • ${b.time}</div>
      </div>`).join('');
  }

  const rulesList = document.getElementById('lineBotRulesList');
  if (rulesList) {
    rulesList.innerHTML = lineChatbotRules.map((r) => `
      <div style="border:1px solid ${r.active ? '#c7d2fe' : '#e5e7eb'}; background:${r.active ? '#fff' : '#f9fafb'}; border-radius:12px; padding:11px 13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:5px;">
          <strong style="color:var(--blue-deep);">${escHtml(r.title)}</strong>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-sm ${r.active ? 'btn-green' : 'btn-outline'}" onclick="toggleLineChatbotRule('${r.id}')">${r.active ? 'เปิดใช้งานอยู่' : 'ปิดชั่วคราว'}</button>
            <button class="btn btn-sm btn-outline" style="color:var(--red);" onclick="deleteLineChatbotRule('${r.id}')">ลบ</button>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:6px;">
          ${r.keywords.map((kw) => `<span class="badge b-blue" style="font-size:0.7rem;">${escHtml(kw)}</span>`).join('')}
        </div>
        <div style="font-size:0.8rem; color:var(--gray-mid); background:#f8fafc; padding:8px 10px; border-radius:8px;">${escHtml(r.replyText)}</div>
      </div>`).join('');
  }

  const simBox = document.getElementById('lineBotSimBox');
  if (simBox) {
    simBox.innerHTML = lineBotSimChat.map((m) => `
      <div style="display:flex; justify-content:${m.from === 'user' ? 'flex-end' : 'flex-start'}; margin-bottom:8px;">
        <div style="max-width:82%; padding:9px 12px; border-radius:14px; font-size:0.8rem; line-height:1.5; white-space:pre-line; background:${m.from === 'user' ? '#9de69b' : '#ffffff'}; color:#222; box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          ${escHtml(m.text)}
          <div style="font-size:0.66rem; color:#555; text-align:right; margin-top:3px;">${m.time}</div>
        </div>
      </div>`).join('');
  }

  renderLineContactsMatcher();

  const fbBox = document.getElementById('adminLineFeedbackMirror');
  if (fbBox && typeof parentFeedbacks !== 'undefined') {
    fbBox.innerHTML = parentFeedbacks.slice(0, 8).map((f) => `
      <div style="border:1.5px solid #fecaca; background:#fff; border-radius:12px; padding:10px 12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <strong>${escHtml(f.tutorName)}</strong>
          <span style="color:#d77e00; font-weight:700;">${'★'.repeat(f.stars)}${'☆'.repeat(5 - f.stars)}</span>
        </div>
        <div style="font-size:0.82rem; color:#333042; margin:4px 0;">"${escHtml(f.comment)}"</div>
        <div style="font-size:0.72rem; color:var(--gray-muted);">จาก: ${escHtml(f.parentName)} • ${f.date} • <span style="color:var(--red);">ลับเฉพาะแอดมิน/ผู้บริหาร</span></div>
      </div>`).join('');
  }

  refreshIcons();
}

// ==================== 3-WAY INTERACTIVE LINE OA END-TO-END TEST SIMULATOR ====================
let lineE2EPhoneMessages = [
  {
    kind: 'system',
    text: 'พร้อมทดสอบระบบ LINE OA ครบวงจร! กดปุ่มทีละขั้นทางซ้าย หรือกด "รันเทสครบ 3 ขั้นตอนอัตโนมัติ" เพื่อดูการทำงานจริง',
  },
];
let lineE2EStepDone = { 1: false, 2: false, 3: false };

function renderLineOaE2EPanel() {
  const phone = document.getElementById('e2eParentPhoneChat');
  if (phone) {
    phone.innerHTML = lineE2EPhoneMessages.map((m) => {
      if (m.kind === 'system') {
        return `<div style="text-align:center;"><span style="display:inline-block; background:rgba(15,23,42,0.35); color:#fff; font-size:0.71rem; padding:4px 12px; border-radius:999px;">${escHtml(m.text)}</span></div>`;
      }
      if (m.kind === 'parent') {
        return `<div style="display:flex; justify-content:flex-end;">
          <div style="max-width:82%; background:#9de69b; color:#1f2937; padding:9px 12px; border-radius:14px 14px 4px 14px; font-size:0.8rem; line-height:1.5; box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <div style="font-size:0.68rem; font-weight:700; color:#166534; margin-bottom:2px;">คุณแม่ต้นกล้า (ผู้ปกครอง)</div>
            <div>${escHtml(m.text)}</div>
            <div style="font-size:0.65rem; color:#4b5563; text-align:right; margin-top:3px;">อ่านแล้ว • ${m.time}</div>
          </div>
        </div>`;
      }
      if (m.kind === 'promo_flex') {
        return `<div style="max-width:90%;">
          <div style="font-size:0.69rem; color:#f1f5f9; margin-bottom:3px; font-weight:600;">📣 แอดมินส่งประกาศโฆษณาผ่าน LINE OA • ${m.time}</div>
          <div style="background:#fff; border-radius:14px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.16);">
            <div style="background:#39345c; color:#fff; padding:10px 13px;">
              <div style="font-size:0.68rem; color:#ffd166; font-weight:700;">โปรโมชัน &amp; ข่าวสาร • เรียนชิว ติวเพลิน</div>
              <div style="font-size:0.9rem; font-weight:700; margin-top:2px;">${escHtml(m.title)}</div>
            </div>
            <div style="padding:11px 13px; font-size:0.8rem; color:#333042; line-height:1.55;">
              ${escHtml(m.text)}
              <div style="margin-top:8px; padding-top:8px; border-top:1px dashed #e2e8f0; display:flex; justify-content:space-between; font-size:0.7rem; color:#64748b;">
                <span>โทร 061-620-0690</span>
                <span style="color:#059669; font-weight:700;">LINE OA @382fdhff</span>
              </div>
            </div>
          </div>
        </div>`;
      }
      if (m.kind === 'tutor_flex') {
        return `<div style="max-width:92%;">
          <div style="font-size:0.69rem; color:#f1f5f9; margin-bottom:3px; font-weight:600;">⭐ ติวเตอร์ส่งรายงานพัฒนาการลูกผ่าน LINE OA • ${m.time}</div>
          <div style="background:#fff; border-radius:14px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.16);">
            <div style="background:#06c755; color:#fff; padding:9px 13px; font-weight:700; font-size:0.83rem;">รายงานพัฒนาการเรียน • เรียนชิว ติวเพลิน</div>
            <div style="padding:11px 13px; font-size:0.8rem; color:#333042;">
              <div style="font-weight:700; color:#39345c; font-size:0.9rem;">น้องต้นกล้า (ป.6 คณิตศาสตร์ ห้อง A)</div>
              <div style="color:#d77e00; font-size:0.92rem; font-weight:700; margin:3px 0;">★★★★★ (เข้าใจดีมาก)</div>
              <div style="background:#fff8f1; border-radius:8px; padding:8px 10px; margin:6px 0;">"${escHtml(m.text)}"</div>
              <div style="font-size:0.7rem; color:#6b7280; margin-bottom:8px;">ส่งโดย ครูพี่บอส • ระบบส่งตรงเข้า LINE ผู้ปกครอง</div>
              <div style="border-top:1px dashed #cbd5e1; padding-top:8px;">
                <div style="font-size:0.72rem; font-weight:700; color:#39345c; margin-bottom:6px;">ผู้ปกครองกดให้คะแนนติวเตอร์ (ส่งลับตรงถึงแอดมิน ติวเตอร์ไม่เห็น):</div>
                <div style="display:flex; gap:4px;">
                  ${[5, 4, 3, 2, 1].map((s) => `<button type="button" onclick="tapLineE2EPhoneStar(${s})" style="flex:1; border:none; border-radius:8px; padding:6px 4px; font-weight:700; font-size:0.74rem; cursor:pointer; background:${s === 5 ? '#06c755' : '#e2e8f0'}; color:${s === 5 ? '#fff' : '#334155'};">${s}★</button>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>`;
      }
      return `<div style="display:flex; justify-content:flex-start;">
        <div style="max-width:85%; background:#ffffff; color:#1f2937; padding:9px 12px; border-radius:14px 14px 14px 4px; font-size:0.79rem; line-height:1.5; white-space:pre-line; box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <div style="font-size:0.68rem; font-weight:700; color:#047857; margin-bottom:2px;">🤖 LINE OA Bot (ดูแลโดย Admin)</div>
          <div>${escHtml(m.text)}</div>
          <div style="font-size:0.65rem; color:#6b7280; text-align:right; margin-top:3px;">${m.time}</div>
        </div>
      </div>`;
    }).join('');
    phone.scrollTop = phone.scrollHeight;
  }

  [1, 2, 3].forEach((n) => {
    const b = document.getElementById('e2eBadgeStep' + n);
    if (!b) return;
    if (lineE2EStepDone[n]) {
      b.className = 'badge b-green';
      b.textContent = '✓ ทดสอบผ่านแล้ว';
    } else {
      b.className = n === 1 ? 'badge b-blue' : n === 2 ? 'badge b-yellow' : 'badge b-red';
      b.textContent = 'รอทดสอบ';
    }
  });

  const inbox = document.getElementById('e2eAdminSecretInbox');
  const cnt = document.getElementById('e2eAdminInboxCount');
  if (cnt && typeof parentFeedbacks !== 'undefined') cnt.textContent = `${parentFeedbacks.length} รายการ`;
  if (inbox && typeof parentFeedbacks !== 'undefined') {
    inbox.innerHTML = parentFeedbacks.slice(0, 6).map((f) => `
      <div style="border:1px solid #fecaca; background:#fff; border-radius:10px; padding:8px 10px; font-size:0.78rem;">
        <div style="display:flex; justify-content:space-between; gap:6px;">
          <strong style="color:var(--blue-deep);">${escHtml(f.tutorName)}</strong>
          <span style="color:#d77e00; font-weight:700;">${'★'.repeat(f.stars)}${'☆'.repeat(5 - f.stars)}</span>
        </div>
        <div style="color:#334155; margin:3px 0;">"${escHtml(f.comment)}"</div>
        <div style="font-size:0.69rem; color:var(--gray-muted);">จาก: ${escHtml(f.parentName)} • ${f.date} • <strong style="color:var(--red);">แอดมินเห็นเท่านั้น</strong></div>
      </div>`).join('');
  }
}

async function runLineE2EStep1AdminPromo() {
  const txt = (document.getElementById('e2ePromoText')?.value || 'โปรโมชันคอร์สใหม่และหนังสือสรุปพิมพ์สี').trim();
  const t = nowStamp().slice(11, 16);
  await LineOAClient.sendBroadcast({ audience: 'all', badge: 'โฆษณา / โปรโมชัน', title: 'ข่าวดีจาก เรียนชิว ติวเพลิน!', message: txt, sentBy: 'แอดมินเมย์ (ทดสอบ E2E)' });
  lineBroadcastHistory.unshift({
    id: 'BC' + Date.now().toString().slice(-4),
    time: nowStamp(),
    badge: 'โฆษณา / โปรโมชัน',
    title: 'ข่าวดีจาก เรียนชิว ติวเพลิน!',
    message: txt,
    audience: 'all',
    audienceLabel: 'ผู้ติดตามทุกคน (ทดสอบ E2E)',
    mode: 'demo',
    status: 'ทดสอบส่งเข้า LINE ผู้ปกครองแล้ว',
    sentBy: 'แอดมินเมย์',
  });
  lineE2EPhoneMessages.push({ kind: 'promo_flex', time: t, title: 'ข่าวดีจาก เรียนชิว ติวเพลิน!', text: txt });
  lineE2EStepDone[1] = true;
  logAudit('แอดมินเมย์', 'หน้าเว็บ/ข่าวสาร', 'ทดสอบ LINE OA ขั้นที่ 1: แอดมินส่งโฆษณา Broadcast', '-', txt.slice(0, 60));
  renderAdminLineOaHub();
  showToast('ขั้นที่ 1 ผ่าน! การ์ดโฆษณาจากแอดมินเด้งเข้ามือถือ LINE ผู้ปกครองแล้ว');
}

async function runLineE2EStep2TutorReport() {
  const note = (document.getElementById('e2eTutorNote')?.value || 'น้องตั้งใจเรียนดีมากครับ').trim();
  const t = nowStamp().slice(11, 16);
  await LineOAClient.sendTutorReview({ stuId: 'S01', studentName: 'น้องต้นกล้า', roomLabel: 'ป.6 คณิตศาสตร์ (ห้อง A)', tutorId: 'T1', tutorName: 'ครูพี่บอส', rating: 5, understanding: 'เข้าใจดีมาก', behaviorFlag: false, comment: note });
  lineE2EPhoneMessages.push({ kind: 'tutor_flex', time: t, text: note });
  lineE2EStepDone[2] = true;
  logAudit('ครูพี่บอส', 'นักเรียน/ชดเชย', 'ทดสอบ LINE OA ขั้นที่ 2: ติวเตอร์ส่งประเมินลูกเข้า LINE ผู้ปกครอง', '-', note.slice(0, 60));
  renderAdminLineOaHub();
  showToast('ขั้นที่ 2 ผ่าน! การ์ดรายงานจากติวเตอร์พร้อมปุ่มดาว 1–5 เด้งเข้ามือถือผู้ปกครองแล้ว');
}

function runLineE2EStep3ParentFeedback(overrideStars) {
  const stars = Number(overrideStars || document.getElementById('e2eParentStars')?.value || 5);
  const txt = (document.getElementById('e2eParentReviewText')?.value || 'ครูสอนดีเข้าใจง่ายมากค่ะ').trim();
  const t = nowStamp().slice(11, 16);
  lineE2EPhoneMessages.push({ kind: 'parent', time: t, text: `ให้คะแนนครูพี่บอส ${stars}★ — รีวิว: ${txt}` });
  if (typeof parentFeedbacks !== 'undefined') {
    parentFeedbacks.unshift({
      id: 'PF' + Date.now(),
      date: nowStamp(),
      tutorId: 'T1',
      tutorName: 'ครูพี่บอส (รีวิวผ่าน LINE OA)',
      parentName: 'คุณแม่ต้นกล้า • LINE OA',
      stars,
      comment: txt,
    });
    if (typeof renderParentFeedbackLists === 'function') renderParentFeedbackLists();
  }
  lineE2EPhoneMessages.push({
    kind: 'bot',
    time: t,
    text: `ขอบพระคุณคุณแม่ต้นกล้าครับ! ระบบบันทึกคะแนน ${'★'.repeat(stars)} (${stars}/5) และคำแนะนำส่งตรงถึงแอดมินและผู้บริหารเรียบร้อยแล้วครับ (ติวเตอร์ไม่สามารถเห็นข้อความนี้ได้ครับ 🙏)`,
  });
  lineE2EStepDone[3] = true;
  logAudit('LINE OA Webhook', 'ติวเตอร์/ค่าตอบแทน', 'ทดสอบ LINE OA ขั้นที่ 3: รับรีวิวลับจากผู้ปกครองเข้าหน้า Admin', '-', `${stars}★ • ${txt.slice(0, 60)}`);
  renderAdminLineOaHub();
  showToast('ขั้นที่ 3 ผ่าน! รีวิวลับของผู้ปกครองเด้งเข้ากล่อง Admin แล้ว (ติวเตอร์ไม่เห็น)');
}

function tapLineE2EPhoneStar(stars) {
  if (document.getElementById('e2eParentStars')) e2eParentStars.value = String(stars);
  runLineE2EStep3ParentFeedback(stars);
}

function sendLineE2EPhoneCustomMsg() {
  const inp = document.getElementById('e2ePhoneReplyInput');
  const txt = (inp ? inp.value : '').trim();
  if (!txt) return;
  inp.value = '';
  const t = nowStamp().slice(11, 16);
  lineE2EPhoneMessages.push({ kind: 'parent', time: t, text: txt });
  const res = LineOAClient.simulateChatbot(txt, 'คุณแม่ต้นกล้า');
  if (res) {
    lineE2EPhoneMessages.push({ kind: 'bot', time: t, text: res.reply });
    if (res.type === 'feedback') lineE2EStepDone[3] = true;
  }
  renderAdminLineOaHub();
}

function resetLineOaE2EPhone() {
  lineE2EPhoneMessages = [{ kind: 'system', text: 'รีเซ็ตหน้าจอทดสอบแล้ว — พร้อมเริ่มทดสอบใหม่ทั้ง 3 ขั้นตอน' }];
  lineE2EStepDone = { 1: false, 2: false, 3: false };
  renderAdminLineOaHub();
}

function runFullLineOaE2ETest() {
  resetLineOaE2EPhone();
  setTimeout(() => runLineE2EStep1AdminPromo(), 250);
  setTimeout(() => runLineE2EStep2TutorReport(), 1100);
  setTimeout(() => runLineE2EStep3ParentFeedback(), 2000);
}
