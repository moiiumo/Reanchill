/**
 * Cloudflare Pages Function: POST /api/line/webhook
 * Webhook หลักสำหรับรับเหตุการณ์จาก LINE Official Account:
 * 1. ตรวจสอบลายเซ็น X-Line-Signature (HMAC-SHA256)
 * 2. บันทึกผู้ปกครอง/นักเรียนที่แอดไลน์ (follow) ลง Supabase
 * 3. รับ Feedback ลับถึงแอดมินผ่านปุ่มดาว Postback หรือคำสั่ง "รีวิว ..." (ติวเตอร์ไม่เห็น)
 * 4. ผูกบัญชี LINE ผู้ปกครองกับนักเรียนผ่านคำสั่ง "ผูกบัญชี <ชื่อเล่นน้อง>"
 * 5. แชทบอทตอบคำถามอัตโนมัติ (คอร์ส, ราคา, หนังสือ, ติดต่อ) พร้อม Quick Reply
 */
import {
  DEFAULT_CHATBOT_RULES,
  DEFAULT_QUICK_REPLY,
  callLineApi,
  jsonResponse,
  matchChatbotReply,
  supabaseServerRequest,
  verifyLineSignature,
} from '../../../lib/line-shared.js';

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  return jsonResponse({
    ok: true,
    service: 'reanchill-line-webhook',
    webhookUrl: `${url.origin}/api/line/webhook`,
    configured: Boolean((context.env?.LINE_CHANNEL_SECRET || '').trim() && (context.env?.LINE_CHANNEL_ACCESS_TOKEN || '').trim()),
    message: 'นำ URL นี้ไปวางใน LINE Developers -> Messaging API -> Webhook URL แล้วกด Verify',
  });
}

