/**
 * ============================================================
 * assets/js/custom-template.js
 * PoseBox Custom Template Builder - V1.1 (Smooth & Mobile)
 * ============================================================
 */

// ============================================================
// STATE
// ============================================================
const state = {
    templateName: 'My Template',
    category: 'General',
    canvasWidth: 800,
    canvasHeight: 1890,
    slots: [],
    selectedId: null,
    nextId: 1,
    zoom: 1,
    baseScale: 1,
    snapToGrid: false,
    showGrid: true,
    backgroundImage: null,
    stickerImage: null,
    uploadMode: 'single',
    // Drag state
    isDragging: false,
    isResizing: false,
    isRotating: false,
    dragData: null,
    resizeData: null,
    rotateData: null,
    // History
    history: [],
    historyIndex: -1,
    historyBatch: null,
    // Animation frame
    rafId: null,
    pendingUpdate: false,
};

// ID template custom yang sedang diedit (mode ?edit=...)
let editingTemplateId = null;

// ============================================================
// DOM REFS
// ============================================================
const $ = (id) => document.getElementById(id);
const dom = {
    templateName: $('templateName'),
    category: $('templateCategory'),
    slotCountDisplay: $('slotCountDisplay'),
    addSlotBtn: $('addSlotBtn'),
    removeSlotBtn: $('removeSlotBtn'),
    incrementSlot: $('incrementSlot'),
    decrementSlot: $('decrementSlot'),
    uploadBackground: $('uploadBackground'),
    uploadSticker: $('uploadSticker'),
    uploadBackgroundArea: $('uploadBackgroundArea'),
    uploadStickerArea: $('uploadStickerArea'),
    saveTemplateBtn: $('saveTemplateBtn'),
    exportJsonBtn: $('exportJsonBtn'),
    importJsonBtn: $('importJsonBtn'),
    importJsonInput: $('importJsonInput'),
    statusMessage: $('statusInfo'),
    canvasStage: $('canvasStage'),
    canvasGrid: $('canvasGrid'),
    templateImage: $('templateImage'),
    stickerImage: $('stickerImage'),
    zoomInBtn: $('zoomInBtn'),
    zoomOutBtn: $('zoomOutBtn'),
    resetZoomBtn: $('resetZoomBtn'),
    zoomLevel: $('zoomLevel'),
    toggleGridBtn: $('toggleGridBtn'),
    toggleSnapBtn: $('toggleSnapBtn'),
    snapStatus: $('snapStatus'),
    statusInfo: $('statusInfo'),
    slotCountStatus: $('slotCountStatus'),
    selectedStatus: $('selectedStatus'),
    canvasContainer: $('canvasContainer'),
    canvasViewport: $('canvasViewport'),
    undoBtn: $('undoBtn'),
    redoBtn: $('redoBtn'),
    sidebarRight: $('sidebarRight'),

    // Property Panel
    emptyState: $('emptyState'),
    propertyForm: $('propertyForm'),
    selectedIdBadge: $('selectedIdBadge'),
    propId: $('propId'),
    propX: $('propX'),
    propY: $('propY'),
    propWidth: $('propWidth'),
    propHeight: $('propHeight'),
    propRotation: $('propRotation'),
    rotationDisplay: $('rotationDisplay'),
    propRadius: $('propRadius'),
    radiusDisplay: $('radiusDisplay'),
    propOpacity: $('propOpacity'),
    opacityDisplay: $('opacityDisplay'),
    propShape: $('propShape'),
    duplicatePropBtn: $('duplicatePropBtn'),
    deletePropBtn: $('deletePropBtn'),
    slotPreview: $('slotPreview'),
};

