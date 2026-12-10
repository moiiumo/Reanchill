/**
 * Cloudflare Worker / Pages Function: /api/line/contacts
 * - GET  : โหลดรายชื่อผู้ติดต่อทั้งหมดที่เคยทัก/กดปุ่มใน LINE OA (พร้อมรูปโปรไฟล์ ชื่อ LINE และสถานะการจับคู่)
 * - PATCH: แอดมินอัปเดตประเภทบุคคล (ผู้ปกครอง / นักเรียน / บุคคลทั่วไป), จับคู่นักเรียน และกลุ่มรับประกาศ โดยไม่ต้องกรอก LINE ID
 * - POST :
 *    1) action = 'broadcast_register_card' -> ส่งการ์ดยืนยันตัวตน 3 ปุ่ม (Broadcast 1 ครั้งถึงผู้ติดตามเดิมทั้ง 30+ คน)
 *    2) action = 'sync_followers'          -> ดึงรายชื่อเพื่อนเดิมจาก LINE API (ใช้ได้กับบัญชี Verified/Premium โล่น้ำเงิน-เขียว)
 */
import {
  buildIdentityRegisterFlex,
  callLineApi,
  jsonResponse,
  supabaseServerRequest,
} from '../../../lib/line-shared.js';

function isSupabaseConfigured(env) {
  return Boolean((env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '').trim());
}

export async function onRequestGet(context) {
  const env = context.env || {};
  const supabaseReady = isSupabaseConfigured(env);
  const lineReady = Boolean((env.LINE_CHANNEL_ACCESS_TOKEN || '').trim());

  if (!supabaseReady) {
    return jsonResponse({
      ok: true,
      lineConfigured: lineReady,
      supabaseConfigured: false,
      contacts: [],
      message: 'ยังไม่ได้ตั้งค่า SUPABASE_SERVICE_ROLE_KEY บน Cloudflare (จำเป็นสำหรับการเก็บรายชื่อผู้ปกครองถาวร)',
    });
  }

  const res = await supabaseServerRequest(env, 'GET', 'line_contacts', {
    query: 'select=*&order=last_active_at.desc&limit=500',
  });

  if (!res.ok) {
    return jsonResponse(
      {
        ok: false,
        lineConfigured: lineReady,
        supabaseConfigured: true,
        contacts: [],
        error: res.data || res.error || 'ไม่สามารถอ่านตาราง line_contacts จาก Supabase ได้ (ตรวจสอบว่ารัน supabase/schema.sql แล้ว)',
      },
      502
    );
  }

  return jsonResponse({
    ok: true,
    lineConfigured: lineReady,
    supabaseConfigured: true,
    contacts: Array.isArray(res.data) ? res.data : [],
  });
}

export async function onRequestPatch(context) {
  const env = context.env || {};
  let payload;
  try {
    payload = await context.request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
  }

  const lineUserId = String(payload.line_user_id || payload.lineUserId || '').trim();
  if (!lineUserId) {
    return jsonResponse({ ok: false, error: 'Missing line_user_id' }, 400);
  }

  const allowedTypes = new Set(['unknown', 'parent', 'student', 'guest']);
  const allowedGroups = new Set(['general', 'onsite', 'online', 'ocsc', 'engineering']);

  const contactType = allowedTypes.has(payload.contact_type) ? payload.contact_type : 'parent';
  const groupTag = allowedGroups.has(payload.group_tag) ? payload.group_tag : 'onsite';
  const linkedStudentId = String(payload.linked_student_id || '').trim() || null;
  const linkedStudentName = String(payload.linked_student_name || '').trim() || null;
  const adminNote = payload.admin_note !== undefined ? String(payload.admin_note || '').trim() : undefined;

  if (!isSupabaseConfigured(env)) {
    return jsonResponse({
      ok: true,
      persisted: false,
      supabaseConfigured: false,
      message: 'อัปเดตในหน้าเว็บชั่วคราวแล้ว (ใส่ SUPABASE_SERVICE_ROLE_KEY บน Cloudflare เพื่อบันทึกลงฐานข้อมูลถาวร)',
    });
  }

  const updateBody = {
    contact_type: contactType,
    linked_student_id: linkedStudentId,
    linked_student_name: linkedStudentName,
    group_tag: groupTag,
    pending_action: null,
    ...(adminNote !== undefined ? { admin_note: adminNote } : {}),
  };

  let res = await supabaseServerRequest(env, 'PATCH', 'line_contacts', {
    query: `line_user_id=eq.${encodeURIComponent(lineUserId)}`,
    prefer: 'return=representation',
    body: updateBody,
  });

  // Fallback หากตาราง line_contacts เก่ายังไม่มีคอลัมน์ pending_action / admin_note
  if (!res.ok && res.status === 400) {
    const legacyBody = {
      contact_type: contactType === 'unknown' ? 'guest' : contactType,
      linked_student_id: linkedStudentId,
      linked_student_name: linkedStudentName,
      group_tag: groupTag,
    };
    res = await supabaseServerRequest(env, 'PATCH', 'line_contacts', {
      query: `line_user_id=eq.${encodeURIComponent(lineUserId)}`,
      prefer: 'return=representation',
      body: legacyBody,
    });
  }

  return jsonResponse(
    {
      ok: res.ok,
      persisted: res.ok,
      supabaseConfigured: true,
      contact: Array.isArray(res.data) ? res.data[0] || null : res.data,
      error: res.ok ? null : res.data,
    },
    res.ok ? 200 : 502
  );
}

