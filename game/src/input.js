// input.js — one job: turn mouse and keyboard into game actions.
// Pointer coordinates are converted from page space into the canvas's
// 1280x800 space, then routed to a hotspot, an inventory slot, or nothing.

import { HOTSPOTS, hotspotAt, slotAt, selectItem, useHotspot, freshState } from './world.js';

function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function attachInput(canvas, state, onChange) {
  let hover = null;

  function refreshHover(event) {
    const p = toCanvas(canvas, event);
    const h = hotspotAt(state, p.x, p.y);
    const next = h ? h.id : null;
    if (next !== hover) {
      hover = next;
      canvas.style.cursor = hover || slotAt(state, p.x, p.y) ? 'pointer' : 'default';
      onChange();
    }
  }

  canvas.addEventListener('pointermove', refreshHover);

  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(canvas, event);
    const slot = slotAt(state, p.x, p.y);
    if (slot) {
      selectItem(state, slot.id);
      onChange();
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      useHotspot(state, h.id);
      onChange();
      return;
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === '1') useHotspot(state, 'lamp');
    else if (key === '2') useHotspot(state, 'cabinet');
    else if (key === '3') useHotspot(state, 'pip');
    else if (key === 'r') {
      const fresh = freshState();
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
    } else if (key >= '4' && key <= '6') {
      const idx = Number(key) - 4;
      const id = state.inventory[idx];
      if (id) selectItem(state, id);
      else return;
    } else {
      return;
    }
    onChange();
  });

  return {
    hovered() {
      return hover;
    },
  };
}

export { HOTSPOTS };
