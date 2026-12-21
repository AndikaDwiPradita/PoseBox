(function () {
  'use strict';
  const defaults = [{
    id: 'classic-3',
    name: 'Classic Photo Strip',
    canvasWidth: 800,
    canvasHeight: 1890,
    maxPhotos: 3,
    bgColor: '#fff7fa',
    textColor: '#8b3d60',
    frames: [
      { x: 100, y: 150, w: 600, h: 470 },
      { x: 100, y: 680, w: 600, h: 470 },
      { x: 100, y: 1210, w: 600, h: 470 }
    ]
  }];
  let templates = [];
  window.PBTemplates = {
    async loadDefaultTemplates() {
      templates = defaults.slice();
      return templates.slice();
    },
    getAllTemplates() {
      return templates.slice();
    },
    getTemplate(id) {
      return templates.find(item => item.id === id) || null;
    }
  };
})();
