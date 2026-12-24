/**
 * auth.js - Shared auth & UI state (Supabase Auth version)
 * Dipakai di semua halaman agar tidak ada duplikasi logika.
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    tema: 'tema',
    customTemplates: 'customTemplates',
    savedStrips: 'savedStrips',
    activities: 'activities'
  };

  // Get user from localStorage (populated via session recovery)
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch (e) {
      return null;
    }
  }

  // Check if user is logged in
  function isLoggedIn() {
    return !!getUser();
  }

  // Get user role (default free since profiles table has no role column)
  function getRole() {
    const user = getUser();
    return user && user.role ? user.role : 'free';
  }

  // Logout function - signs out from Supabase
  async function logout(redirectTo) {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) {
      console.error('Logout error:', error.message);
    }
    localStorage.removeItem('user');
    window.location.href = redirectTo || '/index.html';
  }

  // Get display name from user
  function getDisplayName(user) {
    if (!user) return 'Guest';
    const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    if (full) return full;
    if (user.first_name) return user.first_name;
    return user.email ? user.email.split('@')[0] : 'User';
  }

  // Get avatar URL
  function getAvatar(user) {
    if (user && user.avatar_url) return user.avatar_url;
    return '/assets/img/default-avatar.png';
  }

  // Apply saved theme
  function applyTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.tema) || 'pink';
    document.body.classList.remove('tema-pink', 'tema-creammaroon');
    document.body.classList.add(saved === 'creammaroon' ? 'tema-creammaroon' : 'tema-pink');
  }

  // Update navbar UI based on auth state
  function updateNavbarUI() {
    const user = getUser();
    const loggedIn = isLoggedIn();

    const authSection = document.getElementById('authSection');
    const userSection = document.getElementById('userSection');
    const navAvatar = document.getElementById('navAvatar');
    const navUserName = document.getElementById('navUserName');

    if (authSection) authSection.style.display = loggedIn ? 'none' : 'flex';
    if (userSection) userSection.style.display = loggedIn ? 'flex' : 'none';

    if (loggedIn) {
      if (navAvatar) navAvatar.src = getAvatar(user);
      if (navUserName) navUserName.textContent = getDisplayName(user);
    }
  }

  // Update sidebar UI
  function updateSidebarUI() {
    const user = getUser();
    const loggedIn = isLoggedIn();
    const role = getRole();

    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarName = document.getElementById('sidebarName');
    const sidebarRole = document.getElementById('sidebarRole');
    const freeMenu = document.getElementById('freeMenu');
    const premiumMenu = document.getElementById('premiumMenu');
    const professionalMenu = document.getElementById('professionalMenu');

    if (sidebarAvatar) sidebarAvatar.src = getAvatar(user);
    if (sidebarName) sidebarName.textContent = getDisplayName(user);

    if (sidebarRole) {
      const label = role.charAt(0).toUpperCase() + role.slice(1);
      sidebarRole.textContent = label;
      sidebarRole.className = 'role-badge ' + (role !== 'free' ? role : '');
    }

    // Menu visibility based on role
    if (freeMenu) {
      freeMenu.style.display = (role === 'free') ? 'block' : 'none';
    }
    if (premiumMenu) {
      // premium features visible to premium/professional (and keep visible by default for demo)
      premiumMenu.style.display = (role === 'premium' || role === 'professional') ? 'block' : 'none';
    }
    if (professionalMenu) {
      professionalMenu.style.display = role === 'professional' ? 'block' : 'none';
    }

    // Logout link behavior
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.onclick = function (e) {
        e.preventDefault();
        if (confirm('Yakin mau logout?')) logout('/index.html');
      };
      // hide logout for guests
      logoutBtn.style.display = loggedIn ? 'flex' : 'none';
    }
  }

  function initSidebarToggle() {
    const hamburger = document.getElementById('hamburgerBtn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('closeSidebar');

    if (hamburger && sidebar && overlay) {
      hamburger.addEventListener('click', function () {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
      });
    }
    if (closeBtn && sidebar && overlay) {
      closeBtn.addEventListener('click', function () {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
      });
    }
    if (overlay && sidebar) {
      overlay.addEventListener('click', function () {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
      });
    }
  }

  function checkAuth() {
    const path = window.location.pathname;
    const isAuthPage = path.includes('/pages/auth/login.html') || path.includes('/pages/auth/register.html');
    if (!isLoggedIn() && !isAuthPage) {
      // Ambil URL yang dimaksud, dan tambahkan parameter redirect
      const currentPath = window.location.pathname + window.location.search;
      window.location.href = '/pages/auth/login.html?redirect=' + encodeURIComponent(currentPath);
    }
  }

  function initGlobalUI() {
    applyTheme();
    initSidebarToggle();
    updateNavbarUI();
    updateSidebarUI();
  }

  // Initialize auth state from Supabase session
  async function initAuthState() {
    try {
      if (!window.supabaseClient?.auth) {
        console.error('Supabase client belum tersedia.');
        initGlobalUI();
        checkAuth();
        return;
      }

      const { data, error } = await window.supabaseClient.auth.getSession();
      if (error) throw error;
      const session = data?.session;

      if (session?.user) {
        let profile = null;
        try {
          const result = await window.supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();
          if (result.error) console.warn('Gagal memuat profil:', result.error.message);
          profile = result.data || null;
        } catch (profileError) {
          console.warn('Gagal memuat profil:', profileError);
        }

        const user = {
          ...(profile || {}),
          id: session.user.id,
          email: session.user.email,
          avatar_url: profile?.avatar_url || '/assets/img/default-avatar.png',
          role: profile?.role || 'free'
        };
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        localStorage.removeItem('user');
      }

      // Only redirect after Supabase has restored the persisted session.
      initGlobalUI();
      checkAuth();
    } catch (error) {
      console.error('Gagal memulihkan sesi Supabase:', error);
      localStorage.removeItem('user');
      initGlobalUI();
      checkAuth();
    }
  }

  // Set user in localStorage and update UI (called after login/register)
  function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
    initGlobalUI();
  }

  // Expose to global for inline handlers / other scripts
  window.PBAuth = {
    STORAGE_KEYS,
    getUser,
    isLoggedIn,
    getRole,
    logout,
    getDisplayName,
    getAvatar,
    applyTheme,
    updateNavbarUI,
    updateSidebarUI,
    initSidebarToggle,
    initGlobalUI,
    initAuthState,
    setUser
  };

  // Auto initialize auth state saat DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthState);
  } else {
    initAuthState();
  }
})();