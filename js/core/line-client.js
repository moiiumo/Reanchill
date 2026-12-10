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

  getLinkedParentByStuId(stuId) {
    return lineLinkedParents.find((p) => p.stuId === stuId) || null;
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
    const linked = this.getLinkedParentByStuId(payload.stuId);
    const body = { ...payload, lineUserId: payload.lineUserId || linked?.lineUserId || '' };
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
  const audience = audienceEl ? audienceEl.value : 'all';
  const audienceLabel = audienceEl ? audienceEl.options[audienceEl.selectedIndex].text : 'ทุกคน';
  const badge = (document.getElementById('bcBadge')?.value || 'ประกาศสำคัญ').trim();
  const title = (document.getElementById('bcTitle')?.value || '').trim();
  const message = (document.getElementById('bcMessage')?.value || '').trim();
  const ctaLabel = (document.getElementById('bcCtaLabel')?.value || '').trim();
  const ctaUrl = (document.getElementById('bcCtaUrl')?.value || '').trim();
  if (!title || !message) return showToast('กรุณากรอกหัวข้อและข้อความประกาศก่อนส่ง');

  const userIds =
    audience === 'all'
      ? []
      : lineLinkedParents
          .filter((p) => p.lineUserId && (audience === 'linked' || p.groupTag === audience))
          .map((p) => p.lineUserId);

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

function saveParentLineLink(stuId) {
  const inp = document.getElementById('lineUidInp_' + stuId);
  const grp = document.getElementById('lineGrpSel_' + stuId);
  if (!inp) return;
  const uid = inp.value.trim();
  const groupTag = grp ? grp.value : 'onsite';
  const stu = (typeof students !== 'undefined' ? students : []).find((s) => s.id === stuId);
  let row = lineLinkedParents.find((p) => p.stuId === stuId);
  if (row) {
    row.lineUserId = uid;
    row.groupTag = groupTag;
    row.linkedAt = uid ? nowStamp() : '-';
  } else if (stu) {
    lineLinkedParents.push({
      stuId: stu.id,
      stuNick: stu.nick,
      parentName: stu.parent || '-',
      groupTag,
      lineUserId: uid,
      linkedAt: uid ? nowStamp() : '-',
    });
  }
  logAudit('แอดมินเมย์', 'นักเรียน/ชดเชย', `อัปเดต LINE User ID ผู้ปกครอง (${stu ? stu.nick : stuId})`, '-', uid || 'ยกเลิกการผูก');
  renderAdminLineOaHub();
  showToast('บันทึกการผูกบัญชี LINE ผู้ปกครองแล้ว!');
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

  const linkBody = document.getElementById('lineParentLinkTbody');
  if (linkBody && typeof students !== 'undefined') {
    linkBody.innerHTML = students.map((s) => {
      const link = lineLinkedParents.find((p) => p.stuId === s.id) || { lineUserId: '', groupTag: 'onsite', linkedAt: '-' };
      return `<tr>
        <td><strong>${escHtml(s.nick)}</strong><div style="font-size:0.72rem; color:var(--gray-muted);">${escHtml(s.grade)} • ${escHtml(s.parent || '-')}</div></td>
        <td>
          <select id="lineGrpSel_${s.id}" class="form-control" style="padding:5px 8px; font-size:0.78rem;">
            <option value="onsite" ${link.groupTag === 'onsite' ? 'selected' : ''}>ผู้ปกครอง On-site</option>
            <option value="online" ${link.groupTag === 'online' ? 'selected' : ''}>นักเรียน/ผู้ปกครอง Online</option>
            <option value="ocsc" ${link.groupTag === 'ocsc' ? 'selected' : ''}>สายสอบราชการ</option>
            <option value="engineering" ${link.groupTag === 'engineering' ? 'selected' : ''}>สายสอบวิศวะ</option>
          </select>
        </td>
        <td><input id="lineUidInp_${s.id}" class="form-control" style="padding:5px 8px; font-size:0.78rem;" value="${escHtml(link.lineUserId || '')}" placeholder="เช่น U1234abcd... (หรือให้ผู้ปกครองพิมพ์ ผูกบัญชี)" /></td>
        <td><span class="badge ${link.lineUserId ? 'b-green' : 'b-orange'}">${link.lineUserId ? 'ผูกแล้ว' : 'ยังไม่ผูก'}</span></td>
        <td><button class="btn btn-sm btn-blue" onclick="saveParentLineLink('${s.id}')">บันทึก</button></td>
      </tr>`;
    }).join('');
  }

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