export async function onRequestPost(context) {
  const env = context.env || {};
  const channelSecret = (env.LINE_CHANNEL_SECRET || '').trim();
  const channelToken = (env.LINE_CHANNEL_ACCESS_TOKEN || '').trim();
  const siteBaseUrl = (env.SITE_BASE_URL || new URL(context.request.url).origin).replace(/\/+$/, '');

  const rawBody = await context.request.text();
  const signature = context.request.headers.get('x-line-signature') || '';

  if (!channelSecret || !channelToken) {
    return jsonResponse({ ok: false, error: 'LINE_CHANNEL_SECRET or LINE_CHANNEL_ACCESS_TOKEN not configured' }, 503);
  }

  const valid = await verifyLineSignature(rawBody, signature, channelSecret);
  if (!valid) {
    return jsonResponse({ ok: false, error: 'Invalid X-Line-Signature' }, 401);
  }

  let body;
  try {
    body = JSON.parse(rawBody || '{}');
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const events = Array.isArray(body.events) ? body.events : [];
  if (!events.length) {
    // LINE Webhook Verify ส่ง events: [] มาทดสอบ
    return jsonResponse({ ok: true, verified: true });
  }

  // โหลดกฎแชทบอทจาก Supabase (ถ้าตั้งค่าไว้) แล้ว fallback เป็นค่าเริ่มต้น
  let rules = DEFAULT_CHATBOT_RULES;
  const dbRules = await supabaseServerRequest(env, 'GET', 'line_chatbot_rules', { query: 'select=*&is_active=eq.true' });
  if (dbRules.ok && Array.isArray(dbRules.data) && dbRules.data.length) {
    rules = dbRules.data;
  }

  for (const ev of events) {
    const userId = ev.source?.userId || '';
    const replyToken = ev.replyToken || '';

    // 1. กรณีผู้ปกครอง/นักเรียนกดเพิ่มเพื่อน (follow)
    if (ev.type === 'follow' && userId) {
      let profile = { displayName: 'ผู้ใช้ LINE', pictureUrl: '' };
      const pRes = await callLineApi(`/profile/${encodeURIComponent(userId)}`, channelToken, 'GET');
      if (pRes.ok && pRes.data) profile = pRes.data;

      await supabaseServerRequest(env, 'POST', 'line_contacts', {
        query: 'on_conflict=line_user_id',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: {
          line_user_id: userId,
          display_name: profile.displayName || 'ผู้ใช้ LINE',
          picture_url: profile.pictureUrl || '',
          is_following: true,
          last_active_at: new Date().toISOString(),
        },
      });

      if (replyToken) {
        await callLineApi('/message/reply', channelToken, 'POST', {
          replyToken,
          messages: [
            {
              type: 'text',
              text: `สวัสดีครับคุณ ${profile.displayName || ''} ยินดีต้อนรับสู่ "เรียนชิว ติวเพลิน" 🎓\n\nหากเป็นผู้ปกครอง สามารถพิมพ์:\n👉 "ผูกบัญชี <ชื่อเล่นน้อง>" เพื่อรับรายงานพัฒนาการจากติวเตอร์โดยตรง\n👉 "รีวิว <ข้อความ>" เพื่อส่งความเห็นถึงแอดมิน (ติวเตอร์ไม่เห็น)\n\nหรือกดเลือกเมนูด้านล่างได้เลยครับ`,
              quickReply: DEFAULT_QUICK_REPLY,
            },
          ],
        });
      }
      continue;
    }

    // 2. กรณีผู้ปกครองกดปุ่มดาวให้คะแนนติวเตอร์ (Postback -> บันทึก Feedback ลับถึงแอดมิน)
    if (ev.type === 'postback' && ev.postback?.data) {
      const params = new URLSearchParams(ev.postback.data);
      if (params.get('action') === 'parent_feedback') {
        const tutorId = params.get('tutorId') || 'T1';
        const tutorName = params.get('tutorName') || 'ติวเตอร์';
        const studentName = params.get('student') || '';
        const rating = Math.max(1, Math.min(5, Number(params.get('rating') || 5)));

        let parentName = `LINE ผู้ปกครอง (${userId.slice(-6)})`;
        if (userId) {
          const pRes = await callLineApi(`/profile/${encodeURIComponent(userId)}`, channelToken, 'GET');
          if (pRes.ok && pRes.data?.displayName) parentName = pRes.data.displayName;
        }

        await supabaseServerRequest(env, 'POST', 'parent_feedbacks', {
          prefer: 'return=minimal',
          body: {
            tutor_id: tutorId,
            parent_name: studentName ? `${parentName} (ผู้ปกครองน้อง${studentName.replace(/^น้อง/, '')})` : parentName,
            rating,
            comment: `ผู้ปกครองกดให้คะแนน ${tutorName} ${rating} ดาวผ่าน LINE OA (ส่งลับถึงแอดมิน)`,
          },
        });

        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [
              {
                type: 'text',
                text: `ขอบพระคุณครับ! ระบบบันทึกคะแนนความพึงพอใจ ${'★'.repeat(rating)} (${rating}/5) สำหรับ ${tutorName} ส่งตรงถึงแอดมินและผู้บริหารแล้วครับ (ติวเตอร์จะไม่เห็นคะแนนนี้)\n\nหากมีข้อเสนอแนะเพิ่มเติม สามารถพิมพ์ขึ้นต้นว่า "รีวิว ..." ส่งต่อได้เลยครับ`,
                quickReply: DEFAULT_QUICK_REPLY,
              },
            ],
          });
        }
      }
      continue;
    }

    // 3. กรณีข้อความแชตปกติ (Message Event)
    if (ev.type === 'message' && ev.message?.type === 'text') {
      const text = String(ev.message.text || '').trim();
      let displayName = 'ผู้ใช้ LINE';
      if (userId) {
        const pRes = await callLineApi(`/profile/${encodeURIComponent(userId)}`, channelToken, 'GET');
        if (pRes.ok && pRes.data?.displayName) displayName = pRes.data.displayName;

        await supabaseServerRequest(env, 'POST', 'line_contacts', {
          query: 'on_conflict=line_user_id',
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: {
            line_user_id: userId,
            display_name: displayName,
            is_following: true,
            last_active_at: new Date().toISOString(),
          },
        });

        await supabaseServerRequest(env, 'POST', 'line_messages', {
          prefer: 'return=minimal',
          body: { line_user_id: userId, direction: 'incoming', message_type: 'text', content: text },
        });
      }

      let replyText = '';

      // 3a. คำสั่งผูกบัญชีผู้ปกครอง: "ผูกบัญชี ต้นกล้า"
      const linkMatch = text.match(/^ผูกบัญชี\s+(.+)/i);
      if (linkMatch && userId) {
        const stuNick = linkMatch[1].trim();
        await supabaseServerRequest(env, 'POST', 'line_contacts', {
          query: 'on_conflict=line_user_id',
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: {
            line_user_id: userId,
            display_name: displayName,
            contact_type: 'parent',
            linked_student_name: stuNick,
            group_tag: 'onsite',
            last_active_at: new Date().toISOString(),
          },
        });
        replyText = `ผูกบัญชี LINE ของคุณ ${displayName} เข้ากับนักเรียน "${stuNick}" เรียบร้อยแล้วครับ! หลังจากนี้เมื่อติวเตอร์ประเมินพัฒนาการการเรียน ระบบจะส่งการ์ดรายงานเข้าแชตนี้โดยตรงครับ`;
      }
      // 3b. คำสั่งส่ง Feedback ลับถึงแอดมิน: "รีวิว ..."
      else if (/^(รีวิว|feedback)\s+.+/i.test(text)) {
        const fbBody = text.replace(/^(รีวิว|feedback)\s+/i, '').trim();
        await supabaseServerRequest(env, 'POST', 'parent_feedbacks', {
          prefer: 'return=minimal',
          body: {
            tutor_id: 'T1',
            parent_name: `${displayName} (LINE OA)`,
            rating: 5,
            comment: fbBody,
          },
        });
        replyText = `ได้รับข้อความเสนอแนะของคุณ ${displayName} เรียบร้อยแล้วครับ! ข้อความนี้ส่งตรงถึงแอดมินและผู้บริหารโดยเฉพาะ (ติวเตอร์จะไม่เห็นข้อความนี้ครับ) ขอบพระคุณมากครับ 🙏`;
      }
      // 3c. แชทบอทตอบอัตโนมัติตาม Keyword
      else {
        const matched = matchChatbotReply(text, rules, siteBaseUrl);
        replyText = matched?.replyText || 'ขอบคุณที่ติดต่อเรียนชิว ติวเพลิน ครับ แอดมินจะรีบตอบกลับโดยเร็วที่สุดครับ';
      }

      if (replyToken && replyText) {
        await callLineApi('/message/reply', channelToken, 'POST', {
          replyToken,
          messages: [{ type: 'text', text: replyText, quickReply: DEFAULT_QUICK_REPLY }],
        });
        if (userId) {
          await supabaseServerRequest(env, 'POST', 'line_messages', {
            prefer: 'return=minimal',
            body: { line_user_id: userId, direction: 'outgoing', message_type: 'text', content: replyText },
          });
        }
      }
    }
  }

  return jsonResponse({ ok: true, processed: events.length });
}
