/**
 * Cloudflare Worker / Pages Function: POST /api/line/webhook
 * Webhook มาตรฐานสำหรับ LINE Official Account เรียนชิว ติวเพลิน:
 * 1. ตรวจสอบลายเซ็น X-Line-Signature (HMAC-SHA256)
 * 2. Human Takeover (Admin รับแชต -> หยุดบอททันที 24 ชม. ไม่ตอบแทรก!) + ปิด Fallback Spam 100%
 * 3. Anti-Spam Cooldown: บอทไม่ตอบคีย์เวิร์ดซ้ำภายใน 15 นาทีต่อคน และหยุดบอทอัตโนมัติเมื่อลูกค้าส่งรูปสลิปหรือขอคุยกับแอดมิน
 * 4. ยืนยันตัวตนมาตรฐานด้วยเบอร์โทรศัพท์ 10 หลัก (เทียบตาราง profiles แยกผู้ปกครอง vs นักเรียนอัตโนมัติ)
 * 5. ระบบรีวิวติวเตอร์อัตโนมัติหลังติวเตอร์ส่งรายงาน: กดดาว 1–5★ บันทึกเข้ากล่องลับทันที + พิมพ์ข้อเสนอแนะต่อได้เลยภายใน 15 นาที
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

const BOT_COOLDOWN_MS = 15 * 60 * 1000;       // เว้นระยะตอบคีย์เวิร์ดอย่างน้อย 15 นาที/คน
const HUMAN_HANDOVER_MS = 24 * 60 * 60 * 1000; // แอดมินรับแชต -> บอทหยุดเงียบ 24 ชม.

async function safeUpsertContact(env, body) {
  let res = await supabaseServerRequest(env, 'POST', 'line_contacts', {
    query: 'on_conflict=line_user_id',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body,
  });
  if (!res.ok && res.status === 400) {
    const fallback = { ...body };
    delete fallback.pending_action;
    delete fallback.last_message;
    delete fallback.admin_note;
    delete fallback.verified_phone;
    delete fallback.bot_paused_until;
    delete fallback.last_auto_reply_at;
    delete fallback.pending_review_meta;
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

function extractThaiPhoneDigits(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.length === 10 && digits.startsWith('0')) return digits;
  if (digits.length === 11 && digits.startsWith('66')) return '0' + digits.slice(2);
  return '';
}

async function findStudentByPhone(env, phoneDigits) {
  if (!phoneDigits) return null;
  const tail8 = phoneDigits.slice(-8);
  const res = await supabaseServerRequest(env, 'GET', 'profiles', {
    query: `select=id,username,full_name,nickname,grade,phone,parent_contact&role=eq.student&or=(phone.ilike.*${encodeURIComponent(tail8)}*,parent_contact.ilike.*${encodeURIComponent(tail8)}*)&limit=1`,
  });
  if (res.ok && Array.isArray(res.data) && res.data[0]) return res.data[0];
  return null;
}

function isBotPausedForContact(contact) {
  if (!contact || !contact.bot_paused_until) return false;
  const until = Date.parse(contact.bot_paused_until);
  return Number.isFinite(until) && until > Date.now();
}

function isWithinReplyCooldown(contact) {
  if (!contact || !contact.last_auto_reply_at) return false;
  const last = Date.parse(contact.last_auto_reply_at);
  return Number.isFinite(last) && (Date.now() - last) < BOT_COOLDOWN_MS;
}

function isHumanHandoverRequest(text) {
  const q = String(text || '').trim().toLowerCase();
  return ['ติดต่อแอดมิน', 'คุยกับแอดมิน', 'คุยกับคน', 'ขอคุยกับเจ้าหน้าที่', 'แอดมินครับ', 'แอดมินค่ะ', 'โอนแล้ว', 'ส่งสลิป'].some((w) => q.includes(w));
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  return jsonResponse({
    ok: true,
    service: 'reanchill-line-webhook',
    webhookUrl: `${url.origin}/api/line/webhook`,
    configured: Boolean((context.env?.LINE_CHANNEL_SECRET || '').trim() && (context.env?.LINE_CHANNEL_ACCESS_TOKEN || '').trim()),
    features: ['human_takeover_24h', 'anti_spam_15m_cooldown', 'no_fallback_spam', 'phone_10digit_verification', 'auto_parent_review_followup'],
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
    return jsonResponse({ ok: true, verified: true });
  }

  let rules = DEFAULT_CHATBOT_RULES;
  const dbRules = await supabaseServerRequest(env, 'GET', 'line_chatbot_rules', { query: 'select=*&is_active=eq.true' });
  if (dbRules.ok && Array.isArray(dbRules.data) && dbRules.data.length) {
    rules = dbRules.data;
  }

  for (const ev of events) {
    const userId = ev.source?.userId || '';
    const replyToken = ev.replyToken || '';

    // 1. เพื่อนใหม่แอดไลน์ (follow เท่านั้น — ไม่ยิงรบกวนเพื่อนเก่า!) -> ส่งการ์ดยืนยันตัวตนมาตรฐาน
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
              text: `สวัสดีครับคุณ ${profile.displayName} ยินดีต้อนรับสู่ "เรียนชิว ติวเพลิน" 🎓\nกรุณากดเลือกสถานะด้านล่างเพื่อยืนยันตัวตนด้วยเบอร์โทรศัพท์ (ใช้เวลา 10 วินาทีครับ)`,
            },
            buildIdentityRegisterFlex(),
          ],
        });
      }
      continue;
    }

    // 2. กดปุ่ม Postback (ยืนยันตัวตนมาตรฐาน / รีวิวติวเตอร์อัตโนมัติหลังรับรายงาน)
    if (ev.type === 'postback' && ev.postback?.data) {
      const params = new URLSearchParams(ev.postback.data);
      const action = params.get('action');

      if (action === 'open_verify' && replyToken) {
        await callLineApi('/message/reply', channelToken, 'POST', {
          replyToken,
          messages: [buildIdentityRegisterFlex()],
        });
        continue;
      }

      // 2a. เลือกสถานะ (ผู้ปกครอง / นักเรียน / สนใจทั่วไป) -> ขั้นต่อไปขอยืนยันด้วยเบอร์โทร 10 หลัก
      if (action === 'set_role' && userId) {
        const role = params.get('role') || 'guest';
        const profile = await fetchLineProfile(userId, channelToken);

        if (role === 'parent') {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'parent',
            pending_action: 'awaiting_phone_parent',
            is_following: true,
            last_message: '[เลือกสถานะ: ผู้ปกครอง]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [{
                type: 'text',
                text: `บันทึกสถานะ "ผู้ปกครอง" เรียบร้อยครับคุณ ${profile.displayName} 🙏\n\n📱 ขั้นตอนยืนยันตัวตน: กรุณาพิมพ์ "เบอร์โทรศัพท์ 10 หลัก" ที่ลงทะเบียนไว้ (เช่น 0811112222) หรือพิมพ์ "เบอร์โทร + ชื่อเล่นน้อง"\nระบบจะจับคู่บัญชีนักเรียนเพื่อส่งรายงานพัฒนาการให้อัตโนมัติครับ`,
              }],
            });
          }
        } else if (role === 'student') {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'student',
            group_tag: 'online',
            pending_action: 'awaiting_phone_student',
            is_following: true,
            last_message: '[เลือกสถานะ: นักเรียน]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [{
                type: 'text',
                text: `ยินดีต้อนรับครับน้อง ${profile.displayName} 🎓\n\n📱 ขั้นตอนยืนยันตัวตน: กรุณาพิมพ์ "เบอร์โทรศัพท์ 10 หลัก" ที่ใช้สมัครเรียน (เช่น 0811112222) หรือพิมพ์ "ชื่อเล่น + เบอร์โทร" เพื่อผูกบัญชีนักเรียนอัตโนมัติครับ`,
              }],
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
            last_message: '[เลือกสถานะ: สนใจสอบถามคอร์ส]',
            last_active_at: new Date().toISOString(),
          });
          if (replyToken) {
            await callLineApi('/message/reply', channelToken, 'POST', {
              replyToken,
              messages: [{
                type: 'text',
                text: `ยินดีให้บริการครับคุณ ${profile.displayName}! 😊 สามารถพิมพ์คำถามทิ้งไว้ได้เลย แอดมินจะเข้ามาดูแลให้ครับ (โทร 061-620-0690)`,
                quickReply: DEFAULT_QUICK_REPLY,
              }],
            });
          }
        }
        continue;
      }

      // 2b. ผู้ปกครองกดปุ่มดาว 1–5★ จากการ์ดรายงานติวเตอร์ -> บันทึกลงกล่องลับอัตโนมัติ + เปิดรับคอมเมนต์ต่อ 15 นาที!
      if (action === 'parent_feedback') {
        const tutorId = params.get('tutorId') || 'T1';
        const tutorName = params.get('tutorName') || 'ติวเตอร์';
        const studentName = params.get('student') || '';
        const rating = Math.max(1, Math.min(5, Number(params.get('rating') || 5)));

        const profile = await fetchLineProfile(userId, channelToken);
        const parentName = profile.displayName || `LINE ผู้ปกครอง (${userId.slice(-6)})`;
        const reviewMeta = {
          tutorId,
          tutorName,
          studentName,
          rating,
          awaitingComment: true,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        };

        if (userId) {
          await safeUpsertContact(env, {
            line_user_id: userId,
            display_name: profile.displayName,
            picture_url: profile.pictureUrl,
            contact_type: 'parent',
            pending_review_meta: reviewMeta,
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
            comment: `ผู้ปกครองกดให้คะแนน ${tutorName} ${rating} ดาวหลังรับรายงานการเรียน (ส่งลับถึงแอดมิน/ผู้บริหาร)`,
          },
        });

        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{
              type: 'text',
              text: `ขอบพระคุณครับ! ระบบบันทึกคะแนน ${'★'.repeat(rating)} (${rating}/5) สำหรับ ${tutorName} ส่งตรงถึงแอดมินและผู้บริหารอัตโนมัติแล้วครับ (ข้อมูลเป็นความลับ ติวเตอร์ไม่เห็น)\n\n💬 หากต้องการฝากข้อเสนอแนะเพิ่มเติม พิมพ์ตอบกลับในแชตนี้ได้เลยครับ (ไม่ต้องพิมพ์คำสั่งใดๆ)`,
            }],
          });
        }
      }
      continue;
    }

    // 3. กรณีข้อความแชต (ข้อความ / รูปสลิป / สติ๊กเกอร์)
    if (ev.type === 'message') {
      const msgType = ev.message?.type || 'other';
      const text = msgType === 'text' ? String(ev.message.text || '').trim() : '';
      const lastMsgPreview = msgType === 'text' ? text.slice(0, 120) : `[ส่ง${msgType === 'sticker' ? 'สติ๊กเกอร์' : msgType === 'image' ? 'รูปภาพ' : 'ไฟล์'}]`;

      const profile = await fetchLineProfile(userId, channelToken);
      const existing = await getExistingContact(env, userId);

      // ถ้านักเรียน/ผู้ปกครองส่งรูปภาพ (เช่น สลิปโอนเงิน) -> หยุดบอท 24 ชม. อัตโนมัติเพื่อให้แอดมินคุยต่อโดยไม่โดนบอทแทรก!
      const autoPauseOnImage = msgType === 'image'
        ? { bot_paused_until: new Date(Date.now() + HUMAN_HANDOVER_MS).toISOString() }
        : {};

      if (userId) {
        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: existing?.contact_type || 'unknown',
          is_following: true,
          last_message: lastMsgPreview,
          last_active_at: new Date().toISOString(),
          ...autoPauseOnImage,
        });

        await supabaseServerRequest(env, 'POST', 'line_messages', {
          prefer: 'return=minimal',
          body: { line_user_id: userId, direction: 'incoming', message_type: msgType, content: lastMsgPreview },
        });
      }

      if (msgType !== 'text' || !text) {
        continue;
      }

      // 3a. คำสั่งชัดเจนขอยืนยันตัวตน (ทำงานเสมอแม้กำลังพักบอท)
      if (/^(ยืนยันตัวตน|ลงทะเบียน|ผูกบัญชี)$/i.test(text)) {
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [buildIdentityRegisterFlex()],
          });
        }
        continue;
      }

      // 3b. รับข้อความข้อเสนอแนะต่อเนื่องหลังผู้ปกครองกดดาวรีวิวติวเตอร์ (ภายใน 15 นาที — ไม่ต้องพิมพ์คำว่า รีวิว!)
      if (
        userId &&
        existing?.pending_review_meta?.awaitingComment &&
        Date.parse(existing.pending_review_meta.expiresAt || '') > Date.now()
      ) {
        const meta = existing.pending_review_meta;
        await supabaseServerRequest(env, 'POST', 'parent_feedbacks', {
          prefer: 'return=minimal',
          body: {
            tutor_id: meta.tutorId || 'T1',
            parent_name: meta.studentName
              ? `${profile.displayName} (ผู้ปกครองน้อง${String(meta.studentName).replace(/^น้อง/, '')})`
              : profile.displayName,
            rating: Number(meta.rating || 5),
            comment: text,
          },
        });
        await safeUpsertContact(env, {
          line_user_id: userId,
          pending_review_meta: null,
          last_active_at: new Date().toISOString(),
        });
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{
              type: 'text',
              text: `ขอบพระคุณสำหรับข้อเสนอแนะเพิ่มเติมครับ 🙏 ระบบส่งต่อให้แอดมินและผู้บริหารเรียบร้อยแล้วครับ (ติวเตอร์ไม่สามารถเห็นข้อความนี้ได้)`,
            }],
          });
        }
        continue;
      }

      // 3c. ขั้นตอนยืนยันตัวตนมาตรฐานด้วยเบอร์โทรศัพท์ 10 หลัก (หลังกดเลือก ผู้ปกครอง / นักเรียน)
      if (
        userId &&
        existing &&
        (existing.pending_action === 'awaiting_phone_parent' || existing.pending_action === 'awaiting_phone_student')
      ) {
        const isParent = existing.pending_action === 'awaiting_phone_parent';
        const phoneDigits = extractThaiPhoneDigits(text);
        const matchedProfile = phoneDigits ? await findStudentByPhone(env, phoneDigits) : null;
        const cleanNameFallback = text.replace(/[0-9-\s]+/g, ' ').trim();
        const linkedName = matchedProfile
          ? (matchedProfile.nickname || matchedProfile.full_name)
          : (cleanNameFallback || existing.linked_student_name || '');

        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: isParent ? 'parent' : 'student',
          verified_phone: phoneDigits || null,
          linked_student_id: matchedProfile ? String(matchedProfile.id) : null,
          linked_student_name: linkedName || null,
          group_tag: isParent ? 'onsite' : 'online',
          pending_action: null,
          is_following: true,
          last_message: text.slice(0, 120),
          last_active_at: new Date().toISOString(),
        });

        const confirmText = matchedProfile
          ? `✅ ยืนยันตัวตนสำเร็จครับ! ระบบจับคู่เบอร์ ${phoneDigits} กับนักเรียน "${linkedName}" เรียบร้อยแล้ว (${isParent ? 'ผู้ปกครอง' : 'นักเรียน'})`
          : (phoneDigits
            ? `✅ บันทึกสถานะ "${isParent ? 'ผู้ปกครอง' : 'นักเรียน'}" พร้อมเบอร์โทร ${phoneDigits} เรียบร้อยแล้วครับ! แอดมินจะเชื่อมข้อมูลนักเรียนให้ทันทีครับ`
            : `✅ บันทึกสถานะ "${isParent ? 'ผู้ปกครอง' : 'นักเรียน'}" (${linkedName || profile.displayName}) เรียบร้อยแล้วครับ!`);

        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{ type: 'text', text: confirmText }],
          });
        }
        continue;
      }

      // 3d. Deep Link รายคน: "ผูกบัญชี <ชื่อเล่นน้อง>"
      const linkMatch = text.match(/^ผูกบัญชี\s+(.+)/i);
      if (linkMatch && userId) {
        const stuNick = linkMatch[1].trim();
        await safeUpsertContact(env, {
          line_user_id: userId,
          display_name: profile.displayName,
          picture_url: profile.pictureUrl,
          contact_type: existing?.contact_type === 'student' ? 'student' : 'parent',
          linked_student_name: stuNick,
          pending_action: null,
          is_following: true,
          last_message: text.slice(0, 120),
          last_active_at: new Date().toISOString(),
        });
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{ type: 'text', text: `✅ ผูกบัญชี LINE ของคุณ ${profile.displayName} กับ "${stuNick}" เรียบร้อยแล้วครับ!` }],
          });
        }
        continue;
      }

      // 3e. คำสั่งรีวิวลับตรง: "รีวิว ..."
      if (/^(รีวิว|feedback)\s+.+/i.test(text)) {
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
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{ type: 'text', text: `ขอบพระคุณครับ! ส่งข้อความรีวิวถึงแอดมินและผู้บริหารโดยตรงแล้วครับ (ติวเตอร์จะไม่เห็นข้อความนี้) 🙏` }],
          });
        }
        continue;
      }

      // 4. HUMAN TAKEOVER GUARD: หากแอดมินกดรับแชตนี้ไว้ (bot_paused_until ยังไม่หมดอายุ) -> เงียบ 100% ห้ามบอทตอบแทรก!
      if (isBotPausedForContact(existing)) {
        continue;
      }

      // 5. ลูกค้าขอคุยกับแอดมิน / แจ้งโอน -> หยุดบอทอัตโนมัติ 24 ชม. และตอบยืนยันแค่ครั้งเดียว!
      if (isHumanHandoverRequest(text)) {
        if (userId) {
          await safeUpsertContact(env, {
            line_user_id: userId,
            bot_paused_until: new Date(Date.now() + HUMAN_HANDOVER_MS).toISOString(),
            last_auto_reply_at: new Date().toISOString(),
          });
        }
        if (replyToken) {
          await callLineApi('/message/reply', channelToken, 'POST', {
            replyToken,
            messages: [{ type: 'text', text: 'รับเรื่องแล้วครับ แอดมินจะเข้ามาตอบดูแลต่อให้โดยตรงครับ (หยุดระบบตอบอัตโนมัติชั่วคราวแล้ว)' }],
          });
        }
        continue;
      }

      // 6. ANTI-SPAM COOLDOWN: หากเพิ่งตอบอัตโนมัติให้คนนี้ไปแล้วภายใน 15 นาที -> เงียบ ไม่ตอบซ้ำ!
      if (isWithinReplyCooldown(existing)) {
        continue;
      }

      // 7. ตอบเฉพาะเมื่อตรงกฎคีย์เวิร์ดจริงเท่านั้น — ถ้าไม่ตรงให้เงียบ 100% (NO FALLBACK SPAM!)
      const matched = matchChatbotReply(text, rules, siteBaseUrl);
      if (matched && matched.replyText && replyToken) {
        await callLineApi('/message/reply', channelToken, 'POST', {
          replyToken,
          messages: [{ type: 'text', text: matched.replyText }],
        });
        if (userId) {
          await safeUpsertContact(env, {
            line_user_id: userId,
            last_auto_reply_at: new Date().toISOString(),
          });
          await supabaseServerRequest(env, 'POST', 'line_messages', {
            prefer: 'return=minimal',
            body: { line_user_id: userId, direction: 'outgoing', message_type: 'text', content: matched.replyText },
          });
        }
      }
    }
  }

  return jsonResponse({ ok: true, processed: events.length });
}
