(() => {
  'use strict';

  window.createMapViewport = function (viewport, world, width, height, onScale) {
    if (!(width > 0 && height > 0)) throw new RangeError('地图宽度和高度必须大于零');

    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const pointers = new Map();
    const subscription = new AbortController();
    const listen = (type, handler, options) => viewport.addEventListener(type, handler, {...options, signal: subscription.signal});
    const controls = 'button, a, input, select, textarea, summary, [role="button"], [role="checkbox"], [role="radio"], [contenteditable="true"]';
    let viewWidth = 0, viewHeight = 0, gutter = 0;
    let minScale = 1, scale = 1, x = 0, y = 0;
    let overview = true, dragging = false, suppressClickUntil = 0, lastPercent = -1;

    world.style.transformOrigin = '0 0';
    viewport.style.touchAction = 'none';
    if (!viewport.hasAttribute('tabindex')) viewport.tabIndex = 0;

    function limitOffset(offset, contentSize, viewSize) {
      if (contentSize + 2 * gutter <= viewSize) return (viewSize - contentSize) / 2;
      return clamp(offset, viewSize - gutter - contentSize, gutter);
    }

    function draw() {
      if (subscription.signal.aborted) return;
      x = limitOffset(x, width * scale, viewWidth);
      y = limitOffset(y, height * scale, viewHeight);
      world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      const percent = Math.round(scale * 1000) / 10;
      if (percent !== lastPercent) {
        lastPercent = percent;
        onScale?.(percent);
      }
    }

    function resize() {
      const w = viewport.clientWidth, h = viewport.clientHeight;
      if (!w || !h || (w === viewWidth && h === viewHeight)) return;
      const centerX = (viewWidth / 2 - x) / scale;
      const centerY = (viewHeight / 2 - y) / scale;
      viewWidth = w;
      viewHeight = h;
      gutter = Math.min(20, w * 0.04, h * 0.04);
      minScale = Math.min(1, (w - 2 * gutter) / width, (h - 2 * gutter) / height);
      scale = overview ? minScale : clamp(scale, minScale, 4);
      x = w / 2 - (overview ? width / 2 : centerX) * scale;
      y = h / 2 - (overview ? height / 2 : centerY) * scale;
      draw();
    }

    function fit() {
      overview = true;
      resize();
      if (!viewWidth || !viewHeight) return;
      scale = minScale;
      x = (viewWidth - width * scale) / 2;
      y = (viewHeight - height * scale) / 2;
      draw();
    }

    function focus(box, requestedScale = 1) {
      if (!box || ![box.x, box.y, box.w, box.h, requestedScale].every(Number.isFinite)) return;
      resize();
      if (!viewWidth || !viewHeight || requestedScale <= 0 || box.w < 0 || box.h < 0) return;
      const boxScale = Math.min((viewWidth - 2 * gutter) / (box.w || 1), (viewHeight - 2 * gutter) / (box.h || 1));
      scale = clamp(Math.min(requestedScale, boxScale), minScale, 4);
      overview = scale === minScale;
      x = viewWidth / 2 - (box.x + box.w / 2) * scale;
      y = viewHeight / 2 - (box.y + box.h / 2) * scale;
      draw();
    }

    // Keep the world point under the first anchor at the second anchor after scaling.
    function zoomAt(factor, from, to = from) {
      if (!Number.isFinite(factor) || factor <= 0 || !viewWidth || !viewHeight) return;
      const next = clamp(scale * factor, minScale, 4);
      x = to.x - (from.x - x) * (next / scale);
      y = to.y - (from.y - y) * (next / scale);
      scale = next;
      overview = scale === minScale;
      draw();
    }

    function zoom(factor) {
      resize();
      zoomAt(factor, {x: viewWidth / 2, y: viewHeight / 2});
    }

    function localPoint(e) {
      const rect = viewport.getBoundingClientRect();
      return {x: e.clientX - rect.left - viewport.clientLeft, y: e.clientY - rect.top - viewport.clientTop};
    }

    listen('wheel', e => {
      if (e.target.closest?.(controls) && !world.contains(e.target)) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewHeight : 1;
      const delta = e.deltaY || e.deltaX;
      if (!delta) return;
      e.preventDefault();
      zoomAt(Math.exp(-clamp(delta * unit * 0.002, -1, 1)), localPoint(e));
    }, {passive: false});

    function beginDrag() {
      dragging = true;
      viewport.classList.add('is-panning');
      for (const id of pointers.keys()) {
        if (!viewport.hasPointerCapture(id)) viewport.setPointerCapture(id);
      }
    }

    listen('pointerdown', e => {
      if (!pointers.size) suppressClickUntil = 0;
      if (e.button !== 0 || pointers.size >= 2) return;
      const control = e.target.closest?.(controls);
      if (control && (e.pointerType === 'mouse' || !world.contains(control))) return;
      if (e.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
      const point = localPoint(e);
      pointers.set(e.pointerId, {start: point, point});
      if (!control) {
        viewport.focus({preventScroll: true});
        viewport.setPointerCapture(e.pointerId);
      }
      if (pointers.size === 2) beginDrag();
    });

    listen('pointermove', e => {
      const current = pointers.get(e.pointerId);
      if (!current) return;
      const prev = current.point, point = localPoint(e);
      current.point = point;
      if (pointers.size === 2) {
        const otherId = [...pointers.keys()].find(id => id !== e.pointerId);
        const other = pointers.get(otherId).point;
        const oldDistance = Math.hypot(prev.x - other.x, prev.y - other.y);
        const newDistance = Math.hypot(point.x - other.x, point.y - other.y);
        const midpoint = p => ({x: (p.x + other.x) / 2, y: (p.y + other.y) / 2});
        zoomAt(oldDistance >= 1 && newDistance >= 1 ? newDistance / oldDistance : 1, midpoint(prev), midpoint(point));
      } else {
        const anchor = dragging ? prev : current.start;
        const dx = point.x - anchor.x, dy = point.y - anchor.y;
        if (!dragging) {
          if (Math.hypot(dx, dy) < 5) return;
          beginDrag();
        }
        x += dx;
        y += dy;
        draw();
      }
      e.preventDefault();
    });

    function endPointer(e) {
      if (!pointers.delete(e.pointerId)) return;
      if (pointers.size) return;
      if (dragging) suppressClickUntil = performance.now() + 500;
      dragging = false;
      viewport.classList.remove('is-panning');
    }
    listen('pointerup', endPointer);
    listen('pointercancel', endPointer);
    listen('lostpointercapture', e => {
      if (e.target === viewport) endPointer(e);
    });
    listen('click', e => {
      if (e.detail > 0 && performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, {capture: true});

    listen('keydown', e => {
      if (e.target !== viewport || e.ctrlKey || e.altKey || e.metaKey) return;
      const step = e.shiftKey ? 160 : 64;
      switch (e.key) {
        case '+': case '=': zoom(1.25); break;
        case '-': case '_': zoom(0.8); break;
        case 'Home': case '0': fit(); break;
        case 'ArrowLeft': x += step; draw(); break;
        case 'ArrowRight': x -= step; draw(); break;
        case 'ArrowUp': y += step; draw(); break;
        case 'ArrowDown': y -= step; draw(); break;
        default: return;
      }
      e.preventDefault();
    });

    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    function dispose() {
      if (subscription.signal.aborted) return;
      subscription.abort();
      observer.disconnect();
      for (const id of pointers.keys()) {
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      }
      pointers.clear();
      viewport.classList.remove('is-panning');
    }
    fit();
    return {fit, focus, zoom, getScale: () => scale, dispose};
  };
})();