export async function onRequestPost(context) {
  const env = context.env || {};
  const channelToken = (env.LINE_CHANNEL_ACCESS_TOKEN || '').trim();

  let payload = {};
  try {
    payload = await context.request.json();
  } catch (_) {}

  const action = String(payload.action || '').trim();

  // 1. ส่งการ์ดยืนยันตัวตน 3 ปุ่ม (Broadcast 1 ครั้งถึงเพื่อนเดิมทุกคน)
  if (action === 'broadcast_register_card') {
    const flexMsg = buildIdentityRegisterFlex({
      title: payload.title || undefined,
      subtitle: payload.subtitle || undefined,
    });

    if (!channelToken) {
      return jsonResponse({
        ok: true,
        delivered: false,
        mode: 'demo',
        reason: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN บน Cloudflare',
        flexMessage: flexMsg,
      });
    }

    const res = await callLineApi('/message/broadcast', channelToken, 'POST', {
      messages: [flexMsg],
    });

    await supabaseServerRequest(env, 'POST', 'line_broadcasts', {
      prefer: 'return=minimal',
      body: {
        title: 'ส่งการ์ดยืนยันตัวตน 3 ปุ่ม (ดึงรายชื่อผู้ปกครอง/นักเรียนอัตโนมัติ)',
        message: 'ผู้ปกครองกดเลือกสถานะและพิมพ์ชื่อเล่นน้องเพื่อผูกบัญชีรับรายงานอัตโนมัติ',
        target_audience: 'all',
        recipient_count: -1,
        delivery_mode: 'broadcast',
        status: res.ok ? 'sent' : `error_${res.status}`,
        sent_by: String(payload.sentBy || 'แอดมิน'),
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

  // 2. พยายามดึงรายชื่อผู้ติดตามเดิมตรงจาก LINE API (ใช้ได้เฉพาะ Verified / Premium LINE OA)
  if (action === 'sync_followers') {
    if (!channelToken) {
      return jsonResponse({ ok: false, error: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN' }, 400);
    }

    const idsRes = await callLineApi('/followers/ids?limit=100', channelToken, 'GET');
    if (!idsRes.ok) {
      const isForbidden = idsRes.status === 403;
      return jsonResponse(
        {
          ok: false,
          verifiedRequired: isForbidden,
          lineStatus: idsRes.status,
          error: isForbidden
            ? 'บัญชี LINE OA นี้เป็นบัญชีทั่วไป (โล่สีเทา) LINE ไม่อนุญาตให้ดึงรายชื่อเพื่อนเก่าตรงๆ — ให้กดปุ่มสีเขียว "ส่งการ์ดยืนยันตัวตน 3 ปุ่ม" แทนครับ แค่ผู้ปกครองกด 1 ปุ่ม รายชื่อและรูปโปรไฟล์จะเด้งเข้าตารางทันที!'
            : 'ไม่สามารถดึงรายชื่อผู้ติดตามจาก LINE API ได้',
          lineError: idsRes.data,
        },
        isForbidden ? 200 : 502
      );
    }

    const userIds = Array.isArray(idsRes.data?.userIds) ? idsRes.data.userIds : [];
    let syncedCount = 0;
    const syncedContacts = [];

    for (const uid of userIds.slice(0, 60)) {
      const pRes = await callLineApi(`/profile/${encodeURIComponent(uid)}`, channelToken, 'GET');
      const displayName = pRes.ok && pRes.data?.displayName ? pRes.data.displayName : `ผู้ใช้ LINE (${uid.slice(-6)})`;
      const pictureUrl = pRes.ok && pRes.data?.pictureUrl ? pRes.data.pictureUrl : '';
      const row = {
        line_user_id: uid,
        display_name: displayName,
        picture_url: pictureUrl,
        is_following: true,
        last_active_at: new Date().toISOString(),
      };
      syncedContacts.push(row);
      const up = await supabaseServerRequest(env, 'POST', 'line_contacts', {
        query: 'on_conflict=line_user_id',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: row,
      });
      if (up.ok) syncedCount++;
    }

    return jsonResponse({
      ok: true,
      totalFound: userIds.length,
      syncedCount,
      contacts: syncedContacts,
    });
  }

  return jsonResponse({ ok: false, error: 'Unsupported action' }, 400);
}