// ============================================================
// INIT
// ============================================================
function init() {
    // Cek mode edit: /pages/custom-template/custom-template.html?edit=custom-xxx
    let editing = null;
    try {
        const editId = new URLSearchParams(window.location.search).get('edit');
        if (editId && window.PBTemplates && typeof window.PBTemplates.getCustomTemplates === 'function') {
            editing = window.PBTemplates.getCustomTemplates().find(t => t.id === editId) || null;
        }
    } catch (e) {
        editing = null;
    }

    if (editing) {
        editingTemplateId = editing.id;
        state.templateName = editing.name || 'My Template';
        state.category = editing.category || 'General';

        const rawFrames = Array.isArray(editing.frames) ? editing.frames : [];
        if (rawFrames.length > 0) {
            state.slots = rawFrames.map((f, i) => {
                const w = Number(f.w ?? f.width);
                const h = Number(f.h ?? f.height);
                const radius = Number(f.radius);
                const opacity = Number(f.opacity);
                return {
                    id: i + 1,
                    x: Math.max(0, Number(f.x) || 0),
                    y: Math.max(0, Number(f.y) || 0),
                    width: Number.isFinite(w) ? Math.max(20, w) : 300,
                    height: Number.isFinite(h) ? Math.max(20, h) : 400,
                    rotation: Number.isFinite(Number(f.rotation)) ? Number(f.rotation) : 0,
                    radius: Number.isFinite(radius) ? Math.max(0, Math.min(50, radius)) : 0,
                    opacity: Number.isFinite(opacity) ? Math.max(10, Math.min(100, opacity)) : 100,
                    shape: ['rectangle', 'rounded', 'circle'].includes(f.shape) ? f.shape : 'rectangle',
                };
            });
            state.nextId = state.slots.reduce((max, s) => Math.max(max, s.id), 0) + 1;
        } else {
            createDefaultSlots();
        }

        if (typeof editing.bgImage === 'string' && editing.bgImage) {
            state.backgroundImage = editing.bgImage;
            dom.templateImage.src = editing.bgImage;
            dom.templateImage.style.display = 'block';
        }
        if (typeof editing.stickerImage === 'string' && editing.stickerImage) {
            state.stickerImage = editing.stickerImage;
            dom.stickerImage.src = editing.stickerImage;
            dom.stickerImage.style.display = 'block';
            state.uploadMode = 'dual';
            const dualRadio = document.querySelector('input[name="uploadMode"][value="dual"]');
            if (dualRadio) dualRadio.checked = true;
            dom.uploadStickerArea.style.display = 'block';
        } else {
            state.uploadMode = 'single';
        }
    } else {
        createDefaultSlots();
    }
    state.selectedId = state.slots[0]?.id || null;

    renderSlots();
    updateUI();
    updatePropertyPanel();
    bindEvents();
    fitStageToViewport();
    setStatus(editing ? 'Mode edit: ' + state.templateName : 'Ready', 'info');
    resetHistory();
}

function createDefaultSlots() {
    state.slots = [];
    for (let i = 0; i < 3; i++) {
        state.slots.push({
            id: state.nextId++,
            x: 50,
            y: 140 + i * 570,
            width: 700,
            height: 540,
            rotation: 0,
            radius: 0,
            opacity: 100,
            shape: 'rectangle',
        });
    }
}

// ============================================================
// HISTORY
// ============================================================
function resetHistory() {
    state.history = [JSON.stringify(state.slots)];
    state.historyIndex = 0;
    state.historyBatch = null;
    updateUndoRedoButtons();
}

function pushHistory() {
    const snap = JSON.stringify(state.slots);
    if (state.history.length > 0 && state.history[state.historyIndex] === snap) {
        updateUndoRedoButtons();
        return;
    }
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(snap);
    if (state.history.length > 100) state.history.shift();
    state.historyIndex = state.history.length - 1;
    state.historyBatch = null;
    updateUndoRedoButtons();
}

function startBatchHistory() {
    if (state.historyBatch === null) {
        state.historyBatch = JSON.stringify(state.slots);
    }
}

function finalizeHistory() {
    pushHistory();
}

function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    restoreHistory(state.history[state.historyIndex]);
}

function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    restoreHistory(state.history[state.historyIndex]);
}

function restoreHistory(snap) {
    state.slots = JSON.parse(snap);
    state.selectedId = state.slots.length > 0 ? state.slots[0].id : null;
    renderSlots();
    updateUI();
    updatePropertyPanel();
    updateUndoRedoButtons();
    setStatus('History restored');
}

function updateUndoRedoButtons() {
    if (dom.undoBtn) {
        dom.undoBtn.style.opacity = state.historyIndex > 0 ? 1 : 0.4;
    }
    if (dom.redoBtn) {
        dom.redoBtn.style.opacity = state.historyIndex < state.history.length - 1 ? 1 : 0.4;
    }
}

// ============================================================
// FIT STAGE
// ============================================================
function fitStageToViewport() {
    const container = dom.canvasContainer;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const pad = 40;
    const maxW = Math.max(rect.width - pad, 100);
    const maxH = Math.max(rect.height - pad, 100);
    const stageW = 800;
    const stageH = 1890;
    const scaleX = maxW / stageW;
    const scaleY = maxH / stageH;
    let baseScale = Math.min(scaleX, scaleY, 1);
    if (baseScale > 1) baseScale = 1;
    state.baseScale = baseScale;
    state.zoom = 1;
    applyZoom();
    dom.zoomLevel.textContent = Math.round(baseScale * 100) + '%';
}

function applyZoom() {
    const stage = dom.canvasStage;
    const scale = state.baseScale * state.zoom;
    if (stage) {
        stage.style.transform = `scale(${scale})`;
        stage.style.transformOrigin = 'top left';
    }
    dom.zoomLevel.textContent = Math.round(scale * 100) + '%';
}

function zoomIn() {
    state.zoom = Math.min(2, state.zoom + 0.1);
    applyZoom();
}

function zoomOut() {
    state.zoom = Math.max(0.2, state.zoom - 0.1);
    applyZoom();
}

function resetZoom() {
    state.zoom = 1;
    applyZoom();
}

// ============================================================
// RENDER SLOTS
// ============================================================
function slotRadiusPercent(slot) {
    if (!slot) return 0;
    if (slot.shape === 'circle') return 50;
    if (slot.shape === 'rounded') return Math.min(Number(slot.radius) || 20, 50);
    return Math.max(0, Math.min(50, Number(slot.radius) || 0));
}

function renderSlots() {
    const stage = dom.canvasStage;
    if (!stage) return;

    state.slots = state.slots.filter(s =>
        !isNaN(s.x) && !isNaN(s.y) &&
        !isNaN(s.width) && !isNaN(s.height) &&
        s.width > 0 && s.height > 0
    );

    stage.querySelectorAll('.slot-element').forEach(el => el.remove());

    const sorted = [...state.slots].sort((a, b) => a.id - b.id);
    sorted.forEach(slot => {
        const el = document.createElement('div');
        el.className = 'slot-element';
        el.dataset.id = slot.id;
        if (state.selectedId === slot.id) el.classList.add('selected');

        el.style.left = slot.x + 'px';
        el.style.top = slot.y + 'px';
        el.style.width = slot.width + 'px';
        el.style.height = slot.height + 'px';
        el.style.transform = `rotate(${slot.rotation || 0}deg)`;
        el.style.transformOrigin = 'center center';
        el.style.opacity = (slot.opacity || 100) / 100;
        el.style.zIndex = slot.id + 10;
        const radius = slotRadiusPercent(slot);
        el.style.borderRadius = radius + '%';
        el.style.border = state.selectedId === slot.id ? '2px solid #00b894' : '2px solid #6c5ce7';
        el.style.background = 'rgba(108, 92, 231, 0.06)';

        const label = document.createElement('span');
        label.className = 'slot-label';
        label.textContent = `📷 ${slot.id}`;
        el.appendChild(label);

        const dummy = document.createElement('div');
        dummy.className = 'slot-dummy';
        dummy.innerHTML = `<span class="icon">📷</span><span class="label">PHOTO</span>`;
        dummy.style.borderRadius = radius + '%';
        el.appendChild(dummy);

        const rot = document.createElement('div');
        rot.className = 'rotate-handle';
        el.appendChild(rot);

        ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(pos => {
            const h = document.createElement('div');
            h.className = `resize-handle ${pos}`;
            h.dataset.handle = pos;
            el.appendChild(h);
        });

        el.addEventListener('pointerdown', (e) => onSlotPointerDown(e, slot.id));
        rot.addEventListener('pointerdown', (e) => onRotatePointerDown(e, slot.id));

        el.querySelectorAll('.resize-handle').forEach(h => {
            h.addEventListener('pointerdown', (e) => onResizePointerDown(e, slot.id, h.dataset.handle));
        });

        stage.appendChild(el);
    });

    updateSlotStatus();
    updateSelectedStatus();
}

// ============================================================
// UI UPDATES
// ============================================================
function updateUI() {
    dom.templateName.value = state.templateName;
    dom.category.value = state.category;
    dom.slotCountDisplay.textContent = state.slots.length;
    dom.snapStatus.textContent = state.snapToGrid ? 'Snap ON' : 'Snap OFF';
    dom.canvasGrid.classList.toggle('hidden', !state.showGrid);
    updateUndoRedoButtons();
}

function updateSlotStatus() {
    dom.slotCountStatus.textContent = `${state.slots.length} slot`;
}

function updateSelectedStatus() {
    const slot = state.slots.find(s => s.id === state.selectedId);
    dom.selectedStatus.textContent = slot ? `Slot ${slot.id} aktif` : '-';
}

function setStatus(msg, type = 'info') {
    const el = dom.statusMessage;
    if (!el) return;
    el.textContent = msg;
    el.style.color = type === 'error' ? '#e17055' : type === 'success' ? '#00b894' : '#9090aa';
    clearTimeout(el._timeout);
    el._timeout = setTimeout(() => {
        if (el.textContent === msg) el.textContent = '';
    }, 3000);
}

