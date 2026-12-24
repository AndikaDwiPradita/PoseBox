/** Shared PoseBox authentication state backed by Supabase Auth. */
(function () {
  'use strict';

  const STORAGE_KEYS = { tema: 'tema', customTemplates: 'customTemplates', savedStrips: 'savedStrips', activities: 'activities' };
  let currentUser = null;

  function getUser() { return currentUser; }
  function isLoggedIn() { return !!currentUser; }
  function getRole() { return 'free'; }
  function getDisplayName(user) {
    if (!user) return 'Guest';
    return user.display_name || user.full_name || user.email?.split('@')[0] || 'User';
  }
  function getAvatar(user) { return user?.avatar_url || '/assets/img/default-avatar.png'; }

  async function logout(redirectTo) {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) throw error;
    currentUser = null;
    localStorage.removeItem('user');
    window.location.replace(redirectTo || '/pages/auth/login.html');
  }

  function applyTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.tema) || 'pink';
    document.body.classList.remove('tema-pink', 'tema-creammaroon');
    document.body.classList.add(saved === 'creammaroon' ? 'tema-creammaroon' : 'tema-pink');
  }

  function updateNavbarUI() {
    const loggedIn = isLoggedIn();
    const authSection = document.getElementById('authSection');
    const userSection = document.getElementById('userSection');
    const navAvatar = document.getElementById('navAvatar');
    const navUserName = document.getElementById('navUserName');
    if (authSection) authSection.style.display = loggedIn ? 'none' : 'flex';
    if (userSection) userSection.style.display = loggedIn ? 'flex' : 'none';
    if (loggedIn) {
      if (navAvatar) navAvatar.src = getAvatar(currentUser);
      if (navUserName) navUserName.textContent = getDisplayName(currentUser);
    }
  }

  function updateSidebarUI() {
    const loggedIn = isLoggedIn();
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarName = document.getElementById('sidebarName');
    const sidebarRole = document.getElementById('sidebarRole');
    const freeMenu = document.getElementById('freeMenu');
    const premiumMenu = document.getElementById('premiumMenu');
    if (sidebarAvatar) sidebarAvatar.src = getAvatar(currentUser);
    if (sidebarName) sidebarName.textContent = getDisplayName(currentUser);
    if (sidebarRole) sidebarRole.textContent = 'Free';
    if (freeMenu) freeMenu.style.display = loggedIn ? 'block' : 'none';
    if (premiumMenu) premiumMenu.style.display = 'none';

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.style.display = loggedIn ? 'flex' : 'none';
      logoutBtn.onclick = async (event) => {
        event.preventDefault();
        if (confirm('Yakin mau logout?')) {
          try { await logout('/pages/auth/login.html'); }
          catch (error) { alert('Logout gagal: ' + error.message); }
        }
      };
    }
  }

  function initSidebarToggle() {
    const hamburger = document.getElementById('hamburgerBtn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('closeSidebar');
    if (hamburger && sidebar && overlay) hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open'); overlay.classList.toggle('active');
    });
    if (closeBtn && sidebar && overlay) closeBtn.addEventListener('click', () => {
      sidebar.classList.remove('open'); overlay.classList.remove('active');
    });
    if (overlay && sidebar) overlay.addEventListener('click', () => {
      sidebar.classList.remove('open'); overlay.classList.remove('active');
    });
  }

  function initGlobalUI() {
    applyTheme(); initSidebarToggle(); updateNavbarUI(); updateSidebarUI();
  }

  async function loadCurrentUser(sessionUser) {
    if (!sessionUser) {
      currentUser = null;
      localStorage.removeItem('user');
      return null;
    }
    const { data: profile, error } = await window.supabaseClient
      .from('profiles').select('id, display_name, avatar_url').eq('id', sessionUser.id).maybeSingle();
    if (error) console.warn('Gagal memuat profil PoseBox:', error.message);
    currentUser = {
      id: sessionUser.id,
      email: sessionUser.email,
      display_name: profile?.display_name || sessionUser.user_metadata?.display_name || sessionUser.email?.split('@')[0] || 'User',
      avatar_url: profile?.avatar_url || '/assets/img/default-avatar.png',
      role: 'free'
    };
    localStorage.setItem('user', JSON.stringify(currentUser));
    return currentUser;
  }

  async function initAuthState() {
    try {
      const { data, error } = await window.supabaseClient.auth.getSession();
      if (error) throw error;
      await loadCurrentUser(data.session?.user || null);
      initGlobalUI();
      const path = window.location.pathname;
      const isAuthPage = path.includes('/pages/auth/');
      if (!currentUser && !isAuthPage) {
        const target = path + window.location.search;
        window.location.replace('/pages/auth/login.html?redirect=' + encodeURIComponent(target));
      }
      if (currentUser && (path.endsWith('/pages/auth/login.html') || path.endsWith('/pages/auth/register.html'))) {
        window.location.replace('/index.html');
      }
    } catch (error) {
      console.error('Gagal memulihkan sesi PoseBox:', error);
      currentUser = null;
      localStorage.removeItem('user');
      initGlobalUI();
      if (!window.location.pathname.includes('/pages/auth/')) {
        window.location.replace('/pages/auth/login.html');
      }
    }
  }

  window.supabaseClient?.auth.onAuthStateChange((_event, session) => {
    // Keep local UI state in sync; avoid awaiting Supabase calls inside this callback.
    if (!session?.user) {
      currentUser = null;
      localStorage.removeItem('user');
    }
  });

  window.PBAuth = {
    STORAGE_KEYS, getUser, isLoggedIn, getRole, logout, getDisplayName, getAvatar,
    applyTheme, updateNavbarUI, updateSidebarUI, initSidebarToggle, initGlobalUI,
    initAuthState, loadCurrentUser
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAuthState);
  else initAuthState();
})();