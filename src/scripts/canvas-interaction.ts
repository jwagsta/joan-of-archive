// Canvas pan & zoom interaction
// The canvas element is transformed via CSS: translate(x, y) scale(s)

export function initCanvasInteraction(
  viewport: HTMLElement,
  canvas: HTMLElement
) {
  let panX = 0;
  let panY = 0;
  let scale = 1;
  const MIN_SCALE = 0.45;
  const MAX_SCALE = 2.5;

  function applyTransform() {
    canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }

  // Center the canvas initially based on viewport size
  function centerCanvas() {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    // Start more zoomed in on mobile so names are legible
    if (vw < 768) {
      scale = 0.65;
    } else {
      scale = 0.8;
    }
    panX = (vw - 3000 * scale) / 2;
    panY = (vh - 2400 * scale) / 2;
    applyTransform();
  }

  centerCanvas();

  // --- Pointer-based pan (works for mouse and single-finger touch) ---
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;
  let dragMoved = false;

  viewport.addEventListener('pointerdown', (e) => {
    // Only start drag on the viewport/canvas background, not on nodes or cards
    const target = e.target as HTMLElement;
    if (target.closest('.joan-node') || target.closest('.joan-card')) return;

    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    panStartX = panX;
    panStartY = panY;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
    panX = panStartX + dx;
    panY = panStartY + dy;
    applyTransform();
  });

  viewport.addEventListener('pointerup', () => {
    isDragging = false;
  });

  viewport.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  // --- Mouse wheel zoom ---
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.92 : 1.08;
    const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * delta));

    // Zoom toward cursor position
    const rect = viewport.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    panX = cursorX - (cursorX - panX) * (newScale / scale);
    panY = cursorY - (cursorY - panY) * (newScale / scale);
    scale = newScale;
    applyTransform();
  }, { passive: false });

  // --- Touch pinch-to-zoom ---
  let lastTouchDist = 0;
  let lastTouchCenterX = 0;
  let lastTouchCenterY = 0;

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist = Math.hypot(dx, dy);
      lastTouchCenterX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      lastTouchCenterY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const centerX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const centerY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

      if (lastTouchDist > 0) {
        const pinchDelta = dist / lastTouchDist;
        const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * pinchDelta));

        const rect = viewport.getBoundingClientRect();
        const fx = centerX - rect.left;
        const fy = centerY - rect.top;

        panX = fx - (fx - panX) * (newScale / scale);
        panY = fy - (fy - panY) * (newScale / scale);

        // Also pan with the center movement
        panX += centerX - lastTouchCenterX;
        panY += centerY - lastTouchCenterY;

        scale = newScale;
        applyTransform();
      }

      lastTouchDist = dist;
      lastTouchCenterX = centerX;
      lastTouchCenterY = centerY;
    }
  }, { passive: false });

  viewport.addEventListener('touchend', () => {
    lastTouchDist = 0;
  });

  // --- Keyboard ---
  document.addEventListener('keydown', (e) => {
    // Don't intercept if a card is focused or an input
    if ((e.target as HTMLElement).closest('.joan-card')) return;

    const PAN_STEP = 100;
    const ZOOM_STEP = 0.1;

    switch (e.key) {
      case 'ArrowLeft': panX += PAN_STEP; break;
      case 'ArrowRight': panX -= PAN_STEP; break;
      case 'ArrowUp': panY += PAN_STEP; break;
      case 'ArrowDown': panY -= PAN_STEP; break;
      case '+':
      case '=': scale = Math.min(MAX_SCALE, scale + ZOOM_STEP); break;
      case '-': scale = Math.max(MIN_SCALE, scale - ZOOM_STEP); break;
      default: return;
    }
    e.preventDefault();
    applyTransform();
  });

  // Expose for category filter zoom
  return {
    panTo(x: number, y: number, newScale?: number) {
      const vw = viewport.clientWidth;
      const vh = viewport.clientHeight;
      const s = newScale ?? scale;
      panX = vw / 2 - x * s;
      panY = vh / 2 - y * s;
      scale = s;
      canvas.style.transition = `transform 600ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
      applyTransform();
      setTimeout(() => { canvas.style.transition = ''; }, 650);
    },
    resetView() {
      canvas.style.transition = `transform 600ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
      centerCanvas();
      setTimeout(() => { canvas.style.transition = ''; }, 650);
    },
    get didDrag() { return dragMoved; },
  };
}
