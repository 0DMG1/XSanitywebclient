module.exports = async function handler(req, res) {
  const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=15, stale-while-revalidate=30");

  let isLive = false;
  let videoId = null;

  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept-Language": "es-MX,es;q=0.9"
  };

  try {
    // 1. Verificar /channel/ID/live validando estrictamente la URL canónica (ignora recomendaciones)
    const liveRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/live`, { headers });
    if (liveRes.ok) {
      const html = await liveRes.text();
      const canonicalMatch = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);

      // Solo es válido si YouTube redirigió el canonical a un /watch?v= propio del canal
      if (canonicalMatch && html.includes(CHANNEL_ID)) {
        videoId = canonicalMatch[1];
        isLive =
          /"isLive":true/.test(html) ||
          /"isLiveNow":true/.test(html) ||
          /BADGE_STYLE_TYPE_LIVE_NOW/.test(html);
      }
    }
  } catch (e) {
    // Continuar al paso 2
  }

  // 2. Consultar la pestaña /streams del canal (lista únicamente tus directos)
  if (!isLive) {
    try {
      const streamsRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/streams`, { headers });
      if (streamsRes.ok) {
        const streamsHtml = await streamsRes.text();
        // Buscar el primer videoRenderer que tenga la insignia de EN VIVO ("LIVE")
        const liveRendererMatch = streamsHtml.match(
          /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,2500}?"style":"LIVE"/
        );

        if (liveRendererMatch) {
          videoId = liveRendererMatch[1];
          isLive = true;
        } else if (!videoId) {
          // Si no hay directo activo, tomar el primer video de la pestaña /streams (tu última transmisión)
          const firstStreamMatch = streamsHtml.match(/"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"/);
          if (firstStreamMatch) {
            videoId = firstStreamMatch[1];
          }
        }
      }
    } catch (e) {
      // Continuar al respaldo XML
    }
  }

  // 3. Respaldo final con el feed XML oficial de tu canal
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
      // Ignorar
    }
  }

  return res.status(200).json({
    isLive,
    videoId,
    channelId: CHANNEL_ID
  });
};