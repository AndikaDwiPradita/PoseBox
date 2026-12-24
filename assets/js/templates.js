/**
 * templates.js - Template loader
 * Memuat template default dari /template-list.json + tiap template.json,
 * lalu digabung dengan custom templates dari localStorage.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'customTemplates';

  // Fallback bila fetch gagal (mis. dibuka lewat file://)
    const FALLBACK_TEMPLATES = [
    {
      id: 'template-1', name: 'Template 1 (Pink)',
      thumbnail: '/assets/templates/template-1/thumbnail.png',
      bgImage: '/assets/templates/template-1/background.png',
      stickerImage: '/assets/templates/template-1/sticker.png',
      bgColor: '#ffe4ec', textColor: '#b34180',
      canvasWidth: 800, canvasHeight: 1890, maxPhotos: 3,
      frames: [
        { x: 187.5, y: 175, w: 425, h: 550 },
        { x: 187.5, y: 750, w: 425, h: 550 },
        { x: 187.5, y: 1325, w: 425, h: 550 }
      ]
    },
    {
      id: 'template-2', name: 'Template 2 (Dark)',
      thumbnail: '/assets/templates/template-2/thumbnail.png',
      bgImage: '/assets/templates/template-2/background.png',
      stickerImage: '/assets/templates/template-2/sticker.png',
      bgColor: '#1a1a2e', textColor: '#eee',
      canvasWidth: 800, canvasHeight: 1890, maxPhotos: 3,
      frames: [
        { x: 187.5, y: 175, w: 425, h: 550 },
        { x: 187.5, y: 750, w: 425, h: 550 },
        { x: 187.5, y: 1325, w: 425, h: 550 }
      ]
    },
    {
      id: 'template-3', name: 'Template 3 (Retro)',
      thumbnail: '/assets/templates/template-3/thumbnail.png',
      bgImage: '/assets/templates/template-3/background.png',
      stickerImage: '/assets/templates/template-3/sticker.png',
      bgColor: '#f4e1c1', textColor: '#6b3e1f',
      canvasWidth: 800, canvasHeight: 1890, maxPhotos: 3,
      frames: [
        { x: 187.5, y: 175, w: 425, h: 550 },
        { x: 187.5, y: 750, w: 425, h: 550 },
        { x: 187.5, y: 1325, w: 425, h: 550 }
      ]
    },
    {
      id: 'template-4', name: 'Template 4 (Minimal)',
      thumbnail: '/assets/templates/template-4/thumbnail.png',
      bgImage: '/assets/templates/template-4/background.png',
      stickerImage: '/assets/templates/template-4/sticker.png',
      bgColor: '#ffffff', textColor: '#222',
      canvasWidth: 800, canvasHeight: 1890, maxPhotos: 3,
      frames: [
        { x: 187.5, y: 175, w: 425, h: 550 },
        { x: 187.5, y: 750, w: 425, h: 550 },
        { x: 187.5, y: 1325, w: 425, h: 550 }
      ]
    },
    {
      id: 'template-5', name: 'Template 5 (Canva Gradient)',
      thumbnail: '/assets/templates/template-5/thumbnail.png',
      bgImage: '/assets/templates/template-5/background.png',
      stickerImage: '/assets/templates/template-5/sticker.png',
      bgColor: '#fdebf7', textColor: '#2d3436',
      canvasWidth: 800, canvasHeight: 1890, maxPhotos: 3,
      frames: [
        { x: 187.5, y: 175, w: 425, h: 550 },
        { x: 187.5, y: 750, w: 425, h: 550 },
        { x: 187.5, y: 1325, w: 425, h: 550 }
      ]
    }
  ];

  let defaultTemplates = [];
  let loaded = false;

  async function fetchJSON(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`);
    return res.json();
  }

  async function loadDefaultTemplates() {
    if (loaded) return defaultTemplates;
    try {
      const ids = await fetchJSON('/template-list.json');
      if (!Array.isArray(ids)) throw new Error('template-list.json harus berupa array.');
      const fallbackById = new Map(FALLBACK_TEMPLATES.map(template => [template.id, template]));
      const results = await Promise.all(
        ids.filter(id => typeof id === 'string' && id.trim()).map(async (id) => {
          try {
            const template = await fetchJSON(`/assets/templates/${id}/template.json`);
            if (!template || typeof template !== 'object' || !Array.isArray(template.frames)) {
              throw new Error('Struktur template tidak valid.');
            }
            return template;
          } catch (e) {
            console.warn(`Gagal memuat template ${id}, menggunakan fallback jika tersedia:`, e.message);
            return fallbackById.get(id) || null;
          }
        })
      );
      const valid = results.filter(Boolean);
      defaultTemplates = valid.length > 0 ? valid : FALLBACK_TEMPLATES.slice();
    } catch (e) {
      console.warn('Gagal memuat template-list.json, pakai fallback:', e.message);
      defaultTemplates = FALLBACK_TEMPLATES.slice();
    }
    loaded = true;
    return defaultTemplates;
  }

  function getCustomTemplates() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function getAllTemplates() {
    return [...defaultTemplates, ...getCustomTemplates()];
  }

  function getTemplate(id) {
    return getAllTemplates().find(t => t.id === id) || null;
  }

  window.PBTemplates = {
    STORAGE_KEY,
    loadDefaultTemplates,
    getCustomTemplates,
    getAllTemplates,
    getTemplate,
    get isLoaded() { return loaded; }
  };
})();
