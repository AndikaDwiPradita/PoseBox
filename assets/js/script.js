/* ============================================================
   POSEBOX - SCRIPT UTAMA
   Modul: kamera, timer, filter, tema, template, strip, download
   ============================================================ */
(function () {
  'use strict';

  // ============================================================
  // 0. DATA & STATE
  // ============================================================
  let stream = null;
  let currentMode = 'user';
  let selectedTimer = 3;
  let isTakingPhoto = false;
  let selectedTemplateId = null;
  let photos = [];

  const video = document.getElementById('video');
  let cameraStartButton = null;
  const resultCanvas = document.getElementById('resultCanvas');
  const previewOverlay = document.getElementById('previewOverlay');
  const photoSlots = document.getElementById('photoSlots');
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  const countdownEl = document.getElementById('countdown');
  const templateGrid = document.getElementById('templateGrid');
  const uploadAreaLabel = uploadArea ? uploadArea.querySelector('span') : null;

  function getTemplatesAPI() {
    return window.PBTemplates || {
      loadDefaultTemplates: async () => [],
      getAllTemplates: () => [],
      getTemplate: () => null
    };
  }

  function getAuthAPI() {
    return window.PBAuth || {};
  }

  // ============================================================
  // 1. KAMERA
  // ============================================================
  function setupCameraRetryButton() {
    if (cameraStartButton || !video) return;
    const cameraBox = video.closest('.kamera');
    if (!cameraBox) return;
    cameraStartButton = document.createElement('button');
    cameraStartButton.type = 'button';
    cameraStartButton.textContent = 'Aktifkan Kamera';
    cameraStartButton.style.cssText = 'position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 18px;border:0;border-radius:24px;background:#b34180;color:#fff;font-weight:700;cursor:pointer;display:none;';
    cameraStartButton.addEventListener('click', () => bukaKamera(currentMode));
    cameraBox.appendChild(cameraStartButton);
  }

  async function bukaKamera(mode) {
    if (!video) return;
    setupCameraRetryButton();
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const message = 'Kamera memerlukan HTTPS dan browser yang mendukung akses kamera.';
      if (cameraStartButton) { cameraStartButton.style.display = 'block'; cameraStartButton.textContent = 'Coba Aktifkan Kamera'; }
      showNotice(message);
      return;
    }
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode } },
        audio: false
      });
      video.setAttribute('playsinline', '');
      video.muted = true;
      video.autoplay = true;
      video.srcObject = stream;
      await video.play();
      if (cameraStartButton) cameraStartButton.style.display = 'none';
      applyMirror();
    } catch (err) {
      console.warn('Kamera tidak tersedia:', err.name, err.message);
      if (cameraStartButton) {
        cameraStartButton.style.display = 'block';
        cameraStartButton.textContent = 'Ketuk untuk membuka kamera';
      }
      showNotice('Kamera gagal dibuka (' + (err.name || 'Error') + '): ' + err.message);
    }
  }

  function gantiKamera() {
    currentMode = currentMode === 'user' ? 'environment' : 'user';
    bukaKamera(currentMode);
  }

  function applyMirror() {
    if (!video) return;
    video.style.transform = currentMode === 'user' ? 'scaleX(-1)' : 'scaleX(1)';
  }

  function showNotice(msg) {
    if (!previewOverlay) return;
    const previous = previewOverlay.innerHTML;
    previewOverlay.innerHTML = `<p>${msg}</p>`;
    previewOverlay.style.display = 'flex';
    setTimeout(() => {
      previewOverlay.innerHTML = previous;
      if (resultCanvas && resultCanvas.classList.contains('active')) {
        previewOverlay.style.display = 'none';
      }
    }, 3000);
  }

  // ============================================================
  // 2. TIMER & SETTINGS
  // ============================================================
  function setActiveButton(id) {
    document.querySelectorAll('.timer button').forEach(btn => btn.classList.remove('active'));
    const btn = document.getElementById(id);
    if (btn) btn.classList.add('active');
  }

  function initTimer() {
    const map = { s3: 3, s5: 5, s10: 10 };
    Object.keys(map).forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          selectedTimer = map[id];
          setActiveButton(id);
        });
      }
    });
    setActiveButton('s3');
  }

  let flashEnabled = true;
  let soundEnabled = true;
  const settingsPopup = document.getElementById('settingsPopup');
  const flashToggle = document.getElementById('flashToggle');
  const soundToggle = document.getElementById('soundToggle');

  function settings() {
    if (settingsPopup) settingsPopup.style.display = 'flex';
  }

  if (flashToggle) flashToggle.addEventListener('change', () => { flashEnabled = flashToggle.checked; });
  if (soundToggle) soundToggle.addEventListener('change', () => { soundEnabled = soundToggle.checked; });

  // ============================================================
  // 3. FILTER & TEMA
  // ============================================================
  function openFilterPopup() {
    const popup = document.getElementById('filterPopup');
    if (popup) popup.style.display = 'flex';
  }

  function setFilter(filter) {
    if (video) video.style.filter = filter || 'none';
    const popup = document.getElementById('filterPopup');
    if (popup) popup.style.display = 'none';
  }

  function openTemaPopup() {
    const popup = document.getElementById('temaPopup');
    if (popup) popup.style.display = 'flex';
  }

  function pilihTema(tema) {
    const auth = getAuthAPI();
    localStorage.setItem('tema', tema === 'creammaroon' ? 'creammaroon' : 'pink');
    if (typeof auth.applyTheme === 'function') auth.applyTheme();
    else {
      document.body.classList.remove('tema-pink', 'tema-creammaroon');
      document.body.classList.add(tema === 'creammaroon' ? 'tema-creammaroon' : 'tema-pink');
    }
    const popup = document.getElementById('temaPopup');
    if (popup) popup.style.display = 'none';
  }

  // ============================================================
  // 4. HELPER GAMBAR
  // ============================================================
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Gagal memuat: ${src}`));
      img.src = src;
    });
  }

  function drawBackground(ctx, template, W, H) {
    ctx.clearRect(0, 0, W, H);
    if (template.bgImage) {
      return loadImage(template.bgImage)
        .then(img => ctx.drawImage(img, 0, 0, W, H))
        .catch(() => {
          ctx.fillStyle = template.bgColor || '#ffffff';
          ctx.fillRect(0, 0, W, H);
        });
    }
    ctx.fillStyle = template.bgColor || '#ffffff';
    ctx.fillRect(0, 0, W, H);
    return Promise.resolve();
  }

  function drawFooter(ctx, template, W, H) {
    const today = new Date().toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    ctx.font = "italic 16px 'Poppins', sans-serif";
    ctx.fillStyle = template.textColor || '#333';
    ctx.textAlign = 'center';
    ctx.fillText(`dicapture • ${today}`, W / 2, H - 35);
  }

  function drawSticker(ctx, template, W, H) {
    if (!template.stickerImage) return Promise.resolve();
    return loadImage(template.stickerImage)
      .then(img => ctx.drawImage(img, 0, 0, W, H))
      .catch(() => {});
  }

  function frameOpacity(frame) {
    const o = Number(frame && frame.opacity);
    return Number.isFinite(o) ? Math.max(0.1, Math.min(1, o / 100)) : 1;
  }

  function frameTransform(ctx, frame) {
    const rot = Number(frame && frame.rotation) || 0;
    ctx.translate(frame.x + frame.w / 2, frame.y + frame.h / 2);
    ctx.rotate(rot * Math.PI / 180);
  }

  function buildFramePath(ctx, frame) {
    const shape = (frame && frame.shape) || 'rectangle';
    const hw = frame.w / 2;
    const hh = frame.h / 2;
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.arc(0, 0, Math.min(hw, hh), 0, Math.PI * 2);
    } else if (shape === 'rounded') {
      const r = Math.min(Math.max(Number(frame.radius) || 20, 0) / 100, 0.5) * Math.min(frame.w, frame.h);
      ctx.moveTo(-hw + r, -hh);
      ctx.arcTo(hw, -hh, hw, hh, r);
      ctx.arcTo(hw, hh, -hw, hh, r);
      ctx.arcTo(-hw, hh, -hw, -hh, r);
      ctx.arcTo(-hw, -hh, hw, -hh, r);
      ctx.closePath();
    } else {
      ctx.rect(-hw, -hh, frame.w, frame.h);
    }
  }

  // ============================================================
  // 5. RENDER CANVAS
  // ============================================================
  async function renderTemplateOnly() {
    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(selectedTemplateId);
    if (!template || !resultCanvas) return;

    const W = template.canvasWidth || 800;
    const H = template.canvasHeight || 1890;
    resultCanvas.width = W;
    resultCanvas.height = H;
    const ctx = resultCanvas.getContext('2d');

    await drawBackground(ctx, template, W, H);

    ctx.fillStyle = template.textColor || '#333';
    ctx.font = "bold 44px 'Poppins', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('PoseBox', W / 2, 70);

    const frames = Array.isArray(template.frames) ? template.frames : [];
    frames.forEach((frame, i) => {
      ctx.save();
      ctx.globalAlpha = frameOpacity(frame);
      frameTransform(ctx, frame);
      buildFramePath(ctx, frame);

      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.font = '20px Poppins';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`📷 Slot ${i + 1}`, 0, 0);
      ctx.restore();
    });

    await drawSticker(ctx, template, W, H);
    drawFooter(ctx, template, W, H);

    resultCanvas.classList.add('active');
    if (previewOverlay) previewOverlay.style.display = 'none';
  }

  async function buatStrip() {
    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(selectedTemplateId);
    if (!template || !resultCanvas) return;

    const W = template.canvasWidth || 800;
    const H = template.canvasHeight || 1890;
    resultCanvas.width = W;
    resultCanvas.height = H;
    const ctx = resultCanvas.getContext('2d');

    await drawBackground(ctx, template, W, H);

    const frames = Array.isArray(template.frames) ? template.frames : [];
    for (let i = 0; i < frames.length && i < photos.length; i++) {
      const frame = frames[i];
      const img = new Image();
      img.src = photos[i];
      await new Promise(resolve => {
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          const scale = Math.max(frame.w / w, frame.h / h);
          w *= scale;
          h *= scale;

          ctx.save();
          ctx.globalAlpha = frameOpacity(frame);
          frameTransform(ctx, frame);

          // Bingkai putih di belakang foto (mengikuti bentuk & rotasi frame)
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.15)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#fff';
          buildFramePath(ctx, frame);
          ctx.fill();
          ctx.restore();

          // Foto di-clip sesuai bentuk frame, ditempatkan di tengah frame
          buildFramePath(ctx, frame);
          ctx.clip();
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = frameOpacity(frame);
          ctx.font = "bold 20px 'Poppins'";
          ctx.fillStyle = template.textColor || '#333';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(`${i + 1}`, frame.x + 15, frame.y + 35);
          ctx.restore();
          resolve();
        };
        img.onerror = () => resolve();
      });
    }

    await drawSticker(ctx, template, W, H);
    drawFooter(ctx, template, W, H);

    resultCanvas.classList.add('active');
    if (previewOverlay) previewOverlay.style.display = 'none';
  }

  function refreshCanvas() {
    if (photos.length > 0) buatStrip();
    else renderTemplateOnly();
  }

  // ============================================================
  // 6. FOTO SLOTS
  // ============================================================
  function renderSlots() {
    if (!photoSlots) return;
    photoSlots.innerHTML = '';
    photos.forEach((src, i) => {
      const div = document.createElement('div');
      div.className = 'slot-item';
      div.innerHTML = `
        <img src="${src}" alt="Foto ${i + 1}">
        <span class="slot-index">${i + 1}</span>
        <button class="slot-remove" data-index="${i}" aria-label="Hapus foto ${i + 1}">✕</button>
      `;
      const removeBtn = div.querySelector('.slot-remove');
      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          removePhoto(i);
        });
      }
      photoSlots.appendChild(div);
    });
  }

  function removePhoto(index) {
    if (index < 0 || index >= photos.length) return;
    photos.splice(index, 1);
    renderSlots();
    refreshCanvas();
  }

  function addPhoto(imageData) {
    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(selectedTemplateId);
    const maxPhotos = Math.max(1, (template && (Number(template.maxPhotos) || (template.frames || []).length)) || 3);
    if (photos.length >= maxPhotos) {
      alert(`Maksimal ${maxPhotos} foto!`);
      return;
    }
    photos.push(imageData);
    renderSlots();
    refreshCanvas();
  }

  function clearPhotos() {
    if (photos.length === 0) return;
    if (!confirm('Hapus semua foto?')) return;
    photos = [];
    renderSlots();
    refreshCanvas();
  }

  // ============================================================
  // 7. UPLOAD (klik + drag & drop)
  // ============================================================
  function processFiles(fileList) {
    const valid = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
    if (valid.length === 0) return;

    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(selectedTemplateId);
    const maxPhotos = Math.max(1, (template && (Number(template.maxPhotos) || (template.frames || []).length)) || 3);
    const remaining = maxPhotos - photos.length;

    if (remaining <= 0) {
      alert(`Maksimal ${maxPhotos} foto!`);
      return;
    }

    const filesToAdd = valid.slice(0, remaining);
    if (valid.length > remaining) {
      alert(`Hanya ${remaining} foto yang bisa ditambahkan.`);
    }

    filesToAdd.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => addPhoto(e.target.result);
      reader.onerror = () => showNotice('Gagal membaca file: ' + file.name);
      reader.readAsDataURL(file);
    });
  }

  function initUpload() {
    if (uploadArea && fileInput) {
      uploadArea.addEventListener('click', () => fileInput.click());
      uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
      });
      uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
      });
      uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        processFiles(e.dataTransfer && e.dataTransfer.files);
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        processFiles(e.target.files);
        fileInput.value = '';
      });
    }
  }

  // ============================================================
  // 8. TEMPLATE POPUP
  // ============================================================
  function selectTemplate(id) {
    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(id);
    if (!template) return;
    selectedTemplateId = id;
    const nameEl = document.getElementById('selectedTemplateName');
    if (nameEl) nameEl.textContent = template.name;
    const popup = document.getElementById('templatePopup');
    if (popup) popup.style.display = 'none';
    refreshCanvas();
  }

  function openTemplatePopup() {
    const popup = document.getElementById('templatePopup');
    if (!popup || !templateGrid) return;
    templateGrid.innerHTML = '';
    const templates = getTemplatesAPI().getAllTemplates();

    templates.forEach(tpl => {
      const item = document.createElement('div');
      item.className = 'template-item';
      if (selectedTemplateId === tpl.id) item.classList.add('selected');

      const thumb = document.createElement('img');
      thumb.loading = 'lazy';
      thumb.src = tpl.thumbnail || tpl.bgImage || '';
      thumb.alt = tpl.name;
      thumb.onerror = () => {
        thumb.style.display = 'none';
        const fallback = document.createElement('div');
        fallback.className = 'template-fallback';
        fallback.style.background = tpl.bgColor || '#eee';
        fallback.style.color = tpl.textColor || '#333';
        fallback.textContent = tpl.name;
        item.prepend(fallback);
      };

      const name = document.createElement('div');
      name.className = 'template-name';
      name.textContent = tpl.name;

      item.appendChild(thumb);
      item.appendChild(name);

      // Tombol aksi hanya untuk template custom
      const isCustom = tpl.id && String(tpl.id).startsWith('custom-');
      if (isCustom) {
        const actions = document.createElement('div');
        actions.className = 'template-actions';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.title = 'Edit template';
        editBtn.textContent = '✏️';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.title = 'Hapus template';
        delBtn.textContent = '🗑️';
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.location.href = `/pages/custom-template/custom-template.html?edit=${encodeURIComponent(tpl.id)}`;
        });
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCustomTemplate(tpl.id);
        });
        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        item.appendChild(actions);
      }

      item.addEventListener('click', (e) => {
        if (e.target.closest('.template-actions')) return;
        selectTemplate(tpl.id);
        templateGrid.querySelectorAll('.template-item').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
      });
      templateGrid.appendChild(item);
    });
    popup.style.display = 'flex';
  }

  function deleteCustomTemplate(id) {
    if (!confirm('Hapus template ini?')) return;
    const tplAPI = getTemplatesAPI();
    const key = tplAPI.STORAGE_KEY || 'customTemplates';
    let custom = [];
    try {
      custom = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(custom)) custom = [];
    } catch (e) {
      custom = [];
    }
    custom = custom.filter(t => t.id !== id);
    try {
      localStorage.setItem(key, JSON.stringify(custom));
    } catch (e) {
      alert('Gagal menghapus: ' + e.message);
      return;
    }
    const deleted = selectedTemplateId === id;
    if (deleted) {
      const all = tplAPI.getAllTemplates();
      const first = all[0];
      selectedTemplateId = first ? first.id : null;
      const nameEl = document.getElementById('selectedTemplateName');
      if (nameEl) nameEl.textContent = first ? first.name : '';
      if (resultCanvas) refreshCanvas();
    }
    // Re-render popup jika masih terbuka
    const popup = document.getElementById('templatePopup');
    if (popup && popup.style.display === 'flex') {
      openTemplatePopup();
    }
  }

  function closeTemplatePopup() {
    const popup = document.getElementById('templatePopup');
    if (popup) popup.style.display = 'none';
  }

  // ============================================================
  // 9. DOWNLOAD & SIMPAN STRIP
  // ============================================================
  function addActivity(text, icon) {
    try {
      const activities = JSON.parse(localStorage.getItem('activities') || '[]');
      activities.unshift({
        icon: icon || '📸',
        text: text,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      });
      localStorage.setItem('activities', JSON.stringify(activities.slice(0, 20)));
    } catch (e) {
      console.warn('Gagal menyimpan aktivitas:', e.message);
    }
  }

  function download(type) {
    if (!resultCanvas || !resultCanvas.classList.contains('active')) {
      alert('Buat hasil dulu!');
      return;
    }
    const mime = type === 'jpg' ? 'image/jpeg' : 'image/png';
    const ext = type === 'jpg' ? 'jpg' : 'png';
    try {
      const link = document.createElement('a');
      link.download = `posebox-${Date.now()}.${ext}`;
      link.href = resultCanvas.toDataURL(mime, 0.95);
      link.click();
      addActivity(`Download strip (${ext.toUpperCase()})`, '⬇️');
    } catch (e) {
      alert('Gagal mengunduh: ' + e.message);
    }
  }

  function saveStrip() {
    if (!resultCanvas || !resultCanvas.classList.contains('active')) {
      alert('Buat hasil dulu!');
      return;
    }
    try {
      const strips = JSON.parse(localStorage.getItem('savedStrips') || '[]');
      strips.unshift({
        id: Date.now(),
        data: resultCanvas.toDataURL('image/png'),
        templateId: selectedTemplateId,
        photoCount: photos.length,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('savedStrips', JSON.stringify(strips.slice(0, 30)));
      addActivity('Menyimpan strip ke galeri', '💾');
      alert('Strip tersimpan! Lihat di menu Strip Saya.');
    } catch (e) {
      // localStorage penuh (quota exceeded)
      alert('Gagal menyimpan (penyimpanan penuh): ' + e.message);
    }
  }

  // ============================================================
  // 10. AMBIL FOTO
  // ============================================================
  async function takeFoto() {
    if (isTakingPhoto) return;
    if (!video || !video.videoWidth) {
      showNotice('Kamera belum siap.');
      return;
    }

    const tplAPI = getTemplatesAPI();
    const template = tplAPI.getTemplate(selectedTemplateId);
    const maxPhotos = Math.max(1, (template && (Number(template.maxPhotos) || (template.frames || []).length)) || 3);
    const remaining = maxPhotos - photos.length;
    if (remaining <= 0) {
      showNotice(`${maxPhotos} foto sudah terisi. Hapus foto jika ingin mengambil ulang.`);
      return;
    }

    isTakingPhoto = true;
    const waitForCountdown = () => new Promise(resolve => {
      let timeLeft = selectedTimer;
      if (countdownEl) {
        countdownEl.style.display = 'block';
        countdownEl.innerText = timeLeft;
      }
      const timer = setInterval(() => {
        timeLeft--;
        if (timeLeft > 0) {
          if (countdownEl) countdownEl.innerText = timeLeft;
          return;
        }
        clearInterval(timer);
        if (countdownEl) countdownEl.style.display = 'none';
        resolve();
      }, 1000);
    });

    try {
      for (let shot = 0; shot < remaining; shot++) {
        await waitForCountdown();

        if (flashEnabled) {
          const flash = document.getElementById('flash');
          if (flash) {
            flash.style.opacity = '1';
            setTimeout(() => { flash.style.opacity = '0'; }, 100);
          }
        }
        if (soundEnabled) {
          const shutter = document.getElementById('shutter');
          if (shutter) {
            shutter.currentTime = 0;
            shutter.play().catch(() => {});
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (currentMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.filter = video.style.filter || 'none';
        ctx.drawImage(video, 0, 0);
        addPhoto(canvas.toDataURL('image/png'));

        if (shot < remaining - 1) {
          await new Promise(resolve => setTimeout(resolve, 700));
        }
      }
      showNotice(`Selesai! ${photos.length} foto sudah mengisi strip.`);
    } catch (e) {
      showNotice('Gagal mengambil foto: ' + e.message);
    } finally {
      if (countdownEl) countdownEl.style.display = 'none';
      isTakingPhoto = false;
    }
  }

  // ============================================================
  // 11. EVENT BINDING GLOBAL
  // ============================================================
  function bindPopups() {
    document.querySelectorAll('.popup').forEach(popup => {
      popup.addEventListener('click', function (e) {
        if (this.style.display === 'flex' && e.target === this) {
          this.style.display = 'none';
        }
      });
    });
  }

  function bindExports() {
    const api = {
      takeFoto,
      gantiKamera,
      settings,
      openTemplatePopup,
      closeTemplatePopup,
      openFilterPopup,
      openTemaPopup,
      setFilter,
      pilihTema,
      logout: () => {
        const auth = getAuthAPI();
        if (typeof auth.logout === 'function') auth.logout('/index.html');
        else window.location.href = '/index.html';
      },
      updateNavbarUI: () => {
        const auth = getAuthAPI();
        if (typeof auth.updateNavbarUI === 'function') auth.updateNavbarUI();
      },
      // Dihancurkan agar bisa dipanggil dari HTML onclick
      saveStrip,
      clearPhotos,
    };
    Object.keys(api).forEach(key => { window[key] = api[key]; });
  }

  // ============================================================
  // 12. INIT
  // ============================================================
  async function init() {
    // Muat template dari JSON
    await getTemplatesAPI().loadDefaultTemplates();

    initTimer();
    initUpload();
    bindPopups();
    bindExports();

    const tplAPI = getTemplatesAPI();
    const allTemplates = tplAPI.getAllTemplates();
    selectedTemplateId = (allTemplates[0] && allTemplates[0].id) || null;
    const nameEl = document.getElementById('selectedTemplateName');
    if (nameEl && allTemplates[0]) nameEl.textContent = allTemplates[0].name;

    if (resultCanvas) refreshCanvas();

    if (video) bukaKamera(currentMode);
    if (uploadAreaLabel) {
      uploadAreaLabel.innerHTML = 'Upload Gambar <small>(atau tarik file ke sini)</small>';
    }

    const btnPNG = document.getElementById('btnDownloadPNG');
    const btnJPG = document.getElementById('btnDownloadJPG');
    const btnSave = document.getElementById('btnSaveStrip');
    if (btnPNG) btnPNG.addEventListener('click', () => download('png'));
    if (btnJPG) btnJPG.addEventListener('click', () => download('jpg'));
    if (btnSave) btnSave.addEventListener('click', saveStrip);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
