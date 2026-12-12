module.exports = async function handler(req, res) {
  const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store, max-age=0");

  let isLive = false;
  let videoId = null;

  const debug = {
    timestamp: new Date().toISOString(),
    liveMatch: null,
    streamsMatch: null,
    xmlFallback: null
  };

  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
    "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+417; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg"
  };

  // 1. Revisar /channel/ID/live buscando videoDetails exclusivo de tu channelId
  try {
    const liveRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/live`, { headers });
    const html = await liveRes.text();

    // En ytInitialPlayerResponse, videoDetails contiene videoId y channelId juntos
    const playerMatch = html.match(
      /"videoDetails":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,1500}?"channelId":"UCDeMn-kD0eTISO_h9w2FAAg"/
    );

    if (playerMatch) {
      videoId = playerMatch[1];
      isLive =
        /"isLive":true/.test(html) ||
        /"isLiveContent":true/.test(html) && !/"isPostLiveDvr":true/.test(html);
      debug.liveMatch = { videoId, isLive };
    }
  } catch (e) {
    debug.liveMatch = { error: e.message };
  }

  // 2. Revisar la pestaña /streams (soporta formato clásico videoRenderer y nuevo lockupViewModel/contentId)
  if (!isLive) {
    try {
      const streamsRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/streams`, { headers });
      const streamsHtml = await streamsRes.text();

      // Recortar solo la sección de contenido de la pestaña /streams (ignora barras laterales)
      const gridStart = streamsHtml.indexOf('"richGridRenderer"');
      const gridChunk = gridStart !== -1 ? streamsHtml.slice(gridStart, gridStart + 60000) : streamsHtml;

      // Extraer todos los IDs de videos listados en /streams en orden de aparición
      const idMatches = [...gridChunk.matchAll(/"(?:videoId|contentId)":"([a-zA-Z0-9_-]{11})"/g)].map(m => m[1]);
      const uniqueIds = [...new Set(idMatches)];

      // Verificar si el primer elemento del grid tiene indicador de transmisión en vivo
      const firstBlock = gridChunk.slice(0, 8000);
      const hasLiveIndicator =
        /"style":"LIVE"/.test(firstBlock) ||
        /"iconType":"LIVE"/.test(firstBlock) ||
        /"overlayStyle":"LIVE"/.test(firstBlock) ||
        /"text":"EN VIVO"/.test(firstBlock) ||
        /"text":"LIVE"/.test(firstBlock) ||
        /BADGE_STYLE_TYPE_LIVE_NOW/.test(firstBlock);

      debug.streamsMatch = {
        foundGrid: gridStart !== -1,
        uniqueIds: uniqueIds.slice(0, 5),
        hasLiveIndicator
      };

      if (uniqueIds.length > 0) {
        videoId = uniqueIds[0];
        if (hasLiveIndicator) {
          isLive = true;
        }
      }
    } catch (e) {
      debug.streamsMatch = { error: e.message };
    }
  }

  // 3. Respaldo XML si no hubo resultados arriba
  if (!videoId) {
    try {
      const feedRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
      const xml = await feedRes.text();
      const matchXml = xml.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
      if (matchXml) {
        videoId = matchXml[1];
        debug.xmlFallback = videoId;
      }
    } catch (e) {
      debug.xmlFallback = e.message;
    }
  }

  return res.status(200).json({
    isLive,
    videoId,
    channelId: CHANNEL_ID,
    debug
  });
};