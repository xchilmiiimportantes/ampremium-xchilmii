export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }
  const { email, turnstileToken } = req.body || {};

  const turnstileSecret = (process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAGZWPn-rtqW70Gf8UR4yWCKCejA').trim();
  if (turnstileSecret) {
    if (!turnstileToken) {
      return res.status(403).json({ success: false, message: 'Verifikasi Captcha diperlukan.' });
    }
    const form = new URLSearchParams();
    form.append('secret', turnstileSecret);
    form.append('response', turnstileToken);
    const tsRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const tsData = await tsRes.json();
    if (!tsData.success) {
      return res.status(403).json({ success: false, message: 'Verifikasi Captcha gagal.' });
    }
  }

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
  }
  const NEXA_API_KEY = process.env.NEXA_API_KEY;
  if (!NEXA_API_KEY) {
    return res.status(503).json({ success: false, message: 'Layanan belum dikonfigurasi. Hubungi administrator.' });
  }

  try {
    const r = await fetch(`https://api.nexadev.my.id/am/send/?key=${NEXA_API_KEY}&email=${encodeURIComponent(email)}`);
    const d = await r.json();
    if (d.status === false || d.error) {
      return res.status(400).json({ success: false, message: d.message || d.error });
    }
    return res.status(200).json({
      success: true,
      message: d.message || `Magic Link terkirim ke ${email}`,
      demoLink: d.link || null
    });
  } catch (e) {
    return res.status(502).json({ success: false, message: 'Gateway gagal dihubungi. Silakan coba lagi.' });
  }
}
