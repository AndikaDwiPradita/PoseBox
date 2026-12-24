document.getElementById('resetPasswordForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const password = document.getElementById('newPassword').value;
  const confirmation = document.getElementById('confirmPassword').value;
  const message = document.getElementById('resetMessage');
  const button = event.currentTarget.querySelector('button[type="submit"]');
  if (password.length < 8) { message.textContent = 'Password minimal 8 karakter.'; return; }
  if (password !== confirmation) { message.textContent = 'Konfirmasi password tidak cocok.'; return; }
  button.disabled = true;
  try {
    const { error } = await window.supabaseClient.auth.updateUser({ password });
    if (error) throw error;
    message.textContent = 'Password berhasil diperbarui. Silakan login kembali.';
    await window.supabaseClient.auth.signOut();
    setTimeout(() => location.replace('/pages/auth/login.html'), 1200);
  } catch (error) {
    message.textContent = 'Gagal memperbarui password: ' + error.message;
    button.disabled = false;
  }
});