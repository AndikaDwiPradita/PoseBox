/**
 * PoseBox shared authentication.
 * Supabase session is the source of truth; localStorage user data is display cache only.
 */
(function () {
  'use strict';
  const AUTH_PATHS = ['/pages/auth/login.html', '/pages/auth/register.html'];
  const isAuthPage = AUTH_PATHS.includes(location.pathname);
  const safeRedirect = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '/index.html';
    try {
      const target = new URL(value, location.origin);
      if (target.origin !== location.origin || target.pathname.startsWith('/pages/auth/')) return '/index.html';
      return target.pathname + target.search + target.hash;
    } catch (_) {
      return '/index.html';
    }
  };
  const getUser = () => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch (_) { return null; } };
  const getDisplayName = user => user ? ([user.first_name,user.last_name].filter(Boolean).join(' ').trim() || user.email?.split('@')[0] || 'User') : 'Guest';
  const getAvatar = user => user?.avatar_url || '/assets/img/default-avatar.svg';
  const getRole = () => { const role = getUser()?.role; return ['free', 'premium', 'professional'].includes(role) ? role : 'free'; };
  const applyTheme = () => {
    const theme = localStorage.getItem('tema') === 'creammaroon' ? 'creammaroon' : 'pink';
    document.body.classList.remove('tema-pink','tema-creammaroon');
    document.body.classList.add('tema-' + theme);
  };
  async function logout(redirectTo) {
    try { await window.supabaseClient.auth.signOut(); }
    catch (error) { console.error('Logout error:', error); }
    localStorage.removeItem('user');
    location.replace(redirectTo || '/pages/auth/login.html');
  }
  function updateUI(user) {
    const authSection = document.getElementById('authSection');
    const userSection = document.getElementById('userSection');
    if (authSection) authSection.style.display = user ? 'none' : 'flex';
    if (userSection) userSection.style.display = user ? 'flex' : 'none';
    if (user) {
      const avatar = document.getElementById('navAvatar'); if (avatar) avatar.src = getAvatar(user);
      const name = document.getElementById('navUserName'); if (name) name.textContent = getDisplayName(user);
    }
    const role = getRole();
    const sideAvatar = document.getElementById('sidebarAvatar'); if (sideAvatar) sideAvatar.src = getAvatar(user);
    const sideName = document.getElementById('sidebarName'); if (sideName) sideName.textContent = getDisplayName(user);
    const sideRole = document.getElementById('sidebarRole'); if (sideRole) sideRole.textContent = role[0].toUpperCase()+role.slice(1);
    const free = document.getElementById('freeMenu'); if (free) free.style.display = role === 'free' ? 'block' : 'none';
    const premium = document.getElementById('premiumMenu'); if (premium) premium.style.display = role === 'free' ? 'none' : 'block';
    const professional = document.getElementById('professionalMenu'); if (professional) professional.style.display = ['professional','premium'].includes(role) ? 'block' : 'none';
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) { logoutBtn.style.display = user ? 'flex' : 'none'; logoutBtn.onclick = e => { e.preventDefault(); if (confirm('Yakin mau logout?')) logout(); }; }
  }
  function initSidebarToggle() {
    const sidebar = document.getElementById('sidebar'), overlay = document.getElementById('sidebarOverlay');
    document.getElementById('hamburgerBtn')?.addEventListener('click', () => { sidebar?.classList.toggle('open'); overlay?.classList.toggle('active'); });
    const close = () => { sidebar?.classList.remove('open'); overlay?.classList.remove('active'); };
    document.getElementById('closeSidebar')?.addEventListener('click', close);
    overlay?.addEventListener('click', close);
  }
  async function initAuthState() {
    try {
      if (!window.supabaseClient?.auth) throw new Error('Supabase client belum berhasil dimuat.');
      const { data, error } = await window.supabaseClient.auth.getSession();
      if (error) throw error;
      let session = data?.session || null;
      if (session?.user) {
        const verified = await window.supabaseClient.auth.getUser();
        if (verified.error || !verified.data?.user) {
          session = null;
        } else {
          session = { ...session, user: verified.data.user };
        }
      }
      if (!session && !isAuthPage) {
        localStorage.removeItem('user');
        const target = location.pathname + location.search + location.hash;
        location.replace('/pages/auth/login.html?redirect=' + encodeURIComponent(target));
        return;
      }
      if (session?.user) {
        let profile = null;
        try {
          const result = await window.supabaseClient.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
          if (!result.error) profile = result.data;
          else console.warn('Profile lookup failed; using auth user:', result.error.message);
        } catch (error) { console.warn('Profile lookup failed:', error); }
        const user = { ...profile, id: session.user.id, email: session.user.email, avatar_url: profile?.avatar_url || '/assets/img/default-avatar.svg', role: ['free', 'premium', 'professional'].includes(profile?.role) ? profile.role : 'free' };
        localStorage.setItem('user', JSON.stringify(user));
        if (isAuthPage) { location.replace(safeRedirect(new URLSearchParams(location.search).get('redirect'))); return; }
        updateUI(user);
      } else {
        localStorage.removeItem('user');
        updateUI(null);
      }
      if (!isAuthPage) { applyTheme(); initSidebarToggle(); }
      document.documentElement.classList.remove('auth-pending');
      document.documentElement.classList.add('auth-ready');
    } catch (error) {
      console.error('Auth initialization failed:', error);
      document.documentElement.classList.remove('auth-pending');
      document.documentElement.classList.add('auth-ready');
      if (!isAuthPage) {
        document.body.innerHTML = '<main style="max-width:560px;margin:12vh auto;padding:24px;font:16px sans-serif"><h2>PoseBox tidak dapat memverifikasi sesi</h2><p>Periksa koneksi internet dan konfigurasi Supabase, lalu muat ulang halaman.</p><a href="/pages/auth/login.html">Kembali ke Login</a></main>';
      } else {
        const message = document.getElementById('authMessage');
        if (message) message.textContent = 'Layanan autentikasi belum dapat dihubungi. Periksa koneksi dan coba muat ulang.';
      }
    }
  }
  window.PBAuth = { getUser, getRole, getDisplayName, getAvatar, applyTheme, logout, initAuthState, ready: null };
  window.PBAuth.ready = initAuthState();
})();