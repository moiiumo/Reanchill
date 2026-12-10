/**
 * Cloudflare Pages Function: GET /api/line/status
 * ตรวจสอบสถานะการเชื่อมต่อ LINE OA Messaging API (เรียก GET /v2/bot/info)
 */
import { callLineApi, jsonResponse } from '../../../lib/line-shared.js';

export async function onRequestGet(context) {
  const env = context.env || {};
  const channelSecret = (env.LINE_CHANNEL_SECRET || '').trim();
  const channelToken = (env.LINE_CHANNEL_ACCESS_TOKEN || '').trim();
  const origin = new URL(context.request.url).origin;
  const webhookUrl = `${origin}/api/line/webhook`;

  if (!channelSecret || !channelToken) {
    return jsonResponse({
      ok: true,
      configured: false,
      connected: false,
      webhookUrl,
      missing: [
        ...(!channelSecret ? ['LINE_CHANNEL_SECRET'] : []),
        ...(!channelToken ? ['LINE_CHANNEL_ACCESS_TOKEN'] : []),
      ],
      bot: null,
    });
  }

  const info = await callLineApi('/info', channelToken, 'GET');
  return jsonResponse({
    ok: info.ok,
    configured: true,
    connected: info.ok,
    webhookUrl,
    lineStatus: info.status,
    bot: info.ok ? info.data : null,
    error: info.ok ? null : info.data,
  });
}
