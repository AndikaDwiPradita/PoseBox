/** PoseBox account registration with Supabase email confirmation. */
document.getElementById('registerForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const confirmation = document.getElementById('password_confirmation').value;
  if (!name || !email || !password || !confirmation) return alert('Semua field wajib diisi.');
  if (document.getElementById('website')?.value) return;
  if (password.length < 8) return alert('Password minimal 8 karakter.');
  if (password !== confirmation) return alert('Konfirmasi password tidak cocok.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert('Masukkan alamat email yang valid.');

  const captchaToken = window.PBCaptcha?.getToken();
  if (!captchaToken) return alert('Selesaikan verifikasi keamanan terlebih dahulu.');
  const captchaToken = window.PBCaptcha?.getToken();
  if (!captchaToken) return alert('Selesaikan verifikasi keamanan terlebih dahulu.');
  const button = event.currentTarget.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  try {
    const { data, error } = await window.supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        captchaToken,
        emailRedirectTo: location.origin + '/pages/auth/login.html'
      }
    });
    if (error) throw error;
    if (data.session) {
      await window.PBAuth.loadCurrentUser(data.user);
      alert('Akun PoseBox berhasil dibuat.');
      location.replace('/index.html');
    } else {
      alert('Pendaftaran berhasil. Silakan cek email untuk verifikasi akun PoseBox sebelum login.');
      location.replace('/pages/auth/login.html');
    }
  } catch (error) {
    alert('Registrasi gagal: ' + error.message);
  } finally {
    window.PBCaptcha?.reset();
    if (button) button.disabled = false;
  }
});

// Panda character interaction.
const nameRef = document.getElementById('name');
const emailRef = document.getElementById('email');
const passwordRef = document.getElementById('password');
const passwordConfRef = document.getElementById('password_confirmation');
const regEyeL = document.querySelector('.eyeball-l');
const regEyeR = document.querySelector('.eyeball-r');
const regHandL = document.querySelector('.hand-l');
const regHandR = document.querySelector('.hand-r');
function normalRegEyes() {
  if (regEyeL) regEyeL.style.cssText = 'left:0.6em; top:0.6em;';
  if (regEyeR) regEyeR.style.cssText = 'right:0.6em; top:0.6em;';
}
function normalRegHands() {
  if (regHandL) regHandL.style.cssText = '';
  if (regHandR) regHandR.style.cssText = '';
}
[nameRef, emailRef].forEach((field) => field?.addEventListener('focus', () => {
  if (regEyeL) regEyeL.style.cssText = 'left:0.75em; top:1.12em;';
  if (regEyeR) regEyeR.style.cssText = 'right:0.75em; top:1.12em;';
  normalRegHands();
}));
[passwordRef, passwordConfRef].forEach((field) => field?.addEventListener('focus', () => {
  if (regHandL) regHandL.style.cssText = 'height:6.56em; top:3.87em; left:11.75em; transform:rotate(-155deg);';
  if (regHandR) regHandR.style.cssText = 'height:6.56em; top:3.87em; right:11.75em; transform:rotate(155deg);';
  normalRegEyes();
}));
document.addEventListener('click', (event) => {
  if (![nameRef, emailRef, passwordRef, passwordConfRef].includes(event.target)) {
    normalRegEyes(); normalRegHands();
  }
});