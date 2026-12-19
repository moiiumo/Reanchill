/**
 * Cloudflare Worker Entrypoint for Reanchill (เรียนชิว ติวเพลิน)
 * รวมทั้ง API Routes (/api/config, /api/health, /api/media/*, /api/line/*),
 * Daily Cron Trigger (Keep-Alive Supabase Free Tier) และ Static Assets (index.html, css/, js/, views/, assets/)
 * ทำงานได้ทันทีเมื่อ Cloudflare Workers Builds รันคำสั่ง `npx wrangler deploy`
 */
import { onRequestGet as handleConfig } from '../functions/api/config.js';
import { onRequestGet as handleHealth, pingSupabaseHealth } from '../functions/api/health.js';
import { handleMediaRequest } from '../functions/api/media.js';
import { onRequestGet as handleYoutubeSocial } from '../functions/api/social/youtube.js';
import { onRequestGet as handleLineStatus } from '../functions/api/line/status.js';
import {
  onRequestGet as handleLineWebhookGet,
  onRequestPost as handleLineWebhookPost,
} from '../functions/api/line/webhook.js';
import { onRequestPost as handleLineSendReview } from '../functions/api/line/send-review.js';
import { onRequestPost as handleLineBroadcast } from '../functions/api/line/broadcast.js';
import {
  onRequestGet as handleLineContactsGet,
  onRequestPatch as handleLineContactsPatch,
  onRequestPost as handleLineContactsPost,
} from '../functions/api/line/contacts.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();
    const context = { request, env, ctx };

    // 0. Block internal / server-side paths from ever being served publicly
    if (
      path.startsWith('/.git') ||
      path.startsWith('/src/') || path === '/src' ||
      path.startsWith('/functions/') || path === '/functions' ||
      path.startsWith('/lib/') || path === '/lib' ||
      path.startsWith('/supabase/') || path === '/supabase' ||
      path.startsWith('/.dev.vars') || path.startsWith('/.env') ||
      path === '/wrangler.toml' || path === '/README.md' || path === '/.assetsignore'
    ) {
      return new Response('Not Found', { status: 404 });
    }

    // 1. API Routes
    if (path === '/api/config' && method === 'GET') return handleConfig(context);
    if (path === '/api/health' && method === 'GET') return handleHealth(context);
    if (path === '/api/media' || path.startsWith('/api/media/')) return handleMediaRequest(context);
    if (path === '/api/social/youtube' && method === 'GET') return handleYoutubeSocial(context);
    if (path === '/api/line/status' && method === 'GET') return handleLineStatus(context);
    if (path === '/api/line/webhook') {
      if (method === 'GET') return handleLineWebhookGet(context);
      if (method === 'POST') return handleLineWebhookPost(context);
    }
    if (path === '/api/line/send-review' && method === 'POST') return handleLineSendReview(context);
    if (path === '/api/line/broadcast' && method === 'POST') return handleLineBroadcast(context);
    if (path === '/api/line/contacts') {
      if (method === 'GET') return handleLineContactsGet(context);
      if (method === 'PATCH') return handleLineContactsPatch(context);
      if (method === 'POST') return handleLineContactsPost(context);
    }

    if (path.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'API route not found', path, method }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    // 2. Legacy redirect (/code_artifact.html -> /index.html)
    if (path === '/code_artifact.html') {
      return Response.redirect(`${url.origin}/index.html`, 301);
    }

    // 3. Static Assets (index.html, assets/, css/, js/, views/)
    if (env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Reanchill Worker running (ASSETS binding not found)', { status: 200 });
  },

  // Daily Cron Trigger (0 1 * * * = 08:00 น. เวลาไทย): ยิง ping Supabase ทุกวันกันโปรเจกต์ฟรีโดน Pause
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      (async () => {
        const res = await pingSupabaseHealth(env);
        console.log(
          JSON.stringify({
            event: 'cron_supabase_keepalive',
            cron: controller.cron,
            scheduledTime: new Date(controller.scheduledTime).toISOString(),
            configured: res.configured,
            supabaseReachable: res.supabaseReachable,
            supabaseStatus: res.supabaseStatus,
            error: res.error,
          })
        );
      })()
    );
  },
};
