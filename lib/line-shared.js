/**
 * Shared LINE OA Messaging API & Supabase Server-Side Helpers
 * ใช้ได้ทั้งบน Cloudflare Pages Functions (Web Crypto API) และ Node.js 18+ (สำหรับทดสอบ Local)
 */

export const DEFAULT_CHATBOT_RULES = [
  {
    id: 'BOT_COURSES',
    title: 'สอบถามคอร์สเรียน & ราคา',
    keywords: ['คอร์ส', 'ราคา', 'ค่าเรียน', 'สมัคร', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6', 'ราชการ', 'วิศวะ'],
    replyText:
      'เรียนชิว ติวเพลิน เปิดสอนครบทั้งสายนักเรียน (ป.6–ม.6), สายสอบราชการ และสายสอบวิศวะ ทั้งเรียนสด On-site และ Online สามารถดูตารางราคาและสมัครเรียนผ่านหน้าเว็บได้เลยครับ',
    actionLabel: 'ดูคอร์สทั้งหมด',
    actionPath: '/#courses',
  },
  {
    id: 'BOT_BOOKS',
    title: 'สั่งซื้อหนังสือสรุป & คลังข้อสอบ',
    keywords: ['หนังสือ', 'ชีท', 'ข้อสอบ', 'สั่งซื้อ', 'รหัสหนังสือ'],
    replyText:
      'หนังสือสรุปพิมพ์สีของเรียนชิว ติวเพลิน แถมสิทธิ์เข้าคลังข้อสอบออนไลน์ 20 ข้อ/ชุด นาน 3 เดือนเต็ม! สามารถดูตัวอย่างแนวตั้งและสั่งซื้อผ่านหน้าเว็บได้เลยครับ',
    actionLabel: 'เปิดร้านหนังสือ',
    actionPath: '/#books',
  },
  {
    id: 'BOT_CONTACT',
    title: 'เวลาเปิดเรียน แผนที่ & เบอร์ติดต่อ',
    keywords: ['ติดต่อ', 'เบอร์', 'โทร', 'ที่อยู่', 'แผนที่', 'สิรินธร', 'เวลาเปิด'],
    replyText:
      'เรียนชิว ติวเพลิน อยู่ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม โทรติดต่อแอดมินได้ที่ 061-620-0690 หรือทักแชตนี้ไว้ได้เลยครับ ทีมแอดมินยินดีดูแลครับ',
    actionLabel: 'โทร 061-620-0690',
    actionPath: 'tel:0616200690',
  },
  {
    id: 'BOT_FEEDBACK',
    title: 'ส่ง Feedback ถึงแอดมิน (ติวเตอร์ไม่เห็น)',
    keywords: ['รีวิว', 'ติวเตอร์', 'แนะนำ', 'ร้องเรียน', 'ประเมิน', 'feedback'],
    replyText:
      'ผู้ปกครองสามารถพิมพ์คำแนะนำขึ้นต้นด้วยคำว่า "รีวิว ..." ได้เลยครับ เช่น "รีวิว ครูพี่บอส สอนสนุก เข้าใจง่าย" ข้อความจะถูกส่งตรงถึงแอดมินและผู้บริหารโดยเฉพาะ (ติวเตอร์จะไม่เห็นข้อความนี้ครับ)',
    actionLabel: null,
    actionPath: null,
  },
];

export const DEFAULT_QUICK_REPLY = {
  items: [
    { type: 'action', action: { type: 'message', label: 'ยืนยันตัวตน/ผูกบัญชี', text: 'ยืนยันตัวตน' } },
    { type: 'action', action: { type: 'message', label: 'ดูคอร์ส & ราคา', text: 'สอบถามคอร์สและราคา' } },
    { type: 'action', action: { type: 'message', label: 'สั่งซื้อหนังสือ', text: 'สั่งซื้อหนังสือสรุป' } },
    { type: 'action', action: { type: 'message', label: 'รีวิวติวเตอร์ (ลับ)', text: 'ต้องการส่งรีวิวติวเตอร์ถึงแอดมิน' } },
    { type: 'action', action: { type: 'message', label: 'เบอร์ติดต่อ/แผนที่', text: 'ติดต่อแอดมิน' } },
  ],
};

export function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * ตรวจสอบลายเซ็น X-Line-Signature ด้วย HMAC-SHA256 (Web Crypto API)
 */
export async function verifyLineSignature(rawBody, signatureHeader, channelSecret) {
  if (!rawBody || !signatureHeader || !channelSecret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(channelSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const bytes = new Uint8Array(sigBuf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const expected = btoa(bin);
  if (expected.length !== signatureHeader.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signatureHeader.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * เรียก LINE Messaging API (https://api.line.me/v2/bot/...)
 */
export async function callLineApi(path, channelAccessToken, method = 'POST', body = null) {
  const url = `https://api.line.me/v2/bot${path.startsWith('/') ? path : '/' + path}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${channelAccessToken}`,
      ...(body !== null ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

/**
 * บันทึก/อ่านข้อมูล Supabase ฝั่ง Server (ใช้ SERVICE_ROLE_KEY ถ้ามี หรือ fallback เป็น ANON_KEY)
 */
export async function supabaseServerRequest(env, method, table, { query = '', body = null, prefer = '' } = {}) {
  const baseUrl = (env.SUPABASE_REST_URL || `${(env.SUPABASE_URL || 'https://djkylgbfirrrvbuioljq.supabase.co').replace(/\/+$/, '')}/rest/v1`).replace(/\/+$/, '');
  const apiKey = (env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '').trim();
  if (!apiKey) return { ok: false, skipped: true };

  const qs = query ? (query.startsWith('?') ? query : `?${query}`) : '';
  const isOpaqueKey = apiKey.startsWith('sb_');
  try {
    const res = await fetch(`${baseUrl}/${encodeURIComponent(table)}${qs}`, {
      method,
      headers: {
        apikey: apiKey,
        ...(isOpaqueKey ? {} : { Authorization: `Bearer ${apiKey}` }),
        'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {}),
      },
      body: body !== null ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = text;
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
}

/**
 * สร้างการ์ด Flex Message สำหรับติวเตอร์ส่งประเมินนักเรียนให้ผู้ปกครอง
 * พร้อมปุ่มดาว 1-5 ดาว ให้ผู้ปกครองกดส่ง Feedback ลับกลับถึงแอดมินได้ทันทีในแชต LINE!
 */
export function buildTutorReviewFlex({
  studentName = 'นักเรียน',
  roomLabel = 'ห้องเรียน On-site',
  tutorId = 'T1',
  tutorName = 'ครูผู้สอน',
  rating = 5,
  understanding = 'เข้าใจดีมาก',
  behaviorFlag = false,
  comment = '',
}) {
  const stars = '★'.repeat(Math.max(1, Math.min(5, Number(rating) || 5))) + '☆'.repeat(Math.max(0, 5 - (Number(rating) || 5)));
  const bodyContents = [
    {
      type: 'text',
      text: `น้อง${studentName.replace(/^น้อง/, '')}`,
      weight: 'bold',
      size: 'lg',
      color: '#39345c',
    },
    {
      type: 'text',
      text: roomLabel,
      size: 'xs',
      color: '#6b7280',
      margin: 'xs',
    },
    {
      type: 'text',
      text: `${stars} (${understanding})`,
      size: 'md',
      weight: 'bold',
      color: '#d77e00',
      margin: 'md',
    },
  ];

  if (behaviorFlag) {
    bodyContents.push({
      type: 'box',
      layout: 'vertical',
      backgroundColor: '#fdf1ee',
      cornerRadius: 'md',
      paddingAll: 'sm',
      margin: 'md',
      contents: [
        {
          type: 'text',
          text: 'หมายเหตุ: ครูขอแจ้งเตือนเรื่องความตั้งใจในห้องเรียน',
          size: 'xs',
          color: '#d03113',
          weight: 'bold',
          wrap: true,
        },
      ],
    });
  }

  bodyContents.push(
    {
      type: 'box',
      layout: 'vertical',
      backgroundColor: '#fff8f1',
      cornerRadius: 'md',
      paddingAll: 'md',
      margin: 'md',
      contents: [
        {
          type: 'text',
          text: `"${comment || 'ตั้งใจเรียนดีมากครับ'}"`,
          size: 'sm',
          color: '#333042',
          wrap: true,
        },
      ],
    },
    {
      type: 'text',
      text: `ส่งโดย ${tutorName} • เรียนชิว ติวเพลิน`,
      size: 'xxs',
      color: '#6b7280',
      margin: 'md',
    },
    { type: 'separator', margin: 'md' },
    {
      type: 'text',
      text: 'ผู้ปกครองให้คะแนนความพึงพอใจติวเตอร์ (ส่งลับตรงถึงแอดมิน ติวเตอร์ไม่เห็น):',
      size: 'xs',
      color: '#39345c',
      weight: 'bold',
      wrap: true,
      margin: 'md',
    }
  );

  const starButtons = [5, 4, 3, 2, 1].map((s) => ({
    type: 'button',
    style: s === 5 ? 'primary' : 'secondary',
    color: s === 5 ? '#06c755' : undefined,
    height: 'sm',
    flex: 1,
    action: {
      type: 'postback',
      label: `${s}★`,
      displayText: `ให้คะแนนความพึงพอใจ ${tutorName} ${s} ดาว`,
      data: `action=parent_feedback&tutorId=${encodeURIComponent(tutorId)}&tutorName=${encodeURIComponent(tutorName)}&student=${encodeURIComponent(studentName)}&rating=${s}`,
    },
  }));

  return {
    type: 'flex',
    altText: `รายงานพัฒนาการเรียน น้อง${studentName.replace(/^น้อง/, '')} จาก ${tutorName}`,
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#06c755',
        paddingAll: 'md',
        contents: [
          {
            type: 'text',
            text: 'รายงานพัฒนาการเรียน • เรียนชิว ติวเพลิน',
            color: '#ffffff',
            weight: 'bold',
            size: 'sm',
          },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: bodyContents,
      },
      footer: {
        type: 'box',
        layout: 'horizontal',
        spacing: 'xs',
        contents: starButtons,
      },
    },
  };
}

/**
 * สร้างการ์ด Flex Message สำหรับประกาศแจ้งเตือนหลายคนพร้อมกัน (Broadcast / Multicast)
 */
export function buildBroadcastFlex({ title = 'ประกาศจากเรียนชิว ติวเพลิน', message = '', badge = 'ประกาศสำคัญ', ctaLabel = '', ctaUrl = '' }) {
  const footer =
    ctaLabel && ctaUrl && /^https?:\/\//i.test(ctaUrl)
      ? {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'button',
              style: 'primary',
              color: '#39345c',
              action: { type: 'uri', label: ctaLabel.slice(0, 20), uri: ctaUrl },
            },
          ],
        }
      : undefined;

  return {
    type: 'flex',
    altText: `[${badge}] ${title}: ${message}`.slice(0, 390),
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#39345c',
        paddingAll: 'md',
        contents: [
          { type: 'text', text: `${badge} • เรียนชิว ติวเพลิน`, color: '#ffd166', weight: 'bold', size: 'xs' },
          { type: 'text', text: title, color: '#ffffff', weight: 'bold', size: 'md', wrap: true, margin: 'xs' },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          { type: 'text', text: message, size: 'sm', color: '#333042', wrap: true },
          { type: 'text', text: 'สอบถามเพิ่มเติม โทร 061-620-0690', size: 'xxs', color: '#6b7280', margin: 'lg' },
        ],
      },
      ...(footer ? { footer } : {}),
    },
  };
}

/**
 * สร้างการ์ด Flex Message "ยืนยันตัวตน 3 ปุ่ม" (ผู้ปกครอง / นักเรียน / สนใจทั่วไป)
 * ใช้ส่ง Broadcast 1 ครั้งเพื่อดึงรายชื่อผู้ปกครองเดิม 30+ คน และส่งอัตโนมัติเมื่อมีเพื่อนใหม่แอดไลน์
 * ผู้ปกครองไม่ต้องรู้ LINE ID เลย แค่กด 1 ปุ่มแล้วพิมพ์ชื่อเล่นน้อง
 */
export function buildIdentityRegisterFlex({
  title = 'ยืนยันตัวตนเพื่อรับรายงานการเรียนอัตโนมัติ',
  subtitle = 'เรียนชิว ติวเพลิน ยกระดับระบบส่งผลประเมินจากติวเตอร์และแจ้งเตือนตารางเรียนผ่าน LINE OA กรุณากดเลือกสถานะของคุณด้านล่าง (ทำครั้งเดียวเสร็จ ไม่ต้องกรอกรหัสใดๆ ครับ)',
} = {}) {
  return {
    type: 'flex',
    altText: 'เรียนชิว ติวเพลิน: กรุณากดยืนยันตัวตน (ผู้ปกครอง / นักเรียน) เพื่อรับรายงานการเรียนอัตโนมัติ',
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#39345c',
        paddingAll: 'md',
        contents: [
          { type: 'text', text: 'เรียนชิว ติวเพลิน • ระบบผูกบัญชีอัตโนมัติ', color: '#ffd166', weight: 'bold', size: 'xs' },
          { type: 'text', text: title, color: '#ffffff', weight: 'bold', size: 'md', wrap: true, margin: 'xs' },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          { type: 'text', text: subtitle, size: 'sm', color: '#333042', wrap: true },
          {
            type: 'box',
            layout: 'vertical',
            backgroundColor: '#f0fdf4',
            cornerRadius: 'md',
            paddingAll: 'sm',
            margin: 'sm',
            contents: [
              {
                type: 'text',
                text: '• ผู้ปกครอง: รับรายงานพัฒนาการลูกจากติวเตอร์ + รีวิวติวเตอร์ลับถึงแอดมิน\n• นักเรียน: รับแจ้งเตือนตารางเรียน / คลิปชดเชย\n• บุคคลทั่วไป: รับข่าวสารคอร์สและหนังสือสรุป',
                size: 'xs',
                color: '#065f46',
                wrap: true,
              },
            ],
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          {
            type: 'button',
            style: 'primary',
            color: '#06c755',
            height: 'sm',
            action: {
              type: 'postback',
              label: '👨‍👩‍👧 ฉันเป็นผู้ปกครอง (รับรายงานลูก)',
              displayText: 'ยืนยันตัวตน: ฉันเป็นผู้ปกครอง',
              data: 'action=set_role&role=parent',
            },
          },
          {
            type: 'button',
            style: 'primary',
            color: '#39345c',
            height: 'sm',
            action: {
              type: 'postback',
              label: '🎓 ฉันเป็นนักเรียน',
              displayText: 'ยืนยันตัวตน: ฉันเป็นนักเรียน',
              data: 'action=set_role&role=student',
            },
          },
          {
            type: 'button',
            style: 'secondary',
            height: 'sm',
            action: {
              type: 'postback',
              label: '👀 สนใจสอบถามคอร์ส / หนังสือ',
              displayText: 'สนใจสอบถามคอร์สและหนังสือ',
              data: 'action=set_role&role=guest',
            },
          },
        ],
      },
    },
  };
}

/**
 * จับคู่ข้อความของผู้ปกครอง/นักเรียนกับกฎแชทบอท
 */
export function matchChatbotReply(userText, rules = DEFAULT_CHATBOT_RULES, siteBaseUrl = '') {
  const q = String(userText || '').trim().toLowerCase();
  if (!q) return null;

  if (q.includes('ผูกบัญชี') || q.includes('ลงทะเบียนผู้ปกครอง')) {
    return {
      matchedRule: 'LINK_GUIDE',
      replyText:
        'วิธีผูกบัญชีผู้ปกครองกับนักเรียน:\nพิมพ์คำว่า "ผูกบัญชี ตามด้วยชื่อเล่นน้อง" เช่น\n👉 ผูกบัญชี ต้นกล้า\nระบบจะบันทึก LINE ของผู้ปกครองไว้รับรายงานพัฒนาการจากติวเตอร์โดยตรงครับ',
    };
  }

  for (const r of rules) {
    const kws = Array.isArray(r.keywords) ? r.keywords : [];
    if (kws.some((kw) => kw && q.includes(String(kw).toLowerCase()))) {
      let text = r.replyText || r.reply_text || '';
      const path = r.actionPath || r.action_url || '';
      if (path) {
        const fullUrl = path.startsWith('http') || path.startsWith('tel:') ? path : siteBaseUrl ? `${siteBaseUrl.replace(/\/+$/, '')}${path}` : '';
        if (fullUrl) text += `\n\n🔗 ${r.actionLabel || r.action_label || 'ดูรายละเอียด'}: ${fullUrl}`;
      }
      return { matchedRule: r.id || r.title, replyText: text };
    }
  }

  return {
    matchedRule: 'FALLBACK',
    replyText:
      'ขอบคุณที่ทักมาครับ! น้องแอดมินบอทรับข้อความไว้แล้ว สามารถเลือกเมนูด้านล่าง หรือพิมพ์คำถามเกี่ยวกับ "คอร์ส/ราคา", "สั่งซื้อหนังสือ", "ผูกบัญชี <ชื่อเล่นน้อง>" หรือ "รีวิว <ข้อความถึงแอดมิน>" ได้เลยครับ (หรือโทร 061-620-0690)',
  };
}
