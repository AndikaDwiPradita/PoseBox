/** Shared Cloudflare Turnstile integration for PoseBox Auth. */
(function () {
  'use strict';
  const SITE_KEY = '0x4AAAAAAHAxwdQCtqi4XAea';
  let widgetId = null;
  let token = null;

  function render() {
    const target = document.getElementById('turnstile-container');
    if (!target || widgetId !== null || !window.turnstile) return;
    widgetId = window.turnstile.render(target, {
      sitekey: SITE_KEY,
      theme: 'auto',
      callback: (value) => { token = value; },
      'expired-callback': () => { token = null; },
      'error-callback': () => { token = null; }
    });
  }

  window.PBCaptcha = {
    getToken: () => token,
    reset: () => {
      token = null;
      if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);
    }
  };

  function waitForTurnstile() {
    if (window.turnstile) render();
    else window.setTimeout(waitForTurnstile, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitForTurnstile, { once: true });
  else waitForTurnstile();
})();
