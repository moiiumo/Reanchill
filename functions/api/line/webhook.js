/**
 * Cloudflare Worker / Pages Function: POST /api/line/webhook
 * Webhook หลักสำหรับรับเหตุการณ์จาก LINE Official Account:
 * 1. ตรวจสอบลายเซ็น X-Line-Signature (HMAC-SHA256)
 * 2. เก็บข้อมูลผู้ติดต่อทุกคนที่แอดไลน์ / ทักแชต / กดปุ่ม (line_user_id + ชื่อ LINE + รูปโปรไฟล์) ลง Supabase อัตโนมัติ
 * 3. ระบบยืนยันตัวตน 3 ปุ่ม (ผู้ปกครอง / นักเรียน / สนใจทั่วไป) + บอทถามชื่อเล่นน้องแล้วผูกบัญชีให้อัตโนมัติโดยไม่ต้องรู้ LINE ID
 * 4. รับ Feedback ลับถึงแอดมินผ่านปุ่มดาว Postback หรือคำสั่ง "รีวิว ..." (ติวเตอร์ไม่เห็น)
 * 5. รองรับ Deep Link "ผูกบัญชี <ชื่อเล่นน้อง>" และแชทบอทตอบคำถามอัตโนมัติพร้อม Quick Reply
 */
import {
  DEFAULT_CHATBOT_RULES,
  DEFAULT_QUICK_REPLY,
  buildIdentityRegisterFlex,
  callLineApi,
  jsonResponse,
  matchChatbotReply,
  supabaseServerRequest,
  verifyLineSignature,
} from '../../../lib/line-shared.js';

async function safeUpsertContact(env, body) {
  let res = await supabaseServerRequest(env, 'POST', 'line_contacts', {
    query: 'on_conflict=line_user_id',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body,
  });
  // Fallback กรณีตารางเก่ายังไม่ได้เพิ่มคอลัมน์ pending_action / last_message / unknown
  if (!res.ok && res.status === 400) {
    const fallback = { ...body };
    delete fallback.pending_action;
    delete fallback.last_message;
    delete fallback.admin_note;
    if (fallback.contact_type === 'unknown') fallback.contact_type = 'guest';
    res = await supabaseServerRequest(env, 'POST', 'line_contacts', {
      query: 'on_conflict=line_user_id',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: fallback,
    });
  }
  return res;
}

async function getExistingContact(env, userId) {
  if (!userId) return null;
  const res = await supabaseServerRequest(env, 'GET', 'line_contacts', {
    query: `select=*&line_user_id=eq.${encodeURIComponent(userId)}&limit=1`,
  });
  if (res.ok && Array.isArray(res.data) && res.data[0]) return res.data[0];
  return null;
}

async function fetchLineProfile(userId, channelToken) {
  const fallback = { displayName: 'ผู้ใช้ LINE', pictureUrl: '' };
  if (!userId || !channelToken) return fallback;
  const pRes = await callLineApi(`/profile/${encodeURIComponent(userId)}`, channelToken, 'GET');
  if (pRes.ok && pRes.data) {
    return {
      displayName: pRes.data.displayName || 'ผู้ใช้ LINE',
      pictureUrl: pRes.data.pictureUrl || '',
    };
  }
  return fallback;
}

