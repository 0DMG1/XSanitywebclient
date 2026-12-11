module.exports = async function handler(req, res) {
  const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";
  const urlCanalLive = `https://www.youtube.com/channel/${CHANNEL_ID}/live`;

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");

  let isLive = false;
  let videoId = null;

  try {
    // 1. Intentar detectar directo activo desde /channel/ID/live
    const response = await fetch(urlCanalLive, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "es-MX,es;q=0.9"
      }
    });

    if (response.ok) {
      const html = await response.text();
      isLive =
        /"isLive":true/.test(html) ||
        /"isLiveNow":true/.test(html) ||
        /BADGE_STYLE_TYPE_LIVE_NOW/.test(html);

      const matchId =
        html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/) ||
        html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);

      if (matchId) {
        videoId = matchId[1];
      }
    }
  } catch (e) {
    // Si falla el scraping directo, continuamos al respaldo XML
  }

  // 2. Respaldo oficial XML del canal (nunca bloqueado por Vercel) para traer el último directo/video
  if (!videoId) {
    try {
      const feedRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
      if (feedRes.ok) {
        const xml = await feedRes.text();
        const matchXml = xml.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
        if (matchXml) {
          videoId = matchXml[1];
        }
      }
    } catch (e) {
      // Ignorar si falla el feed
    }
  }

  return res.status(200).json({
    isLive,
    videoId,
    channelId: CHANNEL_ID
  });
};