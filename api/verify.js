import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }
  const { link, email } = req.body || {};
  if (!link || !link.startsWith('http')) {
    return res.status(400).json({ success: false, message: 'URL Magic Link tidak valid.' });
  }

  const NEXA_API_KEY = process.env.NEXA_API_KEY;
  const VIP_SECRET_KEY = process.env.VIP_SECRET_KEY || NEXA_API_KEY;
  if (!NEXA_API_KEY || !VIP_SECRET_KEY) {
    return res.status(503).json({ success: false, message: 'Layanan belum dikonfigurasi. Hubungi administrator.' });
  }
  const targetEmail = email || 'user@email.com';

  const hmac = crypto.createHmac('sha256', VIP_SECRET_KEY).update(`${targetEmail.toLowerCase()}-${Date.now()}`).digest('hex');
  const signature = `XCHILMII-PRO-${hmac.substring(0, 12).toUpperCase()}`;

  try {
    const r = await fetch(`https://api.nexadev.my.id/am/verif/?key=${NEXA_API_KEY}&email=${encodeURIComponent(targetEmail)}&link=${encodeURIComponent(link)}`);
    const d = await r.json();
    if (d.status === false || d.error) {
      return res.status(400).json({ success: false, message: d.message || d.error });
    }
    return res.status(200).json({
      success: true,
      message: d.message || 'VIP Pro berhasil diaktifkan!',
      license: {
        tier: 'ALIGHT MOTION VIP PRO (UNLIMITED)',
        duration: '365 Hari (1 Tahun)',
        activatedAt: new Date().toISOString(),
        signature
      }
    });
  } catch (e) {
    return res.status(502).json({ success: false, message: 'Gateway verifikasi gagal dihubungi. Aktivasi belum dapat dipastikan.' });
  }
}
