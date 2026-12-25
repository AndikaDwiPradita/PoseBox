/**
 * profile.js - Halaman profil (Supabase Auth)
 * - Cek session Supabase
 * - Tampilkan & edit profil
 * - Ganti avatar lewat tombol kamera
 */
(async () => {
  if (typeof window.supabaseClient === 'undefined') {
    alert('Supabase client belum siap. Arahkan ke login.');
    window.location.href = '/pages/auth/login.html';
    return;
  }

  // Redirect helper: bawa kembali ke halaman ini jika login dulu
  const params = new URLSearchParams(window.location.search);
  const intendedRedirect = params.get('redirect') || '/pages/profile/profile.html';

  // Cek session
  const { data: sessionData, error: sessionError } = await window.supabaseClient.auth.getSession();
  const session = sessionData?.session;
  if (sessionError || !session) {
    window.location.href = '/pages/auth/login.html?redirect=' + encodeURIComponent(intendedRedirect);
    return;
  }

  const user = session.user;

  // Ambil profil dari tabel profiles
  let profile = null;
  try {
    const { data, error } = await window.supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    if (!error) profile = data;
  } catch (e) {
    console.warn('Gagal memuat profil:', e);
  }

  // Elemen form
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const avatarImg = document.getElementById('avatarPreview');
  const avatarInput = document.getElementById('avatarInput');
  const avatarUploadBtn = document.getElementById('avatarUploadBtn');
  const messageDiv = document.getElementById('message');
  const form = document.getElementById('profileForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const deleteAvatarBtn = document.getElementById('deleteAvatarBtn');

  function showMessage(msg, type = 'success') {
    if (!messageDiv) return;
    messageDiv.textContent = msg;
    messageDiv.className = 'message ' + type;
    setTimeout(() => { messageDiv.className = 'message'; }, 3500);
  }

  function getDisplayAvatar() {
    return (profile && profile.avatar_url) ? profile.avatar_url : '/assets/img/default-avatar.png';
  }

  function loadForm() {
    const first = profile?.first_name || '';
    const last = profile?.last_name || '';
    if (nameInput) nameInput.value = (first + ' ' + last).trim();
    if (emailInput) emailInput.value = user.email || '';
    if (avatarImg) avatarImg.src = getDisplayAvatar();
  }
  loadForm();

  // Simpan ke localStorage agar navbar/UI lain ikut update
  function syncLocalUser(overrides = {}) {
    const existing = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
    const merged = {
      id: user.id,
      email: user.email,
      avatar_url: getDisplayAvatar(),
      role: profile?.role || 'free',
      first_name: profile?.first_name || '',
      last_name: profile?.last_name || '',
      ...existing,
      ...overrides
    };
    localStorage.setItem('user', JSON.stringify(merged));
    if (window.PBAuth && typeof window.PBAuth.setUser === 'function') {
      // setUser akan update UI + localStorage
      window.PBAuth.setUser(merged);
    }
    return merged;
  }

  // Pastikan localStorage sinkron saat halaman dibuka
  syncLocalUser({
    id: user.id,
    email: user.email,
    avatar_url: getDisplayAvatar(),
    role: profile?.role || 'free',
    first_name: profile?.first_name || '',
    last_name: profile?.last_name || ''
  });

  // ---- Ganti avatar (tombol kamera) ----
  avatarUploadBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    avatarInput?.click();
  });
  // Klik foto juga boleh
  avatarImg?.addEventListener('click', () => avatarInput?.click());

  avatarInput?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      alert('Format file tidak didukung. Gunakan JPEG, PNG, atau WEBP.');
      avatarInput.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB.');
      avatarInput.value = '';
      return;
    }

    // Tampilkan preview dulu
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;

      // Coba upload ke Supabase Storage bucket 'avatars'
      let publicUrl = null;
      try {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `${user.id}/avatar-${Date.now()}.${ext}`;
        const { error: uploadError } = await window.supabaseClient.storage
          .from('avatars')
          .upload(path, file, { cacheControl: '3600', upsert: true });

        if (!uploadError) {
          const { data: pub } = window.supabaseClient.storage.from('avatars').getPublicUrl(path);
          publicUrl = pub?.publicUrl || null;
        } else {
          console.warn('Upload storage gagal, fallback ke base64:', uploadError.message);
        }
      } catch (err) {
        console.warn('Storage tidak tersedia, fallback ke base64:', err);
      }

      // Jika storage gagal, simpan sebagai data URL (base64) agar tetap berfungsi
      const avatarUrlToSave = publicUrl || dataUrl;

      const { error: dbErr } = await window.supabaseClient
        .from('profiles')
        .update({ avatar_url: avatarUrlToSave, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (dbErr) {
        alert('Gagal menyimpan foto profil: ' + dbErr.message);
        return;
      }

      // Update state lokal
      profile = { ...(profile || {}), avatar_url: avatarUrlToSave };
      if (avatarImg) avatarImg.src = avatarUrlToSave;
      syncLocalUser({ avatar_url: avatarUrlToSave });
      showMessage('Foto profil berhasil diperbarui!');
      avatarInput.value = '';
    };
    reader.readAsDataURL(file);
  });

  // ---- Hapus avatar ----
  deleteAvatarBtn?.addEventListener('click', async () => {
    if (!confirm('Hapus foto profil dan gunakan avatar default?')) return;
    const defaultUrl = '/assets/img/default-avatar.png';
    const { error } = await window.supabaseClient
      .from('profiles')
      .update({ avatar_url: defaultUrl, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (error) {
      alert('Gagal menghapus foto: ' + error.message);
      return;
    }
    profile = { ...(profile || {}), avatar_url: defaultUrl };
    if (avatarImg) avatarImg.src = defaultUrl;
    syncLocalUser({ avatar_url: defaultUrl });
    showMessage('Foto profil dihapus.');
  });

  // ---- Simpan profil ----
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rawName = (document.getElementById('name')?.value || '').trim();
    const email = (document.getElementById('email')?.value || '').trim();
    const newPassword = (document.getElementById('password')?.value || '').trim();
    const confirmPassword = (document.getElementById('password_confirmation')?.value || '').trim();

    if (!rawName) {
      showMessage('Nama tidak boleh kosong.', 'error');
      return;
    }
    if (newPassword || confirmPassword) {
      if (newPassword.length < 6) {
        showMessage('Password minimal 6 karakter.', 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        showMessage('Konfirmasi password tidak sama.', 'error');
        return;
      }
    }

    const nameParts = rawName.split(/\s+/);
    const first_name = nameParts[0] || '';
    const last_name = nameParts.slice(1).join(' ');

    // Update profiles table
    const { error: updProfileErr } = await window.supabaseClient
      .from('profiles')
      .update({ first_name, last_name, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    if (updProfileErr) {
      alert('Gagal update profil: ' + updProfileErr.message);
      return;
    }

    // Update email jika berubah
    if (email && email !== user.email) {
      const { error: emailErr } = await window.supabaseClient.auth.updateUser({ email });
      if (emailErr) {
        showMessage('Profil tersimpan, tapi email gagal diubah: ' + emailErr.message, 'error');
        // tetap lanjut sinkronisasi nama
      }
    }

    // Update password jika diisi
    if (newPassword) {
      const { error: passErr } = await window.supabaseClient.auth.updateUser({ password: newPassword });
      if (passErr) {
        showMessage('Profil tersimpan, tapi password gagal diubah: ' + passErr.message, 'error');
      } else {
        // kosongkan field password
        const p1 = document.getElementById('password');
        const p2 = document.getElementById('password_confirmation');
        if (p1) p1.value = '';
        if (p2) p2.value = '';
      }
    }

    // Sinkronkan state lokal
    profile = { ...(profile || {}), first_name, last_name };
    syncLocalUser({ first_name, last_name, email: email || user.email });

    showMessage('Profil berhasil diperbarui!');
  });

  // ---- Logout ----
  logoutBtn?.addEventListener('click', async () => {
    if (!confirm('Yakin mau logout?')) return;
    await window.supabaseClient.auth.signOut();
    localStorage.removeItem('user');
    window.location.href = '/pages/auth/login.html';
  });
})();
