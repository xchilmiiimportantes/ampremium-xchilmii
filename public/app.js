// ==========================================
// ALIGHT MOTION PREMIUM v8.0 — FREE UNLIMITED VERCEL EDITION
// ==========================================

const SESSION_ID = (() => {
  try {
    let sid = sessionStorage.getItem('xchilmii_sid');
    if (!sid) {
      sid = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      sessionStorage.setItem('xchilmii_sid', sid);
    }
    return sid;
  } catch (e) {
    return `usr-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  }
})();

const LANG_KEY = 'xchilmii_lang_v1';
let currentLang = localStorage.getItem(LANG_KEY) || 'id';

// ==========================================
// INTERNATIONALIZATION (ID / EN)
// ==========================================
const I18N = {
  id: {
    guide_title: 'Panduan Penggunaan Panel',
    guide_step1: '<strong>1. Kirim Magic Link:</strong> Masukkan alamat email akun Alight Motion Anda, selesaikan verifikasi keamanan jika diminta, lalu klik <b>Kirim Magic Link</b>.',
    guide_step2: '<strong>2. Verifikasi &amp; Klaim VIP:</strong> Buka kotak masuk email Anda, salin URL tautan verifikasi resmi, lalu tempel pada kolom <b>Tahap 02</b> untuk aktivasi VIP Pro 1 Tahun.',
    guide_step3: '<strong>3. Akses Gratis Tanpa Batas:</strong> Semua pengguna dapat membuat akun Alight Motion Premium secara gratis dan tanpa batas kuota harian.',
    guide_ok: 'Siap, Mengerti',
    step1_num: 'Tahap 01',
    step1_name: 'Target Email',
    step2_num: 'Tahap 02',
    step2_name: 'Magic Link',
    step3_num: 'Tahap 03',
    step3_name: 'VIP Pass',
    card1_title: 'Kirim Magic Link',
    status_waiting: 'Menunggu',
    card1_desc: 'Masukkan email akun Alight Motion Anda untuk menerima tautan verifikasi resmi.',
    email_label: 'ALAMAT EMAIL AKUN',
    required_badge: 'Wajib diisi',
    btn_send_magic: 'Kirim Magic Link',
    card2_title: 'Verifikasi & Klaim VIP',
    status_ready: 'Siap',
    card2_desc: 'Salin tautan login dari kotak masuk email Anda, lalu tempel di kolom bawah ini.',
    verify_label: 'TAUTAN VERIFIKASI EMAIL',
    btn_paste: 'Tempel',
    btn_verify_vip: 'Verifikasi & Aktifkan VIP',
    ticket_active: 'AKTIF • 365 HARI',
    ticket_account: 'Akun Terdaftar',
    ticket_plan: 'Paket Langganan',
    ticket_code: 'Kode Lisensi',
    btn_copy_ticket: 'Salin Bukti Aktivasi VIP',
    copyright_notice: 'PERINGATAN RESMI: Website ini dilarang keras untuk diperjualbelikan tanpa izin tertulis dari developer xchilmii importantes.'
  },
  en: {
    guide_title: 'Panel User Guide',
    guide_step1: '<strong>1. Send Magic Link:</strong> Enter your Alight Motion account email address, complete the security check if shown, and click <b>Send Magic Link</b>.',
    guide_step2: '<strong>2. Verify &amp; Claim VIP:</strong> Open your email inbox, copy the official verification URL, and paste it into <b>Step 02</b> to activate VIP Pro for 1 Year.',
    guide_step3: '<strong>3. Free Unlimited Access:</strong> All users can activate Alight Motion Premium for free with no daily quota limits.',
    guide_ok: 'Got It',
    step1_num: 'Step 01',
    step1_name: 'Target Email',
    step2_num: 'Step 02',
    step2_name: 'Magic Link',
    step3_num: 'Step 03',
    step3_name: 'VIP Pass',
    card1_title: 'Send Magic Link',
    status_waiting: 'Waiting',
    card1_desc: 'Enter your Alight Motion account email to receive the official verification link.',
    email_label: 'ACCOUNT EMAIL ADDRESS',
    required_badge: 'Required',
    btn_send_magic: 'Send Magic Link',
    card2_title: 'Verify & Claim VIP',
    status_ready: 'Ready',
    card2_desc: 'Copy the sign-in link from your email inbox and paste it into the field below.',
    verify_label: 'EMAIL VERIFICATION LINK',
    btn_paste: 'Paste',
    btn_verify_vip: 'Verify & Activate VIP',
    ticket_active: 'ACTIVE • 365 DAYS',
    ticket_account: 'Registered Account',
    ticket_plan: 'Subscription Plan',
    ticket_code: 'License Signature',
    btn_copy_ticket: 'Copy VIP Activation Receipt',
    copyright_notice: 'OFFICIAL WARNING: Reselling or commercializing this website without written permission from developer xchilmii importantes is strictly prohibited.'
  }
};

function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'id';
  localStorage.setItem(LANG_KEY, currentLang);
  const dict = I18N[currentLang];

  const langBtn = document.getElementById('lang-toggle-btn');
  if (langBtn) langBtn.textContent = currentLang.toUpperCase();

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (dict[key]) el.innerHTML = dict[key];
  });
}

function toggleLanguage() {
  const next = currentLang === 'id' ? 'en' : 'id';
  applyLanguage(next);
  showToast(next === 'en' ? 'Language switched to English' : 'Bahasa diubah ke Indonesia');
}

// ==========================================
// PANEL CONFIG & TURNSTILE SECURITY
// ==========================================
let turnstileToken = null;
let turnstileEnabled = false;
let turnstileWidgetId = null;

async function initPanelConfig() {
  try {
    const res = await fetch('/api/config');
    if (!res.ok) return;
    const cfg = await res.json();
    if (cfg.turnstileSiteKey) {
      turnstileEnabled = true;
      const wrapper = document.getElementById('turnstile-wrapper');
      if (wrapper) wrapper.style.display = 'block';

      if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.defer = true;
        document.head.appendChild(s);
      }

      let attempts = 0;
      const renderWidget = () => {
        attempts += 1;
        if (window.turnstile && document.getElementById('cf-turnstile-widget')) {
          try {
            turnstileWidgetId = window.turnstile.render('#cf-turnstile-widget', {
              sitekey: cfg.turnstileSiteKey,
              theme: 'light',
              callback: (token) => { turnstileToken = token; },
              'expired-callback': () => { turnstileToken = null; },
              'error-callback': () => { turnstileToken = null; }
            });
          } catch (err) {
            turnstileEnabled = false;
            if (wrapper) wrapper.style.display = 'none';
          }
        } else if (attempts < 20) {
          setTimeout(renderWidget, 350);
        } else {
          turnstileEnabled = false;
          if (wrapper) wrapper.style.display = 'none';
        }
      };
      renderWidget();
    }
  } catch (e) {}
}

// ==========================================
// STATUS NOTIFICATION CARD & HISTORY
// ==========================================
const AMPREM_NOTICE_HISTORY = [];

function formatClock(isoStr) {
  try {
    const d = isoStr ? new Date(isoStr) : new Date();
    return d.toLocaleTimeString('id-ID', { hour12: false });
  } catch (e) {
    return '--:--:--';
  }
}

function getDeviceSummary() {
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'Android Mobile';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS Device';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Mac/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Web Browser';
}

function setAmpremNotice(status, headline, detail, targetInfo = '') {
  const card = document.getElementById('amprem-notice-card');
  const pill = document.getElementById('amprem-status-pill');
  const iconWrap = document.getElementById('amprem-notice-icon');
  const headlineEl = document.getElementById('amprem-notice-headline');
  const detailEl = document.getElementById('amprem-notice-detail');
  const metaEl = document.getElementById('amprem-notice-meta');
  if (!card || !pill || !iconWrap || !headlineEl || !detailEl || !metaEl) return;

  const normalized = (status || 'idle').toLowerCase();
  card.className = `amprem-notice-card state-${normalized}`;
  pill.className = `notice-badge ${normalized}`;
  iconWrap.className = `notice-icon-wrap ${normalized}`;

  const timeStr = formatClock();

  if (normalized === 'success') {
    pill.textContent = currentLang === 'en' ? 'SUCCESS' : 'BERHASIL';
    iconWrap.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>`;
  } else if (normalized === 'error') {
    pill.textContent = currentLang === 'en' ? 'FAILED' : 'GAGAL';
    iconWrap.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/>
        <line x1="9" y1="9" x2="15" y2="15"/>
      </svg>`;
  } else if (normalized === 'pending') {
    pill.textContent = currentLang === 'en' ? 'PROCESSING' : 'MEMPROSES';
    iconWrap.innerHTML = `<span class="spinner" style="width:20px;height:20px;border-width:2.5px;border-color:rgba(255,77,141,0.25);border-top-color:#ff2e79;"></span>`;
  } else {
    pill.textContent = currentLang === 'en' ? 'WAITING' : 'MENUNGGU';
    iconWrap.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>`;
  }

  headlineEl.textContent = headline;
  detailEl.textContent = detail;
  metaEl.textContent = targetInfo
    ? `Akun: ${targetInfo} • Pukul ${timeStr}`
    : `Diperbarui pukul ${timeStr}`;

  if (normalized === 'success' || normalized === 'error') {
    AMPREM_NOTICE_HISTORY.unshift({
      status: normalized,
      headline,
      targetInfo,
      time: timeStr
    });
    renderAmpremNoticeHistory();
  }
}

function renderAmpremNoticeHistory() {
  const wrap = document.getElementById('amprem-notice-history');
  const listEl = document.getElementById('amprem-notice-list');
  if (!wrap || !listEl) return;

  if (!AMPREM_NOTICE_HISTORY.length) {
    wrap.style.display = 'none';
    listEl.innerHTML = '';
    return;
  }

  wrap.style.display = 'block';
  listEl.innerHTML = AMPREM_NOTICE_HISTORY.slice(0, 6).map(item => {
    const isOk = item.status === 'success';
    const badgeText = isOk ? 'BERHASIL' : 'GAGAL';
    const cls = isOk ? 'ok' : 'fail';
    return `
      <div class="notice-hist-item ${cls}">
        <span class="notice-hist-tag ${cls}">${badgeText}</span>
        <span class="notice-hist-text">${item.headline}${item.targetInfo ? ` (${item.targetInfo})` : ''}</span>
        <span class="notice-hist-time">${item.time}</span>
      </div>
    `;
  }).join('');
}

function clearAmpremNotices() {
  AMPREM_NOTICE_HISTORY.length = 0;
  renderAmpremNoticeHistory();
  setAmpremNotice(
    'idle',
    currentLang === 'en' ? 'No AM Premium activation yet' : 'Belum ada proses aktivasi AM Premium',
    currentLang === 'en'
      ? 'Run AM Premium activation above to view real-time success or failure updates here.'
      : 'Jalankan aktivasi AM Premium pada langkah di atas untuk melihat pemberitahuan berhasil atau gagal secara langsung di sini.'
  );
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
}

function toggleGuide(open) {
  const modal = document.getElementById('guide-modal');
  if (!modal) return;
  if (open) modal.classList.add('open');
  else modal.classList.remove('open');
}

function focusStep(step) {
  const card = document.getElementById(`card-step-${step}`);
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function updateStepPills(currentStep) {
  for (let i = 1; i <= 3; i++) {
    const pill = document.getElementById(`step-pill-${i}`);
    if (!pill) continue;
    pill.classList.remove('active', 'done');
    if (i < currentStep) pill.classList.add('done');
    if (i === currentStep) pill.classList.add('active');
  }
}

function validateEmailInput() {
  const input = document.getElementById('email-input');
  const badge = document.getElementById('email-valid-badge');
  const clearBtn = document.getElementById('clear-email-btn');
  if (!input || !badge || !clearBtn) return;

  const val = input.value.trim();
  clearBtn.style.display = val.length > 0 ? 'inline-flex' : 'none';

  if (val.includes('@') && val.includes('.')) {
    badge.textContent = currentLang === 'en' ? 'Valid Email' : 'Email Valid';
    badge.style.color = '#15803d';
  } else {
    badge.textContent = I18N[currentLang].required_badge;
    badge.style.color = '';
  }
}

function clearEmail() {
  const input = document.getElementById('email-input');
  if (!input) return;
  input.value = '';
  validateEmailInput();
  input.focus();
}

async function sendMagicLink() {
  const emailInput = document.getElementById('email-input');
  const btn = document.getElementById('send-btn');
  if (!emailInput || !btn) return;

  const email = emailInput.value.trim();

  if (turnstileEnabled && !turnstileToken) {
    showToast(currentLang === 'en' ? 'Please complete the security Captcha first.' : 'Selesaikan verifikasi keamanan Captcha terlebih dahulu.');
    return;
  }

  if (!email || !email.includes('@')) {
    showToast(currentLang === 'en' ? 'Enter a valid target email address.' : 'Masukkan alamat email target yang valid.');
    emailInput.focus();
    return;
  }

  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span><span>${currentLang === 'en' ? 'Contacting Server...' : 'Mohon Tunggu Sebentar...'}</span>`;

  try {
    const res = await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        turnstileToken
      })
    });
    const data = await res.json();

    if (window.turnstile && turnstileWidgetId !== null) {
      window.turnstile.reset(turnstileWidgetId);
      turnstileToken = null;
    }
    if (data.success) {
      showToast(data.message);
      setAmpremNotice(
        'pending',
        currentLang === 'en' ? 'Magic Link Sent — Awaiting Verification' : 'Magic Link Terkirim — Menunggu Verifikasi',
        currentLang === 'en'
          ? 'Open your email inbox, copy the verification URL, and paste it in Step 02 to finish AM Premium activation.'
          : 'Buka kotak masuk email Anda, salin tautan verifikasi, lalu tempel di Tahap 02 untuk menyelesaikan aktivasi AM Premium.',
        email
      );
      updateStepPills(2);
      const tag1 = document.getElementById('status-tag-1');
      if (tag1) {
        tag1.textContent = currentLang === 'en' ? 'Sent' : 'Terkirim';
        tag1.classList.add('done');
      }
      const linkInput = document.getElementById('link-input');
      if (linkInput) linkInput.focus();
    } else {
      const errMsg = data.message || 'Gagal mengirim Magic Link ke email target.';
      setAmpremNotice(
        'error',
        currentLang === 'en' ? 'AM Premium Failed — Magic Link Error' : 'AM Premium Gagal — Pengiriman Magic Link Gagal',
        errMsg,
        email
      );
      showToast(errMsg);
    }
  } catch (err) {
    const message = currentLang === 'en'
      ? 'Could not reach the API server. The Magic Link has not been confirmed as sent.'
      : 'Server API tidak dapat dihubungi. Pengiriman Magic Link belum dapat dipastikan.';
    setAmpremNotice('error', currentLang === 'en' ? 'Request Failed' : 'Permintaan Gagal', message, email);
    showToast(message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
      <span data-i18n="btn_send_magic">${I18N[currentLang].btn_send_magic}</span>
    `;
  }
}

async function pasteMagicLink() {
  const linkInput = document.getElementById('link-input');
  if (!linkInput) return;
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      linkInput.value = text.trim();
      onLinkInput();
      showToast(currentLang === 'en' ? 'Verification link pasted.' : 'Link verifikasi berhasil ditempel.');
    } else {
      showToast(currentLang === 'en' ? 'Clipboard is empty.' : 'Clipboard kosong. Salin link dari email dulu.');
    }
  } catch (e) {
    showToast(currentLang === 'en' ? 'Tap & hold input field to Paste.' : 'Tekan & tahan kolom input lalu pilih Tempel.');
    linkInput.focus();
  }
}

function onLinkInput() {
  const linkInput = document.getElementById('link-input');
  const verifyBtn = document.getElementById('verify-btn');
  const badge = document.getElementById('link-valid-badge');
  if (!linkInput || !verifyBtn || !badge) return;

  const val = linkInput.value.trim();

  if (val.startsWith('http')) {
    verifyBtn.classList.add('armed');
    badge.textContent = currentLang === 'en' ? 'Link Ready' : 'Link Siap';
    badge.style.color = '#15803d';
  } else {
    verifyBtn.classList.remove('armed');
    badge.textContent = 'URL Firebase';
    badge.style.color = '';
  }
}

async function verifyMagicLink() {
  const linkInput = document.getElementById('link-input');
  const emailInput = document.getElementById('email-input');
  const btn = document.getElementById('verify-btn');
  if (!linkInput || !btn) return;

  const link = linkInput.value.trim();
  const email = (emailInput && emailInput.value.trim()) || 'target@gmail.com';

  if (!link || !link.startsWith('http')) {
    showToast(currentLang === 'en' ? 'Paste a valid Magic Link URL first.' : 'Tempel URL Magic Link yang valid terlebih dahulu.');
    linkInput.focus();
    return;
  }

  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span><span>${currentLang === 'en' ? 'Activating VIP Pro...' : 'Mengaktifkan Lisensi VIP Pro...'}</span>`;
  setAmpremNotice(
    'pending',
    currentLang === 'en' ? 'Verifying AM Premium...' : 'Memverifikasi Aktivasi AM Premium...',
    currentLang === 'en' ? 'Validating your Magic Link token on the server...' : 'Sedang memvalidasi tautan verifikasi Anda di server...',
    email
  );

  try {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        link,
        email
      })
    });
    const data = await res.json();

    if (window.turnstile && turnstileWidgetId !== null) {
      window.turnstile.reset(turnstileWidgetId);
      turnstileToken = null;
    }
    if (data.success) {
      const sig = data.license?.signature || 'XCHILMII-VIP-2026-VERIFIED';
      activateVipUI(email, sig);
      setAmpremNotice(
        'success',
        currentLang === 'en' ? 'AM Premium Activated Successfully' : 'AM Premium Berhasil Diaktifkan',
        currentLang === 'en'
          ? `VIP Pro (1 Year) is now active with License ID: ${sig}.`
          : `Paket VIP Pro (1 Tahun) telah aktif dengan Kode Lisensi: ${sig}.`,
        email
      );
    } else {
      const failMsg = data.message || 'Tautan verifikasi tidak valid atau sudah kedaluwarsa.';
      setAmpremNotice(
        'error',
        currentLang === 'en' ? 'AM Premium Activation Failed' : 'Aktivasi AM Premium Gagal',
        failMsg,
        email
      );
      showToast(failMsg);
    }
  } catch (err) {
    setAmpremNotice(
      'error',
      currentLang === 'en' ? 'AM Premium Activation Failed' : 'Aktivasi AM Premium Gagal',
      currentLang === 'en'
        ? 'Could not reach verification server. Please check your connection and try again.'
        : 'Gagal terhubung ke server verifikasi. Periksa koneksi internet Anda lalu coba lagi.',
      email
    );
    showToast(currentLang === 'en' ? 'Verification failed due to network error.' : 'Aktivasi AM Premium gagal karena gangguan koneksi.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="m9 12 2 2 4-4"/>
      </svg>
      <span data-i18n="btn_verify_vip">${I18N[currentLang].btn_verify_vip}</span>
    `;
  }
}

