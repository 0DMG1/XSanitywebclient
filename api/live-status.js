module.exports = async function handler(req, res) {
  const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store, max-age=0");

  let isLive = false;
  let videoId = null;

  const debug = {
    timestamp: new Date().toISOString(),
    liveEndpoint: {},
    streamsEndpoint: {},
    xmlFallback: {}
  };

  // Cookies para evitar que YouTube devuelva consent.youtube.com en servidores de Vercel
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
    "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+417; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg"
  };

  try {
    // 1. Probar /channel/ID/live
    const liveRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/live`, { headers });
    const html = await liveRes.text();
    const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"/);

    debug.liveEndpoint = {
      status: liveRes.status,
      finalUrl: liveRes.url,
      canonical: canonicalMatch ? canonicalMatch[1] : null,
      hasConsentWall: html.includes("consent.youtube.com"),
      hasChannelId: html.includes(CHANNEL_ID),
      hasIsLiveTrue: /"isLive":true/.test(html),
      hasIsLiveNowTrue: /"isLiveNow":true/.test(html),
      hasLiveBadge: /BADGE_STYLE_TYPE_LIVE_NOW/.test(html)
    };

    if (canonicalMatch && canonicalMatch[1].includes("/watch?v=") && html.includes(CHANNEL_ID)) {
      const idMatch = canonicalMatch[1].match(/v=([a-zA-Z0-9_-]{11})/);
      if (idMatch) {
        videoId = idMatch[1];
        isLive =
          debug.liveEndpoint.hasIsLiveTrue ||
          debug.liveEndpoint.hasIsLiveNowTrue ||
          debug.liveEndpoint.hasLiveBadge;
      }
    }
  } catch (e) {
    debug.liveEndpoint.error = e.message;
  }

  // 2. Probar /channel/ID/streams si /live no confirmó directo activo
  if (!isLive) {
    try {
      const streamsRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/streams`, { headers });
      const streamsHtml = await streamsRes.text();

      // Buscar cualquier videoId cercano a badges de directo en el JSON de ytInitialData
      const liveBlockMatch = streamsHtml.match(
        /"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,3000}?(?:"style":"LIVE"|"iconType":"LIVE"|"text":"EN VIVO"|"text":"LIVE")/
      );
      const firstStreamMatch = streamsHtml.match(/"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"/);

      debug.streamsEndpoint = {
        status: streamsRes.status,
        hasConsentWall: streamsHtml.includes("consent.youtube.com"),
        hasYtInitialData: streamsHtml.includes("ytInitialData"),
        liveMatchId: liveBlockMatch ? liveBlockMatch[1] : null,
        firstStreamId: firstStreamMatch ? firstStreamMatch[1] : null
      };

      if (liveBlockMatch) {
        videoId = liveBlockMatch[1];
        isLive = true;
      } else if (!videoId && firstStreamMatch) {
        videoId = firstStreamMatch[1];
      }
    } catch (e) {
      debug.streamsEndpoint.error = e.message;
    }
  }

  // 3. Respaldo XML
  if (!videoId) {
    try {
      const feedRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
      const xml = await feedRes.text();
      const matchXml = xml.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
      debug.xmlFallback = {
        status: feedRes.status,
        xmlVideoId: matchXml ? matchXml[1] : null
      };
      if (matchXml) {
        videoId = matchXml[1];
      }
    } catch (e) {
      debug.xmlFallback.error = e.message;
    }
  }

  return res.status(200).json({
    isLive,
    videoId,
    channelId: CHANNEL_ID,
    debug
  });
};