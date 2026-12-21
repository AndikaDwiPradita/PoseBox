/**
 * login.js - Native Supabase Auth Login
 */

let usernameRef = document.getElementById("username");
let passwordRef = document.getElementById("password");
let eyeL = document.querySelector(".eyeball-l");
let eyeR = document.querySelector(".eyeball-r");
let handL = document.querySelector(".hand-l");
let handR = document.querySelector(".hand-r");

let normalEyeStyle = () => {
  if (eyeL) eyeL.style.cssText = `left:0.6em; top: 0.6em;`;
  if (eyeR) eyeR.style.cssText = `right:0.6em; top:0.6em;`;
};

let normalHandStyle = () => {
  if (handL) handL.style.cssText = `height: 2.81em; top:8.4em; left:7.5em; transform: rotate(0deg);`;
  if (handR) handR.style.cssText = `height: 2.81em; top: 8.4em; right: 7.5em; transform: rotate(0deg)`;
};

usernameRef?.addEventListener("focus", () => {
  if (eyeL) eyeL.style.cssText = `left: 0.75em; top: 1.12em;`;
  if (eyeR) eyeR.style.cssText = `right: 0.75em; top: 1.12em;`;
  normalHandStyle();
});

passwordRef?.addEventListener("focus", () => {
  if (handL) handL.style.cssText = `height: 6.56em; top: 3.87em; left: 11.75em; transform: rotate(-155deg);`;
  if (handR) handR.style.cssText = `height: 6.56em; top: 3.87em; right: 11.75em; transform: rotate(155deg);`;
  normalEyeStyle();
});

document.addEventListener("click", (e) => {
  let clickedElem = e.target;
  if (clickedElem != usernameRef && clickedElem != passwordRef) {
    normalEyeStyle();
    normalHandStyle();
  }
});

async function loginUser(email, password) {
  try {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) throw error;

    if (data.session && data.user) {
      // Ambil profile dari database
      const { data: profile } = await window.supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      const userObj = {
        id: data.user.id,
        email: data.user.email,
        avatar_url: '/assets/img/default-avatar.png',
        role: profile?.role || 'free',
        ...profile
      };

      if (window.PBAuth && window.PBAuth.setUser) {
        window.PBAuth.setUser(userObj);
      } else {
        localStorage.setItem('user', JSON.stringify(userObj));
      }

      alert('Login berhasil!');
      // Ambil redirect URL dari parameter URL, default ke /index.html
      const urlParams = new URLSearchParams(window.location.search);
      const redirectUrl = urlParams.get('redirect') || '/index.html';
      window.location.href = redirectUrl;
    }
  } catch (error) {
    alert('Login Gagal: ' + error.message);
    console.error('Login error:', error);
  }
}

document.getElementById("loginForm")?.addEventListener("submit", function (event) {
  event.preventDefault();
  const identifier = (document.getElementById("username")?.value || '').trim();
  const password = (document.getElementById("password")?.value || '').trim();
  
  if (!identifier || !password) {
    return alert("Isi semua field!");
  }

  // Jika user memasukkan nama/username (bukan email), kita bisa coba query atau langsung error. 
  // Tapi standar Supabase Auth menggunakan email. Kita beri tahu jika bukan format email.
  loginUser(identifier, password);
});

document.getElementById("registerLink")?.addEventListener("click", (e) => {
  e.preventDefault();
  window.location.href = '/pages/auth/register.html';
});

document.getElementById("forgotPassword")?.addEventListener("click", (e) => {
  e.preventDefault();
  alert("Fitur reset password menggunakan email Supabase.");
});