function activateVipUI(email, sig) {
  updateStepPills(3);
  const pill3 = document.getElementById('step-pill-3');
  if (pill3) pill3.classList.add('done');

  const tag2 = document.getElementById('status-tag-2');
  if (tag2) {
    tag2.textContent = currentLang === 'en' ? 'Verified' : 'Terverifikasi';
    tag2.classList.add('done');
  }

  const receiptEmail = document.getElementById('receipt-email');
  const receiptSig = document.getElementById('receipt-sig');
  const receipt = document.getElementById('vip-receipt');
  if (receiptEmail) receiptEmail.textContent = email;
  if (receiptSig) receiptSig.textContent = sig;
  if (receipt) {
    receipt.style.display = 'block';
    receipt.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  showToast(currentLang === 'en' ? 'VIP Pro 1 Year activated successfully.' : 'Selamat! Akun berhasil diaktifkan ke VIP Pro 1 Tahun.');
  launchConfetti();
}

function copyLicenseReceipt() {
  const email = document.getElementById('receipt-email')?.textContent || '';
  const sig = document.getElementById('receipt-sig')?.textContent || '';
  const text = `ALIGHT MOTION VIP PRO (1 TAHUN)
Email: ${email}
License ID: ${sig}
By: xchilmii importantes`;
  navigator.clipboard?.writeText(text);
  showToast(currentLang === 'en' ? 'VIP receipt copied.' : 'Bukti lisensi VIP berhasil disalin.');
}

function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#ff4d8d', '#ff85b3', '#ffb3d1', '#e11d68', '#ffd1e3'];
  const pieces = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 120,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: 2.5 + Math.random() * 3.5,
    vx: (Math.random() - 0.5) * 2.5,
    rot: Math.random() * 360
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 4;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 110) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ==========================================
// INITIALIZATION & TELEMETRY LOOP
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(currentLang);
  initPanelConfig();

  (async function registerVisitAndStartLive() {
    try {
      await fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: SESSION_ID,
          page: window.location.pathname,
          device: getDeviceSummary()
        })
      });
    } catch (e) {}

    async function pollTelemetry() {
      try {
        await fetch(`/api/status?sid=${encodeURIComponent(SESSION_ID)}`);
      } catch (e) {}
    }

    setTimeout(pollTelemetry, 2000);
    setInterval(pollTelemetry, 10000);
  })();
});

