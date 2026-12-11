export default async function handler(req, res) {
  const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";
  const urlCanalLive = `https://www.youtube.com/channel/${CHANNEL_ID}/live`;

  // Caché breve de 30 segundos en Vercel para que responda al instante y no sature a YouTube
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");

  try {
    const response = await fetch(urlCanalLive, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "es-MX,es;q=0.9"
      }
    });

    const html = await response.text();

    // Extraer el videoId actual de la página /live o /streams
    const matchId =
      html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/) ||
      html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);

    // Verificar si la transmisión está activa en este momento
    const isLive =
      /"isLive":true/.test(html) ||
      /"isLiveNow":true/.test(html) ||
      /BADGE_STYLE_TYPE_LIVE_NOW/.test(html);

    let videoId = matchId ? matchId[1] : null;

    // Si /live no devolvió un ID de respaldo cuando estás offline, consultamos la pestaña /streams
    if (!videoId) {
      const streamsRes = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/streams`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept-Language": "es-MX,es;q=0.9"
        }
      });
      const streamsHtml = await streamsRes.text();
      const matchLastStream = streamsHtml.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (matchLastStream) {
        videoId = matchLastStream[1];
      }
    }

    return res.status(200).json({
      isLive,
      videoId,
      channelId: CHANNEL_ID
    });
  }} catch (err) {
    // Respaldo si se abre sin la API de Vercel (evita el Error 153 de live_stream)
    badge.classList.add("offline");
    badgeText.textContent = "CANAL DE YOUTUBE";
    statusLabel.textContent = "📺 Últimas transmisiones de Pump It Up";
    const uploadsPlaylist = "UU" + CHANNEL_ID.slice(2);
    player.src = `https://www.youtube.com/embed/videoseries?list=${uploadsPlaylist}`;
  }