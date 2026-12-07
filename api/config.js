export default function handler(req, res) {
  const siteKey = (process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAGZWPulEXn5RXRsg').trim();
  const secretKey = (process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAGZWPn-rtqW70Gf8UR4yWCKCejA').trim();
  const turnstileReady = Boolean(siteKey && secretKey);
  res.status(200).json({
    turnstileSiteKey: turnstileReady ? siteKey : null,
    cloudSync: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
    apiConfigured: Boolean(process.env.NEXA_API_KEY),
    version: '8.0.0'
  });
}
