/**
 * Cloudflare Pages Function: POST /api/line/send-review
 * ติวเตอร์ส่งรายงานพัฒนาการนักเรียน (LINE Flex Message + ปุ่มดาวให้ผู้ปกครองรีวิวลับกลับถึงแอดมิน)
 * ไปยัง LINE OA ของผู้ปกครองโดยตรง
 */
import { buildTutorReviewFlex, callLineApi, jsonResponse, supabaseServerRequest } from '../../../lib/line-shared.js';

export async function onRequestPost(context) {
  const env = context.env || {};
  const channelToken = (env.LINE_CHANNEL_ACCESS_TOKEN || '').trim();

  let payload;
  try {
    payload = await context.request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
  }

  const flexMessage = buildTutorReviewFlex(payload);
  let targetUserId = (payload.lineUserId || '').trim();

  // หากไม่ได้ระบุ lineUserId มาตรงๆ ให้ค้นหาจากตาราง line_contacts (เน้นผู้ปกครองที่จับคู่กับน้องคนนี้ไว้แล้ว)
  if (!targetUserId && (payload.stuId || payload.studentName)) {
    if (payload.stuId) {
      const byId = await supabaseServerRequest(env, 'GET', 'line_contacts', {
        query: `select=line_user_id&contact_type=eq.parent&linked_student_id=eq.${encodeURIComponent(payload.stuId)}&limit=1`,
      });
      if (byId.ok && Array.isArray(byId.data) && byId.data[0]?.line_user_id) {
        targetUserId = byId.data[0].line_user_id;
      }
    }
    if (!targetUserId && payload.studentName) {
      const cleanNick = String(payload.studentName).replace(/^น้อง/, '').trim();
      const lookupParent = await supabaseServerRequest(env, 'GET', 'line_contacts', {
        query: `select=line_user_id&contact_type=eq.parent&linked_student_name=ilike.*${encodeURIComponent(cleanNick)}*&limit=1`,
      });
      if (lookupParent.ok && Array.isArray(lookupParent.data) && lookupParent.data[0]?.line_user_id) {
        targetUserId = lookupParent.data[0].line_user_id;
      } else {
        const lookupAny = await supabaseServerRequest(env, 'GET', 'line_contacts', {
          query: `select=line_user_id&linked_student_name=ilike.*${encodeURIComponent(cleanNick)}*&limit=1`,
        });
        if (lookupAny.ok && Array.isArray(lookupAny.data) && lookupAny.data[0]?.line_user_id) {
          targetUserId = lookupAny.data[0].line_user_id;
        }
      }
    }
  }

  // บันทึกลงตาราง tutor_reviews ใน Supabase เสมอ (ถ้าตั้งค่าไว้)
  await supabaseServerRequest(env, 'POST', 'tutor_reviews', {
    prefer: 'return=minimal',
    body: {
      tutor_name: payload.tutorName || 'ครูผู้สอน',
      student_name: payload.studentName || 'นักเรียน',
      rating: Number(payload.rating || 5),
      understanding: payload.understanding || 'เข้าใจดีมาก',
      behavior_flag: Boolean(payload.behaviorFlag),
      comment: payload.comment || '',
      sent_to_line_oa: Boolean(channelToken && targetUserId),
    },
  });

  if (!channelToken) {
    return jsonResponse({
      ok: true,
      delivered: false,
      mode: 'demo',
      reason: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN บน Cloudflare (แสดงเป็นพรีวิวแทน)',
      flexMessage,
    });
  }

  if (!targetUserId) {
    return jsonResponse({
      ok: true,
      delivered: false,
      mode: 'unlinked',
      reason: 'ผู้ปกครองของนักเรียนคนนี้ยังไม่ได้ผูก LINE User ID (ให้ผู้ปกครองพิมพ์ "ผูกบัญชี <ชื่อเล่นน้อง>" ใน LINE OA หรือกรอก LINE ID ในหน้าแอดมิน)',
      flexMessage,
    });
  }

  const pushRes = await callLineApi('/message/push', channelToken, 'POST', {
    to: targetUserId,
    messages: [flexMessage],
  });

  if (pushRes.ok) {
    // เปิดสิทธิ์ให้ผู้ปกครองกดรีวิวและพิมพ์ข้อเสนอแนะกลับได้อัตโนมัติทันทีหลังได้รับรายงาน!
    await supabaseServerRequest(env, 'PATCH', 'line_contacts', {
      query: `line_user_id=eq.${encodeURIComponent(targetUserId)}`,
      prefer: 'return=minimal',
      body: {
        pending_review_meta: {
          tutorId: payload.tutorId || 'T1',
          tutorName: payload.tutorName || 'ครูผู้สอน',
          studentName: payload.studentName || 'นักเรียน',
          awaitingComment: false,
          sentAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
      },
    });
    await supabaseServerRequest(env, 'POST', 'line_messages', {
      prefer: 'return=minimal',
      body: {
        line_user_id: targetUserId,
        direction: 'outgoing',
        message_type: 'flex_tutor_review',
        content: flexMessage.altText,
        meta: payload,
      },
    });
  }

  return jsonResponse(
    {
      ok: pushRes.ok,
      delivered: pushRes.ok,
      mode: pushRes.ok ? 'live' : 'error',
      lineStatus: pushRes.status,
      lineError: pushRes.ok ? null : pushRes.data,
      flexMessage,
    },
    pushRes.ok ? 200 : 502
  );
}