// ==========================================
// KONTROL SEQUENTIAL POP-UP
// ==========================================
function openSmoothPopup(el) {
  if (!el) return;
  el.style.display = 'flex';
  el.classList.remove('is-closing');
  void el.offsetWidth;
  requestAnimationFrame(() => {
    el.classList.add('is-visible');
  });
}

function closeSmoothPopup(el, callback) {
  if (!el) {
    if (callback) callback();
    return;
  }
  el.classList.remove('is-visible');
  el.classList.add('is-closing');
  setTimeout(() => {
    el.style.display = 'none';
    el.classList.remove('is-closing');
    if (callback) callback();
  }, 320);
}

function nextPopup(currentId, nextId) {
  const checkbox = document.getElementById('dontShowAgain');
  if (checkbox && checkbox.checked) {
    sessionStorage.setItem('xchilmii_popups_disabled', 'true');
  }

  const currentEl = document.getElementById(currentId);
  const nextEl = document.getElementById(nextId);

  closeSmoothPopup(currentEl, () => {
    if (nextEl) {
      setTimeout(() => {
        openSmoothPopup(nextEl);
      }, 90);
    }
  });
}

function closeAllPopups() {
  const checkbox = document.getElementById('dontShowAgain');
  if (checkbox && checkbox.checked) {
    sessionStorage.setItem('xchilmii_popups_disabled', 'true');
  }

  document.querySelectorAll('.custom-modal-overlay').forEach(modal => {
    if (modal.style.display !== 'none') {
      closeSmoothPopup(modal);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!sessionStorage.getItem('xchilmii_popups_disabled')) {
    const firstPopup = document.getElementById('popup-wa');
    if (firstPopup) {
      setTimeout(() => {
        openSmoothPopup(firstPopup);
      }, 180);
    }
  }
});

// ==========================================
// BACKGROUND MUSIC CONTROLLER
// ==========================================
let isBgMusicPlaying = false;

function toggleBgMusic() {
  const audio = document.getElementById('bg-audio');
  const btn = document.getElementById('bg-music-btn');
  const iconSvg = document.getElementById('music-icon-svg');
  if (!audio || !btn) return;

  if (isBgMusicPlaying) {
    audio.pause();
    isBgMusicPlaying = false;
    btn.classList.remove('playing');
    iconSvg.innerHTML = `
      <path d="M9 18V5l12-2v13"></path>
      <circle cx="6" cy="18" r="3"></circle>
      <circle cx="18" cy="16" r="3"></circle>
    `;
    showToast(currentLang === 'en' ? 'Background music paused' : 'Musik latar dijeda');
  } else {
    audio.play().then(() => {
      isBgMusicPlaying = true;
      btn.classList.add('playing');
      iconSvg.innerHTML = `
        <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      `;
      showToast(currentLang === 'en' ? 'Playing background music' : 'Memutar musik latar');
    }).catch(() => {
      showToast(currentLang === 'en' ? 'Playback blocked by browser. Tap again.' : 'Pemutaran dicegah browser. Ketuk sekali lagi.');
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('bg-audio');
  const btn = document.getElementById('bg-music-btn');
  const iconSvg = document.getElementById('music-icon-svg');
  if (!audio) return;

  audio.volume = 0.8;
  audio.play().then(() => {
    isBgMusicPlaying = true;
    if (btn) btn.classList.add('playing');
    if (iconSvg) {
      iconSvg.innerHTML = `
        <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      `;
    }
  }).catch(() => {
    const startAudioOnInteract = () => {
      audio.play().then(() => {
        isBgMusicPlaying = true;
        if (btn) btn.classList.add('playing');
        if (iconSvg) {
          iconSvg.innerHTML = `
            <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          `;
        }
        showToast(currentLang === 'en' ? 'Background music started' : 'Musik latar diputar otomatis');
      }).catch(() => {});
      document.removeEventListener('click', startAudioOnInteract);
      document.removeEventListener('touchstart', startAudioOnInteract);
    };
    document.addEventListener('click', startAudioOnInteract);
    document.addEventListener('touchstart', startAudioOnInteract);
  });
});
