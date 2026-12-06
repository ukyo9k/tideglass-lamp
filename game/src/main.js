// main.js — boots the game: owns the state, the animation loop, and the
// first paint. All game rules live in world.js, all painting in render.js.

import { freshState, selectItem, useHotspot } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export const state = freshState();

let needsDraw = true;
const input = attachInput(canvas, state, () => {
  needsDraw = true;
});

function draw(t) {
  render(ctx, state, t, input.hovered());
  needsDraw = false;
}

function loop(t) {
  // The scene twinkles and breathes, so redraw on a timer too.
  draw(t || 0);
  requestAnimationFrame(loop);
}

// A screenshot preset plays the game through its own rules, so a still can
// show a later state of the same code: ?state=cabinet | lit | pip.
function applyPreset() {
  const preset = new URLSearchParams(location.search).get('state');
  if (!preset) return;
  const click = (id) => useHotspot(state, id);
  if (preset === 'cabinet') {
    selectItem(state, 'key');
    click('cabinet');
  } else if (preset === 'lit') {
    selectItem(state, 'oil');
    click('lamp');
    selectItem(state, 'key');
    click('cabinet');
    selectItem(state, 'striker');
    click('lamp');
  } else if (preset === 'pip') {
    click('pip');
  }
}

// A small handle for the browser console and for automated play-testing.
window.__game = {
  state,
  clickHotspot(id) {
    useHotspot(state, id);
    needsDraw = true;
  },
  clickItem(id) {
    selectItem(state, id);
    needsDraw = true;
  },
};

applyPreset();
draw(0);
requestAnimationFrame(loop);
