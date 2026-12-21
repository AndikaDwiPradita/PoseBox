/**
 * register.js - Native Supabase Auth Registration
 * Menggunakan window.supabaseClient.auth.signUp() dengan metadata first_name & last_name
 * yang diisi otomatis ke tabel profiles oleh trigger handle_new_user.
 */

// Pisahkan nama lengkap menjadi first_name dan last_name
function splitFullName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0] || '';
  const last = parts.length > 1 ? parts.slice(1).join(' ') : null;
  return { first_name: first, last_name: last };
}

async function registerUser(name, email, password) {
  try {
    const { first_name, last_name } = splitFullName(name);

    // 1. Supabase Auth Sign Up (trigger handle_new_user mengisi profiles)
    const { data, error } = await window.supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          first_name: first_name,
          last_name: last_name,
        }
      }
    });

    if (error) throw error;

    if (data.user) {
      alert('Registrasi berhasil! Silakan login.');
      window.location.href = '/pages/auth/login.html';
    }
  } catch (error) {
    alert('Registrasi Gagal: ' + error.message);
    console.error('Error:', error);
  }
}

document.getElementById("registerForm")?.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const passwordConfirmation = document.getElementById("password_confirmation").value;

  if (!name || !email || !password) {
    alert("Semua field harus diisi!");
    return;
  }

  if (password !== passwordConfirmation) {
    alert("Password dan konfirmasi password tidak sama!");
    return;
  }

  if (password.length < 6) {
    alert("Password minimal 6 karakter!");
    return;
  }

  registerUser(name, email, password);
});

// Panda Animation logic
let nameRef = document.getElementById("name");
let emailRef = document.getElementById("email");
let passwordRef = document.getElementById("password");
let passwordConfRef = document.getElementById("password_confirmation");
let eyeL = document.querySelector(".eyeball-l");
let eyeR = document.querySelector(".eyeball-r");
let handL = document.querySelector(".hand-l");
let handR = document.querySelector(".hand-r");

let normalEyeStyle = () => {
  if (eyeL) eyeL.style.cssText = `left:0.6em; top: 0.6em;`;
  if (eyeR) eyeR.style.cssText = `right:0.6em; top:0.6em;`;
};

let normalHandStyle = () => {
  if (handL) handL.style.cssText = ``;
  if (handR) handR.style.cssText = ``;
};

[nameRef, emailRef].forEach(ref => {
  ref?.addEventListener("focus", () => {
    if (eyeL) eyeL.style.cssText = `left: 0.75em; top: 1.12em;`;
    if (eyeR) eyeR.style.cssText = `right: 0.75em; top: 1.12em;`;
    normalHandStyle();
  });
});

[passwordRef, passwordConfRef].forEach(ref => {
  ref?.addEventListener("focus", () => {
    if (handL) handL.style.cssText = `height: 6.56em; top: 3.87em; left: 11.75em; transform: rotate(-155deg);`;
    if (handR) handR.style.cssText = `height: 6.56em; top: 3.87em; right: 11.75em; transform: rotate(155deg);`;
    normalEyeStyle();
  });
});

document.addEventListener("click", (e) => {
  let clickedElem = e.target;
  if (![nameRef, emailRef, passwordRef, passwordConfRef].includes(clickedElem)) {
    normalEyeStyle();
    normalHandStyle();
  }
});
