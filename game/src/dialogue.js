// dialogue.js — every word the game speaks, in one place. Wren remembers
// what has happened: her lines change with the state of the room.

export const GAME_TITLE = 'The Tideglass Lamp';
export const GAME_SUBTITLE = 'A tiny point and click tale from Marrow Bay';

export const WIN_BANNER = 'THE LAMP IS LIT!';
export const WIN_SUB = 'Light spills across Marrow Bay. Every ship can find its way home.';

export function openingLine() {
  return 'The lamp is dark, the bay is blind, and the storm is coming. Oil it, then find me a spark.';
}

export function selectedHint(state) {
  if (!state.selected) return 'Nothing in hand. Click an item below to hold it.';
  const item = { key: 'Brass Key', oil: 'Oil Can', striker: 'Flint Striker' }[state.selected];
  if (state.selected === 'oil') return `Holding the ${item} — click the lamp to pour it in.`;
  if (state.selected === 'key') return `Holding the ${item} — click the cabinet to try the lock.`;
  return `Holding the ${item} — click the lamp to strike it alight.`;
}

export function progressNote(state) {
  if (state.lampLit) return 'The lamp burns. Marrow Bay is safe tonight.';
  const steps = [];
  steps.push(state.lampOiled ? 'lamp oiled' : 'lamp still dry');
  steps.push(state.cabinetOpen ? 'cabinet open' : 'cabinet still locked');
  steps.push(state.pipPetted ? 'Pip supervised' : 'Pip unimpressed');
  return `So far: ${steps.join(' · ')}.`;
}

export function winLine(moves) {
  return `It took ${moves} careful clicks, one stubborn lock, and a cat’s full supervision.`;
}
