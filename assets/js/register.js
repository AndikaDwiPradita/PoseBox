(function () {
  const form = document.getElementById('registerForm');
  const message = document.getElementById('registerMessage') || form?.querySelector('.message');
  const submit = form?.querySelector('button[type="submit"]');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const fullName = form.querySelector('#registerFullName, #fullName').value.trim();
    const email = form.querySelector('#registerEmail, #email').value.trim();
    const password = form.querySelector('#registerPassword, #password').value;
    const confirm = form.querySelector('#confirmPassword').value;
    if (password.length < 8) { message.textContent = 'Password minimal 8 karakter.'; return; }
    if (password !== confirm) { message.textContent = 'Konfirmasi password tidak sama.'; return; }
    submit.disabled = true; submit.textContent = 'Membuat akun…'; message.textContent = '';
    try {
      const { data, error } = await window.supabaseClient.auth.signUp({
        email, password, options: { data: { full_name: fullName, first_name: fullName } }
      });
      if (error) throw error;
      if (data.session) {
        message.textContent = 'Akun berhasil dibuat. Mengalihkan…';
        location.replace('/photobooth.html');
      } else {
        message.textContent = 'Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu login.';
        submit.disabled = false; submit.textContent = 'Buat akun';
        form.reset();
      }
    } catch (error) {
      message.textContent = error.message || 'Pendaftaran gagal. Silakan coba lagi.';
      submit.disabled = false; submit.textContent = 'Buat akun';
    }
  });
})();