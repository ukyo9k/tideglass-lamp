// world.js — the game's state and the puzzle rules. One clear job: know
// what is true in the lamp room and decide what a click means.

export const HOTSPOTS = {
  lamp: { id: 'lamp', label: 'The Tideglass Lamp', x: 640, y: 250, r: 118 },
  cabinet: { id: 'cabinet', label: 'The Locked Cabinet', x: 205, y: 420, r: 105 },
  pip: { id: 'pip', label: 'Pip the Cat', x: 1020, y: 585, r: 78 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from Wren’s pocket.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, smelling of pine and rain.' },
  striker: { id: 'striker', name: 'Flint Striker', blurb: 'One good spark lives in it.' },
};

export function freshState() {
  return {
    inventory: ['key', 'oil'],
    selected: null,
    lampOiled: false,
    cabinetOpen: false,
    strikerTaken: false,
    lampLit: false,
    won: false,
    pipPetted: false,
    pipPerched: false,
    moves: 0,
    speaker: 'Wren',
    line: 'The lamp is dark, the bay is blind, and the storm is coming. Oil it, then find me a spark.',
  };
}

export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
}

// The one puzzle, in three honest steps: oil the lamp, unlock the cabinet
// for the flint striker, strike the lamp alight.
export function useLamp(state) {
  if (state.lampLit) {
    say(state, 'Wren', 'There she burns. Every ship for ten miles can see Marrow Bay now.');
    return;
  }
  if (state.selected === 'oil' && !state.lampOiled) {
    state.lampOiled = true;
    state.selected = null;
    say(state, 'Wren', 'Oil glugs into the reservoir. The wick drinks it up, dark and ready.');
    return;
  }
  if (state.selected === 'striker' && state.lampOiled) {
    state.lampLit = true;
    state.won = true;
    state.selected = null;
    say(state, 'Wren', 'SPARK — and the Tideglass Lamp wakes! Light spills across the whole bay!');
    return;
  }
  if (state.selected === 'striker' && !state.lampOiled) {
    say(state, 'Wren', 'A spark with nothing to catch. The lamp is dry as bone — oil it first.');
    return;
  }
  if (state.selected === 'key') {
    say(state, 'Wren', 'The key is for a lock, not a lamp. The cabinet, maybe — it has sulked locked all week.');
    return;
  }
  if (!state.lampOiled) {
    say(state, 'Wren', 'Dry as bone. A lamp without oil is just a brass hat. Something to pour in, first.');
    return;
  }
  say(state, 'Wren', 'Oiled and waiting. Now it only wants a spark — flint, steel, anything that bites.');
}

export function useCabinet(state) {
  if (state.cabinetOpen) {
    if (state.strikerTaken) {
      say(state, 'Wren', 'Empty now, except the smell of old rope and my grandmother’s labels.');
    } else {
      say(state, 'Wren', 'The striker is still in there, glinting. Take it.');
    }
    return;
  }
  if (state.selected === 'key') {
    state.cabinetOpen = true;
    state.selected = null;
    if (!state.strikerTaken) {
      takeItem(state, 'striker');
      state.strikerTaken = true;
    }
    say(state, 'Wren', 'Click — the lock gives up! And look: the flint striker, right where Gran left it.');
    return;
  }
  if (state.selected === 'oil') {
    say(state, 'Wren', 'Oil the cabinet? It is locked, not thirsty. The key, Wren. Use the key.');
    return;
  }
  if (state.selected === 'striker') {
    say(state, 'Wren', 'No lock here wants striking. The cabinet wants the brass key.');
    return;
  }
  say(state, 'Wren', 'Locked tight. Something in here rattles when I shake it — the key should fit.');
}

export function usePip(state) {
  if (!state.pipPetted) {
    state.pipPetted = true;
    state.pipPerched = true;
    say(state, 'Pip', 'Mrrrp! Pip hops onto the workbench to supervise. A cat’s job is never done.');
    return;
  }
  if (state.lampLit) {
    say(state, 'Pip', 'Pip curls up in the lamplight, purring like a tiny engine. The bay is safe tonight.');
    return;
  }
  if (state.cabinetOpen) {
    say(state, 'Wren', 'Pip has already claimed the open cabinet as his new house. Cats. Honestly.');
    return;
  }
  say(state, 'Pip', 'Purrr. Pip head-butts Wren’s hand. Even a lighthouse keeper needs a second pair of eyes.');
}

export function useHotspot(state, id) {
  state.moves += 1;
  if (id === 'lamp') useLamp(state);
  else if (id === 'cabinet') useCabinet(state);
  else if (id === 'pip') usePip(state);
}

export function hotspotCenter(state, id) {
  // Pip moves when petted: the hotspot follows the cat, not the rug.
  if (id === 'pip' && state.pipPerched) return { x: 1030, y: 478 };
  const h = HOTSPOTS[id];
  return { x: h.x, y: h.y };
}

export function hotspotAt(state, x, y) {
  for (const h of Object.values(HOTSPOTS)) {
    const c = hotspotCenter(state, h.id);
    const dx = x - c.x;
    const dy = y - c.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Inventory strip slots, laid out by render.js too — keep the geometry here
// so input and render always agree.
export function inventorySlots(state) {
  const slots = [];
  const w = 86;
  const gap = 14;
  const total = state.inventory.length * w + (state.inventory.length - 1) * gap;
  let x = 640 - total / 2;
  const y = 742;
  for (const id of state.inventory) {
    slots.push({ id, x, y, w, h: 52 });
    x += w + gap;
  }
  return slots;
}

export function slotAt(state, x, y) {
  for (const s of inventorySlots(state)) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}