function isReservedCommandOrQuestion(text) {
  const q = String(text || '').trim().toLowerCase();
  if (!q) return true;
  if (/^(ผูกบัญชี|รีวิว|feedback|ยืนยันตัวตน|ลงทะเบียน)/i.test(q)) return true;
  const menuWords = ['สอบถามคอร์ส', 'สั่งซื้อหนังสือ', 'ติดต่อแอดมิน', 'วิธีผูกบัญชี', 'ต้องการส่งรีวิว', 'ราคา', 'ค่าเรียน', 'แผนที่', 'เบอร์โทร'];
  return menuWords.some((w) => q.includes(w));
}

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

    // 1. กรณีเพิ่มเพื่อนใหม่ (follow) -> เก็บโปรไฟล์ + ส่งการ์ดยืนยันตัวตน 3 ปุ่มทันที
    if (ev.type === 'follow' && userId) {
      const profile = await fetchLineProfile(userId, channelToken);
      await safeUpsertContact(env, {
        line_user_id: userId,
        display_name: profile.displayName,
        picture_url: profile.pictureUrl,
        contact_type: 'unknown',
        is_following: true,
        last_message: '[เพิ่มเพื่อนใหม่]',
        last_active_at: new Date().toISOString(),
      });

      if (replyToken) {
        await callLineApi('/message/reply', channelToken, 'POST', {
          replyToken,
          messages: [
            {
              type: 'text',
              text: `สวัสดีครับคุณ ${profile.displayName} ยินดีต้อนรับสู่ "เรียนชิว ติวเพลิน" 🎓\nรบกวนกดเลือกสถานะด้านล่าง 1 ครั้ง เพื่อให้ระบบส่งข้อมูลและรายงานการเรียนให้ถูกต้องครับ`,
            },
            buildIdentityRegisterFlex(),
          ],
        });
      }
      continue;
    }

    // 2. กรณีผู้ปกครอง/นักเรียนกดปุ่ม Postback (ยืนยันตัวตน 3 ปุ่ม หรือ ให้คะแนนดาวติวเตอร์)
    if (ev.type === 'postback' && ev.postback?.data) {
      const params = new URLSearchParams(ev.postback.data);
      const action = params.get('action');

      // 2a. กดปุ่มยืนยันตัวตน (ฉันเป็นผู้ปกครอง / ฉันเป็นนักเรียน / สนใจสอบถามคอร์ส)
      if (action === 'set_role' && userId) {
        const role = params.get('role') || 'guest';
        const profile = await fetchLineProfile(userId, channelToken);

        if (role === 'parent') {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'parent',
            group_tag: 'onsite',
            pending_action: 'awaiting_student_name',
            is_following: true,
            last_message: '[กดยืนยันตัวตน: ผู้ปกครอง]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [
                {
                  type: 'text',
                  text: `ขอบคุณครับคุณ ${profile.displayName} 🙏 ระบบบันทึกสถานะเป็น "ผู้ปกครอง" เรียบร้อยแล้วครับ!\n\n👉 ขั้นตอนสุดท้าย: กรุณาพิมพ์ "ชื่อเล่นน้อง" ส่งมาในแชตนี้ได้เลยครับ\n(เช่น ต้นกล้า หรือถ้ามีพี่น้องพิมพ์ ต้นกล้า, น้ำหวาน)\n\nระบบจะผูกบัญชีรับรายงานพัฒนาการจากติวเตอร์ให้อัตโนมัติเลยครับ`,
                },
              ],
            });
          }
        } else if (role === 'student') {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'student',
            group_tag: 'online',
            pending_action: 'awaiting_student_self_name',
            is_following: true,
            last_message: '[กดยืนยันตัวตน: นักเรียน]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [
                {
                  type: 'text',
                  text: `ยินดีต้อนรับครับน้อง ${profile.displayName} 🎓 บันทึกสถานะเป็น "นักเรียน" เรียบร้อยแล้ว!\n\n👉 รบกวนพิมพ์ "ชื่อเล่น และระดับชั้น" ส่งมาได้เลยครับ (เช่น ต้นกล้า ป.6 หรือ ภูมิ ม.4) เพื่อรับแจ้งเตือนตารางเรียนและคลิปชดเชยครับ`,
                },
              ],
            });
          }
        } else {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'guest',
            group_tag: 'general',
            pending_action: null,
            is_following: true,
            last_message: '[กดยืนยันตัวตน: สนใจสอบถามคอร์ส]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [
                {
                  type: 'text',
                  text: `ยินดีให้บริการครับคุณ ${profile.displayName}! 😊 สามารถกดเลือกเมนูด้านล่างเพื่อดูคอร์สเรียน ราคา หนังสือสรุป หรือพิมพ์คำถามทิ้งไว้ให้แอดมินตอบได้เลยครับ (โทร 061-620-0690)`,
                  quickReply: DEFAULT_QUICK_REPLY,
                },
              ],
            });
          }
        }
        continue;
      }

      // 2b. กดปุ่มดาวให้คะแนนติวเตอร์ (Feedback ลับถึงแอดมิน — ติวเตอร์ไม่เห็น)
      if (action === 'parent_feedback') {
        const tutorId = params.get('tutorId') || 'T1';
        const tutorName = params.get('tutorName') || 'ติวเตอร์';
        const studentName = params.get('student') || '';
        const rating = Math.max(1, Math.min(5, Number(params.get('rating') || 5)));

        const profile = await fetchLineProfile(userId, channelToken);
        const parentName = profile.displayName || `LINE ผู้ปกครอง (${userId.slice(-6)})`;

        if (userId) {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'parent',
            is_following: true,
            last_message: `[ให้คะแนน ${tutorName} ${rating}★]`,
            last_active_at: new Date().toISOString(),
          });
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

    // 3. กรณีข้อความแชต (ทั้งข้อความตัวอักษร และสติ๊กเกอร์/รูปภาพ เพื่อให้แอดมินเห็นรูปโปรไฟล์ทุกคนที่ทักมา!)
    if (ev.type === 'message') {
      const msgType = ev.message?.type || 'other';
      const text = msgType === 'text' ? String(ev.message.text || '').trim() : '';
      const lastMsgPreview = msgType === 'text' ? text.slice(0, 120) : `[ส่ง${msgType === 'sticker' ? 'สติ๊กเกอร์' : msgType === 'image' ? 'รูปภาพ' : 'ไฟล์'}]`;

      const profile = await fetchLineProfile(userId, channelToken);
      const existing = await getExistingContact(env, userId);

      if (userId) {
        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: existing?.contact_type || 'unknown',
          is_following: true,
          last_message: lastMsgPreview,
          last_active_at: new Date().toISOString(),
        });

        await supabaseServerRequest(env, 'POST', 'line_messages', {
          prefer: 'return=minimal',
          body: { line_user_id: userId, direction: 'incoming', message_type: msgType, content: lastMsgPreview },
        });
      }

      if (msgType !== 'text' || !text) {
        continue;
      }

      // 3a. ขอการ์ดยืนยันตัวตนใหม่
      if (/^(ยืนยันตัวตน|ลงทะเบียน|ผูกบัญชี)$/i.test(text)) {
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [buildIdentityRegisterFlex()],
          });
        }
        continue;
      }

      let replyText = '';

      // 3b. คำสั่งผูกบัญชีตรง (รวมถึงปุ่ม Deep Link หลังสมัครหน้าเว็บ): "ผูกบัญชี ต้นกล้า"
      const linkMatch = text.match(/^ผูกบัญชี\s+(.+)/i);
      if (linkMatch && userId) {
        const stuNick = linkMatch[1].trim();
        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: existing?.contact_type === 'student' ? 'student' : 'parent',
          linked_student_name: stuNick,
          group_tag: existing?.group_tag && existing.group_tag !== 'general' ? existing.group_tag : 'onsite',
          pending_action: null,
          is_following: true,
          last_message: text.slice(0, 120),
          last_active_at: new Date().toISOString(),
        });
        replyText = `ผูกบัญชี LINE ของคุณ ${profile.displayName} เข้ากับนักเรียน "${stuNick}" เรียบร้อยแล้วครับ! 🎉\nหลังจากนี้เมื่อติวเตอร์ประเมินพัฒนาการการเรียน ระบบจะส่งการ์ดรายงานเข้าแชตนี้โดยตรงครับ`;
      }
      // 3c. ตอบชื่อเล่นน้องต่อจากที่กดปุ่ม "ฉันเป็นผู้ปกครอง" หรือ "ฉันเป็นนักเรียน" (ไม่ต้องพิมพ์คำว่า ผูกบัญชี!)
      else if (
        userId &&
        existing &&
        (existing.pending_action === 'awaiting_student_name' || existing.pending_action === 'awaiting_student_self_name') &&
        !isReservedCommandOrQuestion(text) &&
        text.length <= 80
      ) {
        const isParent = existing.pending_action === 'awaiting_student_name';
        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: isParent ? 'parent' : 'student',
          linked_student_name: text,
          group_tag: isParent ? 'onsite' : 'online',
          pending_action: null,
          is_following: true,
          last_message: text.slice(0, 120),
          last_active_at: new Date().toISOString(),
        });
        replyText = isParent
          ? `เรียบร้อยแล้วครับคุณ ${profile.displayName}! 🎉\nระบบผูกบัญชี LINE นี้เป็น "ผู้ปกครองของ ${text}" แล้วครับ ต่อไปเมื่อติวเตอร์ส่งผลประเมินพัฒนาการ ระบบจะส่งการ์ดรายงานเข้าแชตนี้โดยอัตโนมัติครับ`
          : `เรียบร้อยแล้วครับน้อง ${text}! 🎓\nระบบบันทึกข้อมูลนักเรียนเข้าสู่ระบบแจ้งเตือนตารางเรียนและคลิปชดเชยเรียบร้อยแล้วครับ`;
      }
      // 3d. คำสั่งส่ง Feedback ลับถึงแอดมิน: "รีวิว ..."
      else if (/^(รีวิว|feedback)\s+.+/i.test(text)) {
        const fbBody = text.replace(/^(รีวิว|feedback)\s+/i, '').trim();
        await supabaseServerRequest(env, 'POST', 'parent_feedbacks', {
          prefer: 'return=minimal',
          body: {
            tutor_id: 'T1',
            parent_name: existing?.linked_student_name
              ? `${profile.displayName} (ผู้ปกครอง ${existing.linked_student_name})`
              : `${profile.displayName} (LINE OA)`,
            rating: 5,
            comment: fbBody,
          },
        });
        replyText = `ได้รับข้อความเสนอแนะของคุณ ${profile.displayName} เรียบร้อยแล้วครับ! ข้อความนี้ส่งตรงถึงแอดมินและผู้บริหารโดยเฉพาะ (ติวเตอร์จะไม่เห็นข้อความนี้ครับ) ขอบพระคุณมากครับ 🙏`;
      }
      // 3e. แชทบอทตอบอัตโนมัติตาม Keyword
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
