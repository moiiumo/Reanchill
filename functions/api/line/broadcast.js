/**
 * Cloudflare Pages Function: POST /api/line/broadcast
 * ส่งประกาศแจ้งเตือนหลายคนพร้อมกันผ่าน LINE OA:
 * - audience = 'all' -> ใช้ LINE Broadcast API ส่งถึงผู้ติดตามทุกคนพร้อมกัน
 * - audience = 'onsite' | 'online' | 'ocsc' | 'engineering' | 'linked' -> ใช้ LINE Multicast API ส่งเฉพาะกลุ่มเป้าหมาย (แบ่งชุดละ 500 คน)
 */
import { buildBroadcastFlex, callLineApi, jsonResponse, supabaseServerRequest } from '../../../lib/line-shared.js';

export async function onRequestPost(context) {
  const env = context.env || {};
  const channelToken = (env.LINE_CHANNEL_ACCESS_TOKEN || '').trim();

  let payload;
  try {
    payload = await context.request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
  }

  const title = String(payload.title || '').trim();
  const message = String(payload.message || '').trim();
  const audience = String(payload.audience || 'all').trim();
  const sentBy = String(payload.sentBy || 'แอดมิน').trim();
  const allowNightSend = Boolean(payload.allowNightSend);
  if (!title || !message) {
    return jsonResponse({ ok: false, error: 'กรุณากรอกหัวข้อและข้อความประกาศ' }, 400);
  }

  // Quiet Hours Guard (21:00 – 08:00 น. เวลาไทย UTC+7) ป้องกันการส่งข้อความรบกวนผู้ปกครองตอนดึก!
  const thaiHour = (new Date().getUTCHours() + 7) % 24;
  if ((thaiHour >= 21 || thaiHour < 8) && !allowNightSend) {
    return jsonResponse({
      ok: false,
      delivered: false,
      blockedByQuietHours: true,
      error: `ระบบล็อกการส่งประกาศช่วงเวลากลางคืน (${String(thaiHour).padStart(2, '0')}:xx น. • Quiet Hours 21:00–08:00 น.) เพื่อไม่ให้รบกวนผู้ปกครอง กรุณาส่งในช่วงเวลา 08:00–21:00 น. ครับ`,
    }, 403);
  }

  const flexMsg = buildBroadcastFlex({
    title,
    message,
    badge: payload.badge || 'ประกาศสำคัญ',
    ctaLabel: payload.ctaLabel || '',
    ctaUrl: payload.ctaUrl || '',
  });

  if (!channelToken) {
    await supabaseServerRequest(env, 'POST', 'line_broadcasts', {
      prefer: 'return=minimal',
      body: { title, message, target_audience: audience, recipient_count: 0, delivery_mode: 'demo', status: 'preview', sent_by: sentBy },
    });
    return jsonResponse({
      ok: true,
      delivered: false,
      mode: 'demo',
      reason: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN บน Cloudflare (บันทึกประวัติโหมดทดสอบแล้ว)',
      flexMessage: flexMsg,
    });
  }

  // 1. ส่งถึงผู้ติดตามทุกคนใน LINE OA (Broadcast API)
  if (audience === 'all') {
    const res = await callLineApi('/message/broadcast', channelToken, 'POST', { messages: [flexMsg] });
    await supabaseServerRequest(env, 'POST', 'line_broadcasts', {
      prefer: 'return=minimal',
      body: {
        title,
        message,
        target_audience: 'all',
        recipient_count: -1,
        delivery_mode: 'broadcast',
        status: res.ok ? 'sent' : `error_${res.status}`,
        sent_by: sentBy,
      },
    });
    return jsonResponse(
      {
        ok: res.ok,
        delivered: res.ok,
        mode: 'broadcast',
        lineStatus: res.status,
        lineError: res.ok ? null : res.data,
        flexMessage: flexMsg,
      },
      res.ok ? 200 : 502
    );
  }

  // 2. ส่งเฉพาะกลุ่มเป้าหมาย (Multicast API สูงสุด 500 คน/ครั้ง)
  let userIds = Array.isArray(payload.userIds) ? payload.userIds.filter(Boolean) : [];
  if (!userIds.length) {
    const filter =
      audience === 'linked'
        ? 'select=line_user_id&is_following=eq.true&linked_student_name=not.is.null'
        : `select=line_user_id&is_following=eq.true&group_tag=eq.${encodeURIComponent(audience)}`;
    const contacts = await supabaseServerRequest(env, 'GET', 'line_contacts', { query: filter });
    if (contacts.ok && Array.isArray(contacts.data)) {
      userIds = contacts.data.map((c) => c.line_user_id).filter(Boolean);
    }
  }

  if (!userIds.length) {
    return jsonResponse({
      ok: false,
      delivered: false,
      mode: 'multicast',
      error: `ไม่พบรายชื่อผู้รับในกลุ่ม "${audience}" (ต้องมีผู้ปกครอง/นักเรียนแอด LINE OA และผูกกลุ่มก่อน)`,
    }, 400);
  }

  let allOk = true;
  let lastStatus = 200;
  let lastErr = null;
  for (let i = 0; i < userIds.length; i += 500) {
    const chunk = userIds.slice(i, i + 500);
    const res = await callLineApi('/message/multicast', channelToken, 'POST', { to: chunk, messages: [flexMsg] });
    lastStatus = res.status;
    if (!res.ok) {
      allOk = false;
      lastErr = res.data;
    }
  }

  await supabaseServerRequest(env, 'POST', 'line_broadcasts', {
    prefer: 'return=minimal',
    body: {
      title,
      message,
      target_audience: audience,
      recipient_count: userIds.length,
      delivery_mode: 'multicast',
      status: allOk ? 'sent' : `error_${lastStatus}`,
      sent_by: sentBy,
    },
  });

  return jsonResponse(
    {
      ok: allOk,
      delivered: allOk,
      mode: 'multicast',
      recipientCount: userIds.length,
      lineStatus: lastStatus,
      lineError: lastErr,
      flexMessage: flexMsg,
    },
    allOk ? 200 : 502
  );
}
