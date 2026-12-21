(function () {
  const form = document.getElementById('loginForm');
  const message = document.getElementById('loginMessage') || form?.querySelector('.message');
  const submit = form?.querySelector('button[type="submit"]');
  const params = new URLSearchParams(location.search);
  const redirect = params.get('redirect');
  const safeRedirect = (() => { try { const target = new URL(redirect || '/index.html', location.origin); return target.origin === location.origin && !target.pathname.startsWith('/pages/auth/') ? target.pathname + target.search + target.hash : '/index.html'; } catch (_) { return '/index.html'; } })();
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const email = form.querySelector('#loginEmail, #email').value.trim();
    const password = form.querySelector('#loginPassword, #password').value;
    if (!email || !password) { message.textContent = 'Email dan password wajib diisi.'; return; }
    submit.disabled = true; submit.textContent = 'Memproses…'; message.textContent = '';
    try {
      const { data, error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data?.session) throw new Error('Sesi login tidak berhasil dibuat.');
      message.textContent = 'Login berhasil. Mengalihkan…';
      location.replace(safeRedirect);
    } catch (error) {
      message.textContent = error.message || 'Login gagal. Silakan coba lagi.';
      submit.disabled = false; submit.textContent = 'Masuk';
    }
  });
})();