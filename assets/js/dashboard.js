/* ============================================================
   dashboard.js - Dashboard data (menggunakan PBAuth)
   ============================================================ */
(function () {
  'use strict';

  function safeParse(json, fallback) {
    try { return JSON.parse(json) || fallback; }
    catch (e) { return fallback; }
  }

  function updateDashboard() {
    const auth = window.PBAuth || {};
    const user = typeof auth.getUser === 'function' ? auth.getUser() : safeParse(localStorage.getItem('user'), null);
    const role = typeof auth.getRole === 'function' ? auth.getRole() : (localStorage.getItem('role') || 'free');
    const displayName = typeof auth.getDisplayName === 'function' ? auth.getDisplayName(user) : (user ? user.name : 'Guest');
    const avatarSrc = typeof auth.getAvatar === 'function' ? auth.getAvatar(user) : '/assets/img/default-avatar.png';

    // ===== Profil =====
    const avatar = document.getElementById('profileAvatar');
    const name = document.getElementById('profileName');
    const email = document.getElementById('profileEmail');
    const badge = document.getElementById('profileBadge');

    if (avatar) avatar.src = avatarSrc;
    if (name) name.innerText = displayName;
    if (email) email.innerText = (user && user.email) || 'guest@posebox.com';
    if (badge) {
      badge.innerText = role.charAt(0).toUpperCase() + role.slice(1);
      badge.className = 'badge badge-' + role;
    }

    // ===== Statistik (dari localStorage) =====
    const strips = safeParse(localStorage.getItem('savedStrips'), []);
    const totalStrips = strips.length;
    const totalPhotos = strips.reduce((sum, strip) => {
      const count = Number(strip?.photoCount ?? strip?.photos?.length ?? 1);
      return sum + (Number.isFinite(count) && count > 0 ? count : 1);
    }, 0);

    const totalStripsEl = document.getElementById('totalStrips');
    const totalPhotosEl = document.getElementById('totalPhotos');
    if (totalStripsEl) totalStripsEl.innerText = totalStrips;
    if (totalPhotosEl) totalPhotosEl.innerText = totalPhotos;

    const favTemplate = localStorage.getItem('favTemplate') || 'Pink';
    const favTemplateEl = document.getElementById('favTemplate');
    if (favTemplateEl) favTemplateEl.innerText = favTemplate;

    // ===== Aktivitas =====
    const activityList = document.getElementById('activityList');
    if (activityList) {
      const activities = safeParse(localStorage.getItem('activities'), []);
      if (activities.length === 0) {
        activityList.innerHTML = '<p style="color:#999;text-align:center;padding:12px 0;">Belum ada aktivitas</p>';
      } else {
        activityList.replaceChildren();
        activities.forEach(act => {
          const item = document.createElement('div');
          item.className = 'activity-item';
          const icon = document.createElement('div');
          icon.className = 'icon';
          icon.textContent = act.icon || '📸';
          const label = document.createElement('div');
          label.className = 'text';
          label.textContent = act.text || 'Membuat strip baru';
          const time = document.createElement('div');
          time.className = 'time';
          time.textContent = act.time || 'Baru saja';
          item.append(icon, label, time);
          activityList.appendChild(item);
        });
      }
    }
  }

  function init() {
    updateDashboard();
    // Update sidebar/navbar via shared auth
    const auth = window.PBAuth || {};
    if (typeof auth.updateSidebarUI === 'function') auth.updateSidebarUI();
    if (typeof auth.updateNavbarUI === 'function') auth.updateNavbarUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.updateDashboard = updateDashboard;
})();
