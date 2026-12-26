// Proxies Suno guest playback rights so the catalog can decrypt preview audio
// on origins that Suno's API does not allow via browser CORS.
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let clipId = '';
  if (req.query && (req.query.id || req.query.content_id)) {
    clipId = String(req.query.id || req.query.content_id);
  } else if (req.body && typeof req.body === 'object') {
    clipId = String(
      (req.body.content_params && req.body.content_params.content_id) ||
      req.body.id ||
      ''
    );
  } else if (typeof req.body === 'string' && req.body) {
    try {
      const parsed = JSON.parse(req.body);
      clipId = String(
        (parsed.content_params && parsed.content_params.content_id) ||
        parsed.id ||
        ''
      );
    } catch (e) {
      clipId = '';
    }
  }

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clipId)) {
    return res.status(400).json({ error: 'A valid Suno clip id is required' });
  }

  try {
    const response = await fetch('https://studio-api-prod.suno.com/api/mango/rights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content_params: { content_id: clipId, content_type: 'clip' }
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Failed to load Suno playback rights',
        details: data
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('[suno-rights]', err);
    return res.status(502).json({ error: 'Unable to reach Suno playback rights' });
  }
};