// ============================================================
// PROPERTY PANEL
// ============================================================
function updatePropertyPanel() {
    const slot = state.slots.find(s => s.id === state.selectedId);
    if (!slot) {
        dom.propertyForm.style.display = 'none';
        dom.emptyState.style.display = 'flex';
        dom.selectedIdBadge.textContent = 'Tidak ada';
        return;
    }

    dom.propertyForm.style.display = 'block';
    dom.emptyState.style.display = 'none';
    dom.selectedIdBadge.textContent = `Slot ${slot.id}`;

    dom.propId.value = slot.id;
    dom.propX.value = Math.round(slot.x);
    dom.propY.value = Math.round(slot.y);
    dom.propWidth.value = Math.round(slot.width);
    dom.propHeight.value = Math.round(slot.height);
    dom.propRotation.value = slot.rotation || 0;
    dom.rotationDisplay.textContent = `${slot.rotation || 0}°`;
    dom.propRadius.value = slot.radius || 0;
    dom.radiusDisplay.textContent = `${slot.radius || 0}%`;
    dom.propOpacity.value = slot.opacity || 100;
    dom.opacityDisplay.textContent = `${slot.opacity || 100}%`;
    dom.propShape.value = slot.shape || 'rectangle';

    updatePreview(slot);
}

function updatePreview(slot) {
    const preview = dom.slotPreview;
    preview.innerHTML = '';
    if (!slot) return;

    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    const w = 120, h = 100;

    ctx.fillStyle = '#2a2a4a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#3a3a5a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9090aa';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📷', w/2, h/2 - 8);

    const img = new Image();
    img.src = canvas.toDataURL();
    img.onload = () => {
        img.style.width = '100%';
        img.style.maxHeight = '100px';
        img.style.objectFit = 'contain';
        img.style.borderRadius = '4px';
        preview.appendChild(img);
    };
}

// ============================================================
// POINTER EVENTS - DRAG, RESIZE, ROTATE
// ============================================================
let activePointerId = null;

function onSlotPointerDown(e, id) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('.resize-handle') || e.target.closest('.rotate-handle')) return;

    e.preventDefault();
    e.stopPropagation();
    activePointerId = e.pointerId;

    selectSlot(id);
    const rect = dom.canvasStage.getBoundingClientRect();
    const scale = state.baseScale * state.zoom;
    const slot = state.slots.find(s => s.id === id);
    if (!slot) return;

    startBatchHistory();

    state.dragData = {
        id: id,
        startX: slot.x,
        startY: slot.y,
        startPointerX: e.clientX,
        startPointerY: e.clientY,
        rect: rect,
        scale: scale,
        moved: false,
    };
    state.isDragging = true;

    dom.canvasStage.setPointerCapture(e.pointerId);
    dom.canvasStage.addEventListener('pointermove', onDragPointerMove);
    dom.canvasStage.addEventListener('pointerup', onDragPointerUp);
    dom.canvasStage.addEventListener('pointercancel', onDragPointerCancel);
}

function onDragPointerMove(e) {
    if (!state.isDragging || !state.dragData) return;
    e.preventDefault();

    const data = state.dragData;
    const slot = state.slots.find(s => s.id === data.id);
    if (!slot) return;

    const scale = data.scale;
    const dx = (e.clientX - data.startPointerX) / scale;
    const dy = (e.clientY - data.startPointerY) / scale;

    let newX = data.startX + dx;
    let newY = data.startY + dy;

    if (state.snapToGrid) {
        newX = Math.round(newX / 10) * 10;
        newY = Math.round(newY / 10) * 10;
    }

    slot.x = Math.max(0, Math.min(newX, state.canvasWidth - slot.width));
    slot.y = Math.max(0, Math.min(newY, state.canvasHeight - slot.height));
    data.moved = true;

    const el = dom.canvasStage.querySelector(`.slot-element[data-id="${slot.id}"]`);
    if (el) {
        el.style.left = slot.x + 'px';
        el.style.top = slot.y + 'px';
    }

    if (!state.pendingUpdate) {
        state.pendingUpdate = true;
        requestAnimationFrame(() => {
            updatePropertyPanel();
            state.pendingUpdate = false;
        });
    }
}

function onDragPointerUp(e) {
    if (!state.isDragging) return;
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();

    const data = state.dragData;
    if (data && data.moved) {
        finalizeHistory();
    } else {
        state.historyBatch = null;
    }
    cleanupDrag();
}

function onDragPointerCancel() {
    cleanupDrag();
}

function cleanupDrag() {
    state.isDragging = false;
    state.dragData = null;
    activePointerId = null;
    dom.canvasStage.removeEventListener('pointermove', onDragPointerMove);
    dom.canvasStage.removeEventListener('pointerup', onDragPointerUp);
    dom.canvasStage.removeEventListener('pointercancel', onDragPointerCancel);
}

