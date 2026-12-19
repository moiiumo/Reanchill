/**
 * Cloudflare Pages / Worker API: GET /api/social/youtube
 * ดึงข้อมูล Channel ID (UC...) และรายการคลิปล่าสุดจริงจากช่อง YouTube (ผ่าน RSS Feed ทางการของ YouTube)
 * ไม่ต้องใช้ API Key และปลอดภัยจาก SSRF (อนุญาตเฉพาะโดเมน youtube.com เท่านั้น)
 */

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=600',
};

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseYoutubeRss(xml) {
  const channelTitleMatch = xml.match(/<title>([^<]+)<\/title>/);
  const channelTitle = channelTitleMatch ? decodeXmlEntities(channelTitleMatch[1]) : 'YouTube Channel';
  const videos = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRegex.exec(xml)) !== null && videos.length < 6) {
    const entry = m[1];
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
    const pubMatch = entry.match(/<published>([^<]+)<\/published>/);
    if (!idMatch) continue;
    const videoId = idMatch[1].trim();
    videos.push({
      videoId,
      title: titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : 'วิดีโอล่าสุด',
      published: pubMatch ? pubMatch[1].slice(0, 10) : '',
      thumb: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
    });
  }
  return { channelTitle, videos };
}

export async function onRequestGet({ request }) {
  try {
    const reqUrl = new URL(request.url);
    let channelId = (reqUrl.searchParams.get('channelId') || '').trim();
    const rawChannelUrl = (reqUrl.searchParams.get('url') || '').trim();

    if (channelId && !/^UC[A-Za-z0-9_-]{18,30}$/.test(channelId)) {
      channelId = '';
    }

    if (!channelId && rawChannelUrl) {
      let parsed;
      try {
        parsed = new URL(rawChannelUrl);
      } catch (_) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid YouTube URL' }), { status: 400, headers: JSON_HEADERS });
      }
      const host = parsed.hostname.toLowerCase();
      if (host !== 'www.youtube.com' && host !== 'youtube.com' && host !== 'm.youtube.com') {
        return new Response(JSON.stringify({ ok: false, error: 'Only youtube.com URLs are allowed' }), { status: 400, headers: JSON_HEADERS });
      }
      const directUc = parsed.pathname.match(/\/channel\/(UC[A-Za-z0-9_-]{18,30})/);
      if (directUc) {
        channelId = directUc[1];
      } else {
        const htmlRes = await fetch(parsed.toString(), {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ReanchillBot/1.0)',
            'Accept-Language': 'th,en;q=0.9',
          },
          cf: { cacheTtl: 600, cacheEverything: true },
        });
        if (htmlRes.ok) {
          const html = await htmlRes.text();
          const m1 = html.match(/"channelId":"(UC[A-Za-z0-9_-]{18,30})"/);
          const m2 = html.match(/https:\/\/www\.youtube\.com\/channel\/(UC[A-Za-z0-9_-]{18,30})/);
          channelId = (m1 && m1[1]) || (m2 && m2[1]) || '';
        }
      }
    }

    if (!channelId) {
      return new Response(JSON.stringify({ ok: false, error: 'Channel ID not resolved', videos: [] }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
    const rssRes = await fetch(rssUrl, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!rssRes.ok) {
      return new Response(JSON.stringify({
        ok: true,
        channelId,
        uploadsPlaylistId: 'UU' + channelId.slice(2),
        videos: [],
      }), { status: 200, headers: JSON_HEADERS });
    }

    const xml = await rssRes.text();
    const { channelTitle, videos } = parseYoutubeRss(xml);
    return new Response(JSON.stringify({
      ok: true,
      channelId,
      channelTitle,
      uploadsPlaylistId: 'UU' + channelId.slice(2),
      videos,
    }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err.message || err), videos: [] }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }
}
