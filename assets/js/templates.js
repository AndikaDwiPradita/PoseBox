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
        { x: 187.5, y: 160, w: 425, h: 550 },
        { x: 187.5, y: 735, w: 425, h: 550 },
        { x: 187.5, y: 1310, w: 425, h: 550 }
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
        { x: 187.5, y: 160, w: 425, h: 550 },
        { x: 187.5, y: 735, w: 425, h: 550 },
        { x: 187.5, y: 1310, w: 425, h: 550 }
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
        { x: 187.5, y: 160, w: 425, h: 550 },
        { x: 187.5, y: 735, w: 425, h: 550 },
        { x: 187.5, y: 1310, w: 425, h: 550 }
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
        { x: 187.5, y: 160, w: 425, h: 550 },
        { x: 187.5, y: 735, w: 425, h: 550 },
        { x: 187.5, y: 1310, w: 425, h: 550 }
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
        { x: 187.5, y: 160, w: 425, h: 550 },
        { x: 187.5, y: 735, w: 425, h: 550 },
        { x: 187.5, y: 1310, w: 425, h: 550 }
      ]
    },
    {
      "id": "template-6",
      "name": "Template 6 (Golden Grid)",
      "thumbnail": "/assets/templates/template-6/thumbnail.png",
      "bgImage": "/assets/templates/template-6/background.png",
      "stickerImage": "/assets/templates/template-6/sticker.png",
      "bgColor": "#fff0c9",
      "textColor": "#7c5a18",
      "canvasWidth": 800,
      "canvasHeight": 1890,
      "maxPhotos": 3,
      "frames": [
        {
          "x": 161,
          "y": 76,
          "w": 478,
          "h": 459
        },
        {
          "x": 161,
          "y": 635,
          "w": 478,
          "h": 458
        },
        {
          "x": 161,
          "y": 1192,
          "w": 478,
          "h": 460
        }
      ]
    },
    {
      "id": "template-7",
      "name": "Template 7 (Green Marble)",
      "thumbnail": "/assets/templates/template-7/thumbnail.png",
      "bgImage": "/assets/templates/template-7/background.png",
      "stickerImage": "/assets/templates/template-7/sticker.png",
      "bgColor": "#f4f7ef",
      "textColor": "#285b2d",
      "canvasWidth": 800,
      "canvasHeight": 1890,
      "maxPhotos": 4,
      "frames": [
        {
          "x": 149,
          "y": 80,
          "w": 511,
          "h": 333,
          "rotation": -1.8
        },
        {
          "x": 140,
          "y": 462,
          "w": 520,
          "h": 332,
          "rotation": 1.6
        },
        {
          "x": 140,
          "y": 842,
          "w": 520,
          "h": 332,
          "rotation": -1.7
        },
        {
          "x": 145,
          "y": 1220,
          "w": 520,
          "h": 334,
          "rotation": 1.8
        }
      ]
    },
    {
      "id": "template-8",
      "name": "Template 8 (Blush)",
      "thumbnail": "/assets/templates/template-8/thumbnail.png",
      "bgImage": "/assets/templates/template-8/background.png",
      "stickerImage": "/assets/templates/template-8/sticker.png",
      "bgColor": "#f8e9e3",
      "textColor": "#795b52",
      "canvasWidth": 800,
      "canvasHeight": 1890,
      "maxPhotos": 3,
      "frames": [
        {
          "x": 168,
          "y": 103,
          "w": 464,
          "h": 482
        },
        {
          "x": 168,
          "y": 636,
          "w": 464,
          "h": 482
        },
        {
          "x": 168,
          "y": 1169,
          "w": 464,
          "h": 482
        }
      ]
    },
    {
      "id": "template-9",
      "name": "Template 9 (Red Plaid)",
      "thumbnail": "/assets/templates/template-9/thumbnail.png",
      "bgImage": "/assets/templates/template-9/background.png",
      "stickerImage": "/assets/templates/template-9/sticker.png",
      "bgColor": "#b51d25",
      "textColor": "#ffffff",
      "canvasWidth": 800,
      "canvasHeight": 1890,
      "maxPhotos": 3,
      "frames": [
        {
          "x": 178,
          "y": 130,
          "w": 444,
          "h": 340
        },
        {
          "x": 178,
          "y": 571,
          "w": 444,
          "h": 340
        },
        {
          "x": 178,
          "y": 1013,
          "w": 444,
          "h": 340
        }
      ]
    },
    {
      "id": "template-10",
      "name": "Template 10 (Christmas)",
      "thumbnail": "/assets/templates/template-10/28.png",
      "bgImage": "/assets/templates/template-10/29.png",
      "stickerImage": "/assets/templates/template-10/30.png",
      "bgColor": "#b20d08",
      "textColor": "#ffffff",
      "canvasWidth": 800,
      "canvasHeight": 1890,
      "maxPhotos": 3,
      "frames": [
        {
          "x": 196,
          "y": 92,
          "w": 408,
          "h": 532
        },
        {
          "x": 196,
          "y": 680,
          "w": 408,
          "h": 531
        },
        {
          "x": 196,
          "y": 1267,
          "w": 408,
          "h": 531
        }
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