function onResizePointerDown(e, id, handle) {
    e.preventDefault();
    e.stopPropagation();
    activePointerId = e.pointerId;

    const slot = state.slots.find(s => s.id === id);
    if (!slot) return;

    startBatchHistory();
    const scale = state.baseScale * state.zoom;

    state.resizeData = {
        id: id,
        handle: handle,
        startX: slot.x,
        startY: slot.y,
        startW: slot.width,
        startH: slot.height,
        startPointerX: e.clientX,
        startPointerY: e.clientY,
        scale: scale,
        moved: false,
    };
    state.isResizing = true;

    dom.canvasStage.setPointerCapture(e.pointerId);
    dom.canvasStage.addEventListener('pointermove', onResizePointerMove);
    dom.canvasStage.addEventListener('pointerup', onResizePointerUp);
    dom.canvasStage.addEventListener('pointercancel', onResizePointerCancel);
}

function onResizePointerMove(e) {
    if (!state.isResizing || !state.resizeData) return;
    e.preventDefault();

    const data = state.resizeData;
    const slot = state.slots.find(s => s.id === data.id);
    if (!slot) return;

    const scale = data.scale;
    const dx = (e.clientX - data.startPointerX) / scale;
    const dy = (e.clientY - data.startPointerY) / scale;

    let newX = data.startX;
    let newY = data.startY;
    let newW = data.startW;
    let newH = data.startH;
    const h = data.handle;

    if (h.includes('e')) newW = Math.max(20, data.startW + dx);
    if (h.includes('w')) {
        newW = Math.max(20, data.startW - dx);
        newX = data.startX + (data.startW - newW);
    }
    if (h.includes('s')) newH = Math.max(20, data.startH + dy);
    if (h.includes('n')) {
        newH = Math.max(20, data.startH - dy);
        newY = data.startY + (data.startH - newH);
    }

    slot.x = Math.max(0, newX);
    slot.y = Math.max(0, newY);
    slot.width = Math.max(20, newW);
    slot.height = Math.max(20, newH);
    data.moved = true;

    const el = dom.canvasStage.querySelector(`.slot-element[data-id="${slot.id}"]`);
    if (el) {
        el.style.left = slot.x + 'px';
        el.style.top = slot.y + 'px';
        el.style.width = slot.width + 'px';
        el.style.height = slot.height + 'px';
    }

    if (!state.pendingUpdate) {
        state.pendingUpdate = true;
        requestAnimationFrame(() => {
            updatePropertyPanel();
            state.pendingUpdate = false;
        });
    }
}

function onResizePointerUp(e) {
    if (!state.isResizing || e.pointerId !== activePointerId) return;
    e.preventDefault();
    if (state.resizeData?.moved) finalizeHistory();
    else state.historyBatch = null;
    cleanupResize();
}

function onResizePointerCancel() {
    cleanupResize();
}

function cleanupResize() {
    state.isResizing = false;
    state.resizeData = null;
    activePointerId = null;
    dom.canvasStage.removeEventListener('pointermove', onResizePointerMove);
    dom.canvasStage.removeEventListener('pointerup', onResizePointerUp);
    dom.canvasStage.removeEventListener('pointercancel', onResizePointerCancel);
}

