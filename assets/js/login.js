/** PoseBox email/password login and password recovery. */
const usernameRef = document.getElementById('username');
const passwordRef = document.getElementById('password');
const eyeL = document.querySelector('.eyeball-l');
const eyeR = document.querySelector('.eyeball-r');
const handL = document.querySelector('.hand-l');
const handR = document.querySelector('.hand-r');

function normalLoginEyes() {
  if (eyeL) eyeL.style.cssText = 'left:0.6em; top:0.6em;';
  if (eyeR) eyeR.style.cssText = 'right:0.6em; top:0.6em;';
}
function normalLoginHands() {
  if (handL) handL.style.cssText = 'height:2.81em; top:8.4em; left:7.5em; transform:rotate(0deg);';
  if (handR) handR.style.cssText = 'height:2.81em; top:8.4em; right:7.5em; transform:rotate(0deg);';
}
usernameRef?.addEventListener('focus', () => {
  if (eyeL) eyeL.style.cssText = 'left:0.75em; top:1.12em;';
  if (eyeR) eyeR.style.cssText = 'right:0.75em; top:1.12em;';
  normalLoginHands();
});
passwordRef?.addEventListener('focus', () => {
  if (handL) handL.style.cssText = 'height:6.56em; top:3.87em; left:11.75em; transform:rotate(-155deg);';
  if (handR) handR.style.cssText = 'height:6.56em; top:3.87em; right:11.75em; transform:rotate(155deg);';
  normalLoginEyes();
});
document.addEventListener('click', (event) => {
  if (event.target !== usernameRef && event.target !== passwordRef) {
    normalLoginEyes(); normalLoginHands();
  }
});

document.getElementById('loginForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = (usernameRef?.value || '').trim().toLowerCase();
  const password = passwordRef?.value || '';
  if (!email || !password) return alert('Email dan password wajib diisi.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert('Masukkan alamat email yang valid.');

  const captchaToken = window.PBCaptcha?.getToken();
  if (!captchaToken) return alert('Selesaikan verifikasi keamanan terlebih dahulu.');
  const button = event.currentTarget.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  try {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({ email, password, options: { captchaToken } });
    if (error) throw error;
    await window.PBAuth.loadCurrentUser(data.user);
    const requested = new URLSearchParams(location.search).get('redirect') || '/index.html';
    const safeTarget = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/index.html';
    location.replace(safeTarget);
  } catch (error) {
    alert('Login gagal: ' + error.message);
  } finally {
    window.PBCaptcha?.reset();
    if (button) button.disabled = false;
  }
});

document.getElementById('registerLink')?.addEventListener('click', (event) => {
  event.preventDefault(); location.href = '/pages/auth/register.html';
});

document.getElementById('forgotPassword')?.addEventListener('click', async (event) => {
  event.preventDefault();
  const email = (usernameRef?.value || '').trim().toLowerCase();
  if (!email) return alert('Isi email terlebih dahulu, lalu klik Forgot Password.');
  const captchaToken = window.PBCaptcha?.getToken();
  if (!captchaToken) return alert('Selesaikan verifikasi keamanan terlebih dahulu.');
  const link = event.currentTarget;
  link.setAttribute('aria-disabled', 'true');
  try {
    const { error } = await window.supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + '/pages/auth/reset-password.html',
      captchaToken
    });
    if (error) throw error;
    alert('Link reset password telah dikirim jika email tersebut terdaftar.');
  } catch (error) {
    alert('Gagal mengirim link reset password: ' + error.message);
  } finally {
    window.PBCaptcha?.reset();
    link.removeAttribute('aria-disabled');
  }
});