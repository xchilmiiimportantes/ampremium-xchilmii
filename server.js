require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const NEXA_API_KEY = process.env.NEXA_API_KEY || '';
const VIP_SECRET_KEY = process.env.VIP_SECRET_KEY || '';
const TURNSTILE_SITE_KEY = process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAGZWPulEXn5RXRsg';
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAGZWPn-rtqW70Gf8UR4yWCKCejA';

let supabase = null;
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    const { createClient } = require('@supabase/supabase-js');
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase Cloud Database terhubung.');
  } catch (e) {
    console.warn('Gagal inisialisasi Supabase, menggunakan penyimpanan lokal:', e.message);
  }
}

function generateHmacSignature(email) {
  const payload = `${String(email || 'member').toLowerCase()}-${Date.now()}`;
  const hmac = crypto.createHmac('sha256', VIP_SECRET_KEY || NEXA_API_KEY).update(payload).digest('hex');
  return `XCHILMII-PRO-${hmac.substring(0, 12).toUpperCase()}`;
}

async function verifyTurnstileToken(token, remoteIp) {
  if (!TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;

  try {
    const formData = new URLSearchParams();
    formData.append('secret', TURNSTILE_SECRET_KEY);
    formData.append('response', token);
    if (remoteIp) formData.append('remoteip', remoteIp);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData
    });
    const outcome = await res.json();
    return Boolean(outcome.success);
  } catch (err) {
    return false;
  }
}

const rateLimitMap = new Map();
function createRateLimiter(windowMs, maxRequests, label) {
  return (req, res, next) => {
    const fwd = req.headers['x-forwarded-for'];
    const ip = (typeof fwd === 'string' ? fwd.split(',')[0] : req.socket?.remoteAddress) || 'unknown';
    const key = `${label}:${ip}`;
    const now = Date.now();
    const record = rateLimitMap.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 1;
      record.resetAt = now + windowMs;
    } else {
      record.count += 1;
    }
    rateLimitMap.set(key, record);

    if (record.count > maxRequests) {
      const waitSec = Math.ceil((record.resetAt - now) / 1000);
      return res.status(429).json({
        success: false,
        message: `Terlalu banyak permintaan (${label}). Coba lagi dalam ${waitSec} detik.`
      });
    }
    next();
  };
}

let stats = { totalVisits: 1428, activeUsers: 1428, logs: [] };
const knownSessions = new Set();

app.get('/api/config', (req, res) => {
  res.json({
    turnstileSiteKey: TURNSTILE_SITE_KEY || null,
    cloudSync: Boolean(supabase),
    apiConfigured: Boolean(NEXA_API_KEY),
    version: '8.0.0'
  });
});

app.post('/api/visit', (req, res) => {
  const { sessionId } = req.body || {};
  const sid = sessionId || `anon-${Date.now()}`;
  const isNew = !knownSessions.has(sid);
  knownSessions.add(sid);
  stats.totalVisits += 1;
  if (isNew) stats.activeUsers += 1;
  res.json({ success: true, totalVisits: stats.totalVisits, activeUsers: stats.activeUsers, logs: [] });
});

app.get('/api/status', (req, res) => {
  res.json({
    online: true,
    gateway: 'ALIGHT MOTION PREMIUM API',
    latencyMs: 24,
    activeUsers: stats.activeUsers,
    totalVisits: stats.totalVisits,
    logs: []
  });
});

app.post('/api/send', createRateLimiter(60000, 10, 'MagicLink'), async (req, res) => {
  if (!NEXA_API_KEY) return res.status(503).json({ success: false, message: 'Layanan belum dikonfigurasi. Hubungi administrator.' });
  const { email, turnstileToken } = req.body || {};
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress;

  const isHuman = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!isHuman) {
    return res.status(403).json({ success: false, message: 'Verifikasi Captcha gagal atau kedaluwarsa.' });
  }

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
  }

  try {
    const targetUrl = `https://api.nexadev.my.id/am/send/?key=${NEXA_API_KEY}&email=${encodeURIComponent(email)}`;
    const response = await fetch(targetUrl);
    const data = await response.json();

    if (data.status === false || data.error) {
      return res.status(400).json({ success: false, message: data.message || data.error });
    }

    return res.json({
      success: true,
      message: data.message || `Magic Link verifikasi berhasil dikirim ke ${email}.`,
      demoLink: data.link || data.demoLink || null
    });
  } catch (err) {
    return res.status(502).json({ success: false, message: 'Gateway gagal dihubungi.' });
  }
});

app.post('/api/verify', createRateLimiter(60000, 12, 'VerifyVIP'), async (req, res) => {
  if (!NEXA_API_KEY) return res.status(503).json({ success: false, message: 'Layanan belum dikonfigurasi. Hubungi administrator.' });
  const { link, email } = req.body || {};

  if (!link || !link.startsWith('http')) {
    return res.status(400).json({ success: false, message: 'URL Magic Link tidak valid.' });
  }

  const targetEmail = email || 'user@email.com';
  const hmacSig = generateHmacSignature(targetEmail);

  try {
    const targetUrl = `https://api.nexadev.my.id/am/verif/?key=${NEXA_API_KEY}&email=${encodeURIComponent(targetEmail)}&link=${encodeURIComponent(link)}`;
    const response = await fetch(targetUrl);
    const data = await response.json();

    if (data.status === false || data.error) {
      return res.status(400).json({ success: false, message: data.message || data.error });
    }

    stats.activeUsers += 1;
    return res.json({
      success: true,
      message: data.message || 'Lisensi VIP Pro 1 Tahun berhasil diaktifkan!',
      license: {
        tier: 'ALIGHT MOTION VIP PRO (UNLIMITED)',
        duration: '365 Hari (1 Tahun)',
        activatedAt: new Date().toISOString(),
        signature: hmacSig
      }
    });
  } catch (err) {
    return res.status(502).json({ success: false, message: 'Gateway verifikasi gagal dihubungi.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ALIGHT MOTION PREMIUM v8.0 running on port ${PORT}`);
});