function onRotatePointerDown(e, id) {
    e.preventDefault();
    e.stopPropagation();
    activePointerId = e.pointerId;

    const el = dom.canvasStage.querySelector(`.slot-element[data-id="${id}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    startBatchHistory();
    state.rotateData = {
        id: id,
        centerX: centerX,
        centerY: centerY,
        startAngle: Math.atan2(e.clientY - centerY, e.clientX - centerX),
        startRot: state.slots.find(s => s.id === id)?.rotation || 0,
        moved: false,
    };
    state.isRotating = true;

    dom.canvasStage.setPointerCapture(e.pointerId);
    dom.canvasStage.addEventListener('pointermove', onRotatePointerMove);
    dom.canvasStage.addEventListener('pointerup', onRotatePointerUp);
    dom.canvasStage.addEventListener('pointercancel', onRotatePointerCancel);
}

function onRotatePointerMove(e) {
    if (!state.isRotating || !state.rotateData) return;
    e.preventDefault();
    const data = state.rotateData;
    const slot = state.slots.find(s => s.id === data.id);
    if (!slot) return;

    const angle = Math.atan2(e.clientY - data.centerY, e.clientX - data.centerX);
    slot.rotation = Math.round(data.startRot + ((angle - data.startAngle) * 180 / Math.PI));
    data.moved = true;

    const el = dom.canvasStage.querySelector(`.slot-element[data-id="${slot.id}"]`);
    if (el) el.style.transform = `rotate(${slot.rotation}deg)`;

    if (!state.pendingUpdate) {
        state.pendingUpdate = true;
        requestAnimationFrame(() => {
            dom.propRotation.value = slot.rotation;
            dom.rotationDisplay.textContent = `${slot.rotation}°`;
            state.pendingUpdate = false;
        });
    }
}

function onRotatePointerUp(e) {
    if (!state.isRotating || e.pointerId !== activePointerId) return;
    e.preventDefault();
    if (state.rotateData?.moved) finalizeHistory();
    else state.historyBatch = null;
    cleanupRotate();
}

function onRotatePointerCancel() {
    cleanupRotate();
}

function cleanupRotate() {
    state.isRotating = false;
    state.rotateData = null;
    activePointerId = null;
    dom.canvasStage.removeEventListener('pointermove', onRotatePointerMove);
    dom.canvasStage.removeEventListener('pointerup', onRotatePointerUp);
    dom.canvasStage.removeEventListener('pointercancel', onRotatePointerCancel);
}

// ============================================================
// SLOT OPERATIONS
// ============================================================
function selectSlot(id) {
    if (state.selectedId === id) return;
    state.selectedId = id;
    renderSlots();
    updateSelectedStatus();
    updatePropertyPanel();
}

function addSlot() {
    const maxId = state.slots.reduce((max, s) => Math.max(max, s.id), 0);
    const slot = {
        id: maxId + 1,
        x: 50,
        y: 100,
        width: 300,
        height: 400,
        rotation: 0,
        radius: 0,
        opacity: 100,
        shape: 'rectangle',
    };
    state.slots.push(slot);
    state.selectedId = slot.id;
    renderSlots();
    updateUI();
    updatePropertyPanel();
    pushHistory();
}

function removeLastSlot() {
    if (state.slots.length === 0) return;
    state.slots.pop();
    state.selectedId = state.slots.length > 0 ? state.slots[0].id : null;
    renderSlots();
    updateUI();
    updatePropertyPanel();
    pushHistory();
}

function removeSelectedSlot() {
    if (state.selectedId === null) return;
    const idx = state.slots.findIndex(s => s.id === state.selectedId);
    if (idx === -1) return;
    state.slots.splice(idx, 1);
    state.selectedId = state.slots.length > 0 ? state.slots[0].id : null;
    renderSlots();
    updateUI();
    updatePropertyPanel();
    pushHistory();
}

function duplicateSelected() {
    const slot = state.slots.find(s => s.id === state.selectedId);
    if (!slot) return;
    const maxId = state.slots.reduce((max, s) => Math.max(max, s.id), 0);
    const newSlot = { ...slot, id: maxId + 1, x: slot.x + 20, y: slot.y + 20 };
    state.slots.push(newSlot);
    state.selectedId = newSlot.id;
    renderSlots();
    updateUI();
    updatePropertyPanel();
    pushHistory();
}

function onPropChange(e) {
    const slot = state.slots.find(s => s.id === state.selectedId);
    if (!slot) return;
    const target = e.target;
    const val = target.type === 'number' ? parseInt(target.value, 10) : target.value;

    if (target.id === 'propX') {
        slot.x = typeof val === 'number' && !isNaN(val) ? Math.max(0, val) : 0;
    } else if (target.id === 'propY') {
        slot.y = typeof val === 'number' && !isNaN(val) ? Math.max(0, val) : 0;
    } else if (target.id === 'propWidth') {
        slot.width = typeof val === 'number' && !isNaN(val) ? Math.max(20, val) : 20;
    } else if (target.id === 'propHeight') {
        slot.height = typeof val === 'number' && !isNaN(val) ? Math.max(20, val) : 20;
    } else if (target.id === 'propRotation') {
        slot.rotation = val;
        dom.rotationDisplay.textContent = typeof val === 'number' && !isNaN(val) ? `${val}°` : '0°';
    } else if (target.id === 'propRadius') {
        slot.radius = typeof val === 'number' && !isNaN(val) ? Math.max(0, Math.min(50, val)) : 0;
        dom.radiusDisplay.textContent = slot.radius ? `${slot.radius}%` : '0%';
    } else if (target.id === 'propOpacity') {
        slot.opacity = typeof val === 'number' && !isNaN(val) ? Math.max(10, Math.min(100, val)) : 100;
        dom.opacityDisplay.textContent = slot.opacity ? `${slot.opacity}%` : '100%';
    } else if (target.id === 'propShape') {
        slot.shape = ['rectangle', 'rounded', 'circle'].includes(val) ? val : 'rectangle';
    }

    renderSlots();
    updatePropertyPanel();
    pushHistory();
}

function onKeyDown(e) {
    // Skip if typing in a text/number input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

    // Ctrl+Z → Undo
    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
        return;
    }
    // Ctrl+Y or Ctrl+Shift+Z → Redo
    if (e.ctrlKey && (e.key === 'y' || e.key === 'Z')) {
        e.preventDefault();
        redo();
        return;
    }
    // Ctrl+D → Duplicate
    if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
    }
    // Delete or Backspace → Remove selected slot
    if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (state.selectedId !== null) {
            removeSelectedSlot();
        }
        return;
    }
    // Arrow keys → Nudge selected slot
    if (state.selectedId === null) return;
    const slot = state.slots.find(s => s.id === state.selectedId);
    if (!slot) return;
    let dx = 0, dy = 0;
    if (e.key === 'ArrowLeft') dx = -1;
    if (e.key === 'ArrowRight') dx = 1;
    if (e.key === 'ArrowUp') dy = -1;
    if (e.key === 'ArrowDown') dy = 1;
    // Shift + Arrow = 10px
    if (e.shiftKey) {
        dx *= 10; dy *= 10;
    }
    if (dx === 0 && dy === 0) return;
    e.preventDefault();
    slot.x = Math.max(0, Math.min(slot.x + dx, state.canvasWidth - slot.width));
    slot.y = Math.max(0, Math.min(slot.y + dy, state.canvasHeight - slot.height));
    renderSlots();
    updatePropertyPanel();
    pushHistory();
}

function handleUpload(e, type) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const data = ev.target.result;
        if (type === 'background') {
            state.backgroundImage = data;
            dom.templateImage.src = data;
            dom.templateImage.style.display = 'block';
            setStatus('✅ Background uploaded!', 'success');
        } else {
            state.stickerImage = data;
            dom.stickerImage.src = data;
            dom.stickerImage.style.display = 'block';
            setStatus('✅ Sticker uploaded!', 'success');
        }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
}

function exportJSON() {
    const data = {
        templateName: state.templateName,
        category: state.category,
        canvas: { width: 800, height: 1890 },
        photos: state.slots.map(s => ({
            id: s.id,
            x: Math.round(s.x),
            y: Math.round(s.y),
            width: Math.round(s.width),
            height: Math.round(s.height),
            rotation: s.rotation || 0,
            radius: s.radius || 0,
            opacity: s.opacity || 100,
            shape: s.shape || 'rectangle',
        })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.templateName || 'template'}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// ============================================================
// IMPORT JSON
// ============================================================
function importJSON() {
    const file = dom.importJsonInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const data = JSON.parse(ev.target.result);
            const photos = data.photos || [];
            if (!Array.isArray(photos) || photos.length === 0) {
                setStatus('JSON tidak memiliki photos[]', 'error');
                return;
            }
            if (typeof data.templateName === 'string' && data.templateName) {
                state.templateName = data.templateName;
                dom.templateName.value = data.templateName;
            }
            if (typeof data.category === 'string' && data.category) {
                state.category = data.category;
                dom.category.value = data.category;
            }
            state.slots = photos.map((f, i) => ({
                id: i + 1,
                x: Math.max(0, Number(f.x) || 0),
                y: Math.max(0, Number(f.y) || 0),
                width: Math.max(20, Number(f.width) || 300),
                height: Math.max(20, Number(f.height) || 400),
                rotation: Number(f.rotation) || 0,
                radius: Math.max(0, Math.min(50, Number(f.radius) || 0)),
                opacity: Math.max(10, Math.min(100, Number(f.opacity) || 100)),
                shape: ['rectangle', 'rounded', 'circle'].includes(f.shape) ? f.shape : 'rectangle',
            }));
            state.nextId = state.slots.reduce((max, s) => Math.max(max, s.id), 0) + 1;
            state.selectedId = state.slots[0]?.id || null;
            renderSlots();
            updateUI();
            updatePropertyPanel();
            resetHistory();
            setStatus(`Import ${photos.length} slot dari JSON`, 'success');
        } catch (err) {
            setStatus('Gagal membaca JSON: ' + err.message, 'error');
        }
    };
    reader.readAsText(file);
    dom.importJsonInput.value = '';
}

// ============================================================
// SIMPAN TEMPLATE & MASUK KE LOCALSTORAGE OTOMATIS KE INDEX.HTML
// ============================================================
async function createTemplateThumbnail(isDual) {
    const width = 400;
    const height = 945;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser tidak mendukung pembuatan thumbnail.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const drawAsset = async (src) => {
        if (!src) return;
        const image = new Image();
        image.src = src;
        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error('Gagal memuat gambar template untuk thumbnail.'));
        });
        const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
        const drawWidth = image.naturalWidth * scale;
        const drawHeight = image.naturalHeight * scale;
        ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    };

    await drawAsset(state.backgroundImage);
    // Mode 1 hanya background; mode 2 menumpuk sticker transparan di atas background.
    if (isDual && state.stickerImage) await drawAsset(state.stickerImage);
    return canvas.toDataURL('image/jpeg', 0.86);
}

async function saveTemplate() {
    const isDual = state.uploadMode === 'dual';
    if (!state.backgroundImage) {
        setStatus('Upload background terlebih dahulu.', 'error');
        return;
    }
    if (isDual && !state.stickerImage) {
        setStatus('Mode 2 gambar membutuhkan file sticker.', 'error');
        return;
    }

    const button = dom.saveTemplateBtn;
    if (button) {
        button.disabled = true;
        button.textContent = 'Menyimpan...';
    }

    try {
        const thumbnail = await createTemplateThumbnail(isDual);
        const newTemplate = {
            id: editingTemplateId || ('custom-' + Date.now()),
            name: state.templateName || 'Custom Template',
            category: state.category || 'General',
            thumbnail,
            bgImage: state.backgroundImage || '',
            stickerImage: isDual ? (state.stickerImage || '') : '',
            uploadMode: isDual ? 'dual' : 'single',
            bgColor: '#ffffff',
            textColor: '#333333',
            canvasWidth: 800,
            canvasHeight: 1890,
            maxPhotos: state.slots.length,
            frames: state.slots.map(s => ({
                x: Math.round(s.x),
                y: Math.round(s.y),
                w: Math.round(s.width),
                h: Math.round(s.height),
                rotation: s.rotation || 0,
                radius: s.radius || 0,
                opacity: s.opacity || 100,
                shape: s.shape || 'rectangle'
            }))
        };

        const customTemplates = JSON.parse(localStorage.getItem('customTemplates') || '[]');
        const existingIndex = customTemplates.findIndex(t => t.id === newTemplate.id);
        if (existingIndex >= 0) customTemplates[existingIndex] = newTemplate;
        else customTemplates.push(newTemplate);
        localStorage.setItem('customTemplates', JSON.stringify(customTemplates));

        setStatus('Template disimpan!', 'success');
        setTimeout(() => { window.location.href = '/index.html'; }, 800);
    } catch (error) {
        console.error('Gagal menyimpan template:', error);
        setStatus('Gagal menyimpan: ' + error.message, 'error');
        if (button) {
            button.disabled = false;
            button.textContent = '💾 Simpan Template';
        }
    }
}

function bindEvents() {
    dom.templateName.addEventListener('input', e => state.templateName = e.target.value);
    dom.category.addEventListener('input', e => state.category = e.target.value);

    dom.incrementSlot.addEventListener('click', addSlot);
    dom.decrementSlot.addEventListener('click', removeLastSlot);
    dom.addSlotBtn.addEventListener('click', addSlot);
    dom.removeSlotBtn.addEventListener('click', removeSelectedSlot);

    dom.uploadBackground.addEventListener('change', e => handleUpload(e, 'background'));
    dom.uploadSticker.addEventListener('change', e => handleUpload(e, 'sticker'));

    document.querySelectorAll('input[name="uploadMode"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            state.uploadMode = e.target.value;
            const dual = state.uploadMode === 'dual';
            dom.uploadStickerArea.style.display = dual ? 'block' : 'none';
            dom.stickerImage.style.display = dual && state.stickerImage ? 'block' : 'none';
            setStatus(dual ? 'Mode 2 gambar: stiker di atas foto, foto di atas background' : 'Mode 1 gambar: foto langsung di atas background', 'info');
        });
    });

    dom.zoomInBtn.addEventListener('click', zoomIn);
    dom.zoomOutBtn.addEventListener('click', zoomOut);
    dom.resetZoomBtn.addEventListener('click', resetZoom);

    dom.toggleGridBtn.addEventListener('click', () => {
        state.showGrid = !state.showGrid;
        dom.canvasGrid.classList.toggle('hidden', !state.showGrid);
    });
    dom.toggleSnapBtn.addEventListener('click', () => {
        state.snapToGrid = !state.snapToGrid;
        dom.snapStatus.textContent = state.snapToGrid ? 'Snap ON' : 'Snap OFF';
    });

    dom.exportJsonBtn.addEventListener('click', exportJSON);
    dom.importJsonBtn.addEventListener('click', () => dom.importJsonInput.click());
    dom.importJsonInput.addEventListener('change', importJSON);
    dom.saveTemplateBtn.addEventListener('click', saveTemplate);

    dom.undoBtn.addEventListener('click', undo);
    dom.redoBtn.addEventListener('click', redo);

    window.addEventListener('keydown', onKeyDown);

    dom.propX.addEventListener('change', onPropChange);
    dom.propY.addEventListener('change', onPropChange);
    dom.propWidth.addEventListener('change', onPropChange);
    dom.propHeight.addEventListener('change', onPropChange);
    dom.propRotation.addEventListener('input', onPropChange);
    dom.propRadius.addEventListener('input', onPropChange);
    dom.propOpacity.addEventListener('input', onPropChange);
    dom.propShape.addEventListener('change', onPropChange);

    dom.duplicatePropBtn.addEventListener('click', duplicateSelected);
    dom.deletePropBtn.addEventListener('click', removeSelectedSlot);

    window.addEventListener('resize', fitStageToViewport);
}

document.addEventListener('DOMContentLoaded', init);
