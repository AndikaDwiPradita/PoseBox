(function () {
  'use strict';

  const W = 800;
  const H = 1890;
  const frames = [
    { x: 112, y: 250, w: 576, h: 430 },
    { x: 112, y: 760, w: 576, h: 430 },
    { x: 112, y: 1270, w: 576, h: 430 }
  ];

  const presets = [
    {
      id: 'christmas-evergreen',
      name: 'Merry Christmas',
      bgColor: '#0d382b',
      textColor: '#f8e6b8',
      accent: '#c83e37',
      frame: '#d9ad55',
      secondary: '#f4e8c9',
      title: 'MERRY CHRISTMAS',
      subtitle: 'JOY • LOVE • PEACE',
      style: 'evergreen',
      footer: 'A LITTLE CHRISTMAS MAGIC'
    },
    {
      id: 'christmas-gingerbread',
      name: 'Holiday Cheer',
      bgColor: '#fff2df',
      textColor: '#a8322b',
      accent: '#d64a3e',
      frame: '#b83b32',
      secondary: '#7c4a2e',
      title: 'HOLIDAY CHEER',
      subtitle: 'SWEET MOMENTS TOGETHER',
      style: 'gingerbread',
      footer: 'MADE OF SWEET MEMORIES'
    },
    {
      id: 'christmas-winter',
      name: 'Winter Magic',
      bgColor: '#dceeff',
      textColor: '#315f91',
      accent: '#6b9bc8',
      frame: '#5487b7',
      secondary: '#ffffff',
      title: 'WINTER MAGIC',
      subtitle: 'LET IT SNOW',
      style: 'winter',
      footer: 'WISHING YOU A SNOWY DAY'
    },
    {
      id: 'christmas-vintage',
      name: "Season's Greetings",
      bgColor: '#f3e6c9',
      textColor: '#31513c',
      accent: '#a53a31',
      frame: '#426044',
      secondary: '#b68b4d',
      title: "SEASON'S GREETINGS",
      subtitle: 'POSTCARD FROM CHRISTMAS',
      style: 'vintage',
      footer: 'LOVE • PEACE • HAPPINESS'
    },
    {
      id: 'christmas-sweet',
      name: 'Sweet Holidays',
      bgColor: '#ffe3ec',
      textColor: '#b43e59',
      accent: '#e45b72',
      frame: '#d94d68',
      secondary: '#fff7f0',
      title: 'SWEET HOLIDAYS',
      subtitle: 'HAVE A JOLLY LITTLE CHRISTMAS',
      style: 'sweet',
      footer: 'CAPTURE YOUR HAPPY MOMENTS'
    }
  ];

  function esc(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
    })[char]);
  }

  function stars(color, count, offset) {
    return Array.from({ length: count }, (_, i) => {
      const x = i % 2 === 0
        ? 48 + ((i * 17 + offset) % 48)
        : 704 + ((i * 19 + offset) % 48);
      const y = 230 + ((i * 193 + offset * 3) % 1480);
      const size = 10 + (i % 3) * 5;
      return '<text x="' + x + '" y="' + y + '" fill="' + color +
        '" font-size="' + size + '" opacity=".9">✦</text>';
    }).join('');
  }

  function evergreen(t) {
    return '<path d="M0 0H800V28H0Z M0 0V1890H28V0Z M772 0H800V1890H772Z" fill="' + t.accent + '" opacity=".95"/>' +
      '<path d="M0 0H800" stroke="' + t.frame + '" stroke-width="18"/>' +
      '<path d="M35 220 Q90 145 145 220 M655 220 Q710 145 765 220" fill="none" stroke="#4f8a5d" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M330 40 Q400 125 470 40" fill="none" stroke="' + t.accent + '" stroke-width="26" stroke-linecap="round"/>' +
      '<circle cx="400" cy="105" r="17" fill="' + t.frame + '"/>' +
      '<g fill="' + t.accent + '"><circle cx="75" cy="1800" r="18"/><circle cx="112" cy="1820" r="15"/><circle cx="720" cy="1800" r="18"/></g>' +
      '<g fill="' + t.frame + '"><path d="M52 1760l18-30 18 30z"/><path d="M690 1760l18-30 18 30z"/></g>';
  }

  function gingerbread(t) {
    return '<path d="M0 0H800V34H0Z" fill="' + t.accent + '"/>' +
      '<path d="M0 35 Q50 80 100 35 T200 35 T300 35 T400 35 T500 35 T600 35 T700 35 T800 35" fill="none" stroke="#fffaf0" stroke-width="22"/>' +
      '<path d="M30 220V1700 M770 220V1700" stroke="' + t.accent + '" stroke-width="12" stroke-dasharray="22 18"/>' +
      '<g fill="' + t.secondary + '" stroke="#fff8ed" stroke-width="5"><circle cx="68" cy="720" r="27"/><circle cx="732" cy="1210" r="27"/></g>' +
      '<g fill="none" stroke="' + t.accent + '" stroke-width="12" stroke-linecap="round"><path d="M60 820q-30 35 0 70t0 70"/><path d="M740 430q30 35 0 70t0 70"/></g>' +
      '<g fill="' + t.frame + '"><path d="M350 1780l50-48 50 48v50H350z"/><path d="M335 1780l65-62 65 62" fill="none" stroke="' + t.secondary + '" stroke-width="12"/></g>';
  }

  function winter(t) {
    return '<rect x="18" y="18" width="764" height="1854" rx="34" fill="none" stroke="' + t.secondary + '" stroke-width="12"/>' +
      '<rect x="38" y="38" width="724" height="1814" rx="26" fill="none" stroke="' + t.frame + '" stroke-width="5" stroke-dasharray="8 14"/>' +
      '<g fill="' + t.secondary + '" opacity=".95"><path d="M60 1780l90-120 75 120z"/><path d="M580 1780l100-150 100 150z"/><path d="M115 1780l75-90 65 90z"/></g>' +
      '<g fill="' + t.frame + '"><circle cx="75" cy="180" r="12"/><circle cx="725" cy="180" r="12"/><circle cx="75" cy="1730" r="12"/><circle cx="725" cy="1730" r="12"/></g>';
  }

  function vintage(t) {
    return '<rect x="22" y="22" width="756" height="1846" rx="8" fill="none" stroke="' + t.frame + '" stroke-width="10"/>' +
      '<rect x="42" y="42" width="716" height="1806" rx="4" fill="none" stroke="' + t.secondary + '" stroke-width="3" stroke-dasharray="5 9"/>' +
      '<rect x="55" y="65" width="125" height="120" fill="#fff7e6" stroke="' + t.accent + '" stroke-width="5"/>' +
      '<path d="M75 155l40-70 42 70z" fill="' + t.frame + '"/><path d="M115 85v70" stroke="' + t.secondary + '" stroke-width="7"/>' +
      '<g fill="' + t.accent + '" stroke="' + t.secondary + '" stroke-width="5"><circle cx="82" cy="500" r="28"/><circle cx="718" cy="970" r="28"/><circle cx="82" cy="1450" r="28"/></g>' +
      '<path d="M300 1780h200" stroke="' + t.frame + '" stroke-width="5" stroke-dasharray="10 8"/>';
  }

  function sweet(t) {
    return '<rect x="18" y="18" width="764" height="1854" rx="54" fill="none" stroke="' + t.secondary + '" stroke-width="18"/>' +
      '<rect x="35" y="35" width="730" height="1820" rx="42" fill="none" stroke="' + t.frame + '" stroke-width="7" stroke-dasharray="18 12"/>' +
      '<g fill="' + t.accent + '"><path d="M75 195c-35-30-80 18 0 75 80-57 35-105 0-75z"/><path d="M725 195c-35-30-80 18 0 75 80-57 35-105 0-75z"/></g>' +
      '<g fill="none" stroke="' + t.frame + '" stroke-width="14" stroke-linecap="round"><path d="M58 560q-35 38 0 76t0 76"/><path d="M742 1050q35 38 0 76t0 76"/></g>' +
      '<g fill="' + t.secondary + '" stroke="' + t.accent + '" stroke-width="5"><circle cx="85" cy="1780" r="34"/><circle cx="715" cy="1780" r="34"/></g>';
  }

  function makeSvg(t, includeBackground) {
    const frameMarkup = frames.map((f, i) =>
      '<rect x="' + f.x + '" y="' + f.y + '" width="' + f.w + '" height="' + f.h +
      '" rx="22" fill="' + (includeBackground ? '#fffaf0' : 'none') +
      '" stroke="' + t.frame + '" stroke-width="12"/>' +
      '<rect x="' + (f.x + 12) + '" y="' + (f.y + 12) + '" width="' + (f.w - 24) +
      '" height="' + (f.h - 24) + '" rx="14" fill="none" stroke="' + t.secondary +
      '" stroke-width="3" opacity=".9"/>'
    ).join('');

    const motif = ({
      evergreen, gingerbread, winter, vintage, sweet
    })[t.style](t);

    const background = includeBackground
      ? '<rect width="800" height="1890" fill="' + t.bgColor + '"/>'
      : '';

    return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1890" viewBox="0 0 800 1890">' +
      background + motif + stars(t.secondary, 28, t.style.length * 17) +
      '<text x="400" y="142" text-anchor="middle" font-family="Georgia,serif" font-size="62" font-weight="bold" letter-spacing="2" fill="' + t.textColor + '">' + esc(t.title) + '</text>' +
      '<text x="400" y="195" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" letter-spacing="5" fill="' + t.textColor + '">' + esc(t.subtitle) + '</text>' +
      frameMarkup +
      '<text x="400" y="1815" text-anchor="middle" font-family="Georgia,serif" font-size="25" letter-spacing="3" fill="' + t.textColor + '">' + esc(t.footer) + '</text>' +
      '<text x="400" y="1855" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" letter-spacing="5" fill="' + t.textColor + '">POSEBOX • CHRISTMAS EDITION</text>' +
      '</svg>';
  }

  function dataUri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const defaults = presets.map(t => ({
    ...t,
    canvasWidth: W,
    canvasHeight: H,
    maxPhotos: 3,
    frames: frames.map(frame => ({ ...frame })),
    stickerImage: dataUri(makeSvg(t, false)),
    thumbnail: dataUri(makeSvg(t, true))
  }));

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