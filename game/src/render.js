// render.js — paints the whole game on the canvas: the lamp room, Wren,
// Pip, the hotspots, the dialogue bar and the inventory strip. All art is
// drawn here in code; no image files are loaded anywhere.

import { HOTSPOTS, ITEMS, inventorySlots, hotspotCenter } from './world.js';
import { GAME_TITLE, GAME_SUBTITLE, WIN_BANNER, WIN_SUB, selectedHint, progressNote, winLine } from './dialogue.js';

const W = 1280;
const H = 800;
const SCENE_H = 640;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawSky(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  if (state.lampLit) {
    g.addColorStop(0, '#2c3a6e');
    g.addColorStop(0.6, '#7a5a8c');
    g.addColorStop(1, '#e8a54b');
  } else {
    g.addColorStop(0, '#141a38');
    g.addColorStop(0.6, '#3a2c5e');
    g.addColorStop(1, '#6e3f5e');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
  // Stars, twinkling.
  ctx.fillStyle = '#fff8e0';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + 41) % W;
    const y = (i * 97 + 23) % 300;
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t / 700 + i));
    ctx.globalAlpha = a;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  // The moon, low over the bay.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(1120, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath();
  ctx.arc(1106, 98, 9, 0, Math.PI * 2);
  ctx.arc(1132, 122, 6, 0, Math.PI * 2);
  ctx.fill();
  // The sea, through the great window.
  const sea = ctx.createLinearGradient(0, 380, 0, 470);
  sea.addColorStop(0, '#274b63');
  sea.addColorStop(1, '#16283e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, W, 90);
  ctx.strokeStyle = 'rgba(232, 226, 208, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 396 + i * 15;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) {
      ctx.lineTo(x, y + Math.sin((x + t / 30 + i * 60) / 90) * 3);
    }
    ctx.stroke();
  }
  // Distant ships' lights.
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(300, 402, 5, 5);
  ctx.fillRect(880, 418, 5, 5);
}

function drawRoom(ctx, state, t) {
  // Back wall panels.
  ctx.fillStyle = '#241d33';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < W; x += 128) ctx.fillRect(x, 0, 2, SCENE_H);
  drawSky(ctx, state, t);
  // Round window frames.
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(150, 150, 105, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(150, 45);
  ctx.lineTo(150, 255);
  ctx.moveTo(45, 150);
  ctx.lineTo(255, 150);
  ctx.stroke();
  // Wooden floor.
  const floor = ctx.createLinearGradient(0, 470, 0, SCENE_H);
  floor.addColorStop(0, '#5a4028');
  floor.addColorStop(1, '#332414');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 500; y < SCENE_H; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Rug under Pip.
  ctx.fillStyle = '#7a2e3a';
  rr(ctx, 920, 585, 220, 48, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, 932, 593, 196, 32, 12);
  ctx.stroke();
}

function drawLamp(ctx, state, t) {
  const cx = 640;
  const cy = 250;
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.75)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 330, cy - 330, 660, 660);
    // Light beams.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255, 220, 130, 0.10)';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(420, -26);
      ctx.lineTo(420, 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // Brass base and pedestal.
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, cx - 95, 400, 190, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#a8823a';
  ctx.fillRect(cx - 14, 340, 28, 62);
  // Glass chamber.
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#9fb2c8';
  rr(ctx, cx - 78, 150, 156, 195, 26);
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#fff6cf' : 'rgba(255,255,255,0.35)';
  rr(ctx, cx - 58, 168, 26, 160, 12);
  ctx.fill();
  // The wick and flame.
  if (state.lampOiled || state.lampLit) {
    ctx.fillStyle = '#3a2a18';
    ctx.fillRect(cx - 4, 320, 8, 24);
  }
  if (state.lampLit) {
    const flick = Math.sin(t / 130) * 6;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.moveTo(cx, 268 + flick);
    ctx.quadraticCurveTo(cx + 26, 300, cx, 322);
    ctx.quadraticCurveTo(cx - 26, 300, cx, 268 + flick);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.moveTo(cx, 284);
    ctx.quadraticCurveTo(cx + 12, 302, cx, 316);
    ctx.quadraticCurveTo(cx - 12, 302, cx, 284);
    ctx.fill();
  }
  // Brass frame bars and cap.
  ctx.strokeStyle = '#6e5222';
  ctx.lineWidth = 7;
  rr(ctx, cx - 78, 150, 156, 195, 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, 150);
  ctx.lineTo(cx, 345);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.moveTo(cx - 92, 152);
  ctx.lineTo(cx + 92, 152);
  ctx.lineTo(cx + 52, 108);
  ctx.lineTo(cx - 52, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(cx, 100, 12, 0, Math.PI * 2);
  ctx.fill();
  // A small plaque: the lamp's name.
  ctx.fillStyle = '#2c2113';
  rr(ctx, cx - 62, 428, 124, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDEGLASS', cx, 446);
}

function drawCabinet(ctx, state) {
  const x = 120;
  const y = 300;
  const w = 170;
  const h = 240;
  ctx.fillStyle = '#4a2f1d';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 8);
  ctx.stroke();
  // Shelves.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(x + 12, y + 78, w - 24, 8);
  ctx.fillRect(x + 12, y + 158, w - 24, 8);
  // Rope coils and jars on the shelves.
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 52, y + 52, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 52, y + 52, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7fae8a';
  rr(ctx, x + 105, y + 30, 34, 48, 6);
  ctx.fill();
  ctx.fillStyle = '#b06a3a';
  rr(ctx, x + 30, y + 108, 40, 50, 6);
  ctx.fill();
  // The door, swung open to the left on its hinge; the inside shows Gran's
  // note and the empty hook where the striker hung.
  if (state.cabinetOpen) {
    ctx.fillStyle = '#3a2413';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 8);
    ctx.lineTo(x - 46, y + 34);
    ctx.lineTo(x - 46, y + h - 34);
    ctx.lineTo(x + 8, y + h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 96, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8e2d0';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('— Gran’s note:', x + 22, y + 128);
    ctx.fillText('“Mind the lamp.”', x + 22, y + 150);
  } else {
    ctx.fillStyle = '#5d3d24';
    rr(ctx, x + 6, y + 6, w - 12, h - 12, 6);
    ctx.fill();
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 3;
    rr(ctx, x + 6, y + 6, w - 12, h - 12, 6);
    ctx.stroke();
    // Brass lock.
    ctx.fillStyle = '#c9a44a';
    rr(ctx, x + w / 2 - 16, y + h / 2 - 18, 32, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#2c2113';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2, 4, 12);
  }
}

function drawWorkbench(ctx) {
  ctx.fillStyle = '#4a2f1d';
  rr(ctx, 900, 500, 260, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(918, 526, 18, 60);
  ctx.fillRect(1124, 526, 18, 60);
  // Tools: a wrench, a brush, a coil of rope.
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(940, 494);
  ctx.lineTo(990, 494);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(1000, 488, 26, 12);
  ctx.strokeStyle = '#7fae8a';
  ctx.beginPath();
  ctx.moveTo(1060, 496);
  ctx.lineTo(1100, 480);
  ctx.stroke();
}

function drawPip(ctx, state, t) {
  const onBench = state.pipPerched;
  const x = onBench ? 1030 : 1020;
  const y = onBench ? 478 : 592;
  const s = onBench ? 0.85 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Tail, swishing when petted.
  const wag = state.pipPetted ? Math.sin(t / 180) * 8 : Math.sin(t / 900) * 3;
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, 8);
  ctx.quadraticCurveTo(-62, -6 + wag, -52, -28 + wag);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#d07a35';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#9a4e1e';
  ctx.lineWidth = 5;
  for (const sx of [-26, -8, 10, 28]) {
    ctx.beginPath();
    ctx.moveTo(sx, -22);
    ctx.lineTo(sx, -8);
    ctx.stroke();
  }
  // Head.
  ctx.fillStyle = '#d07a35';
  ctx.beginPath();
  ctx.arc(52, -16, 24, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(36, -34);
  ctx.lineTo(42, -52);
  ctx.lineTo(52, -36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(58, -36);
  ctx.lineTo(66, -52);
  ctx.lineTo(70, -32);
  ctx.closePath();
  ctx.fill();
  // Closed happy eyes, or open when unpetted.
  ctx.strokeStyle = '#2c2113';
  ctx.lineWidth = 2.5;
  if (state.pipPetted) {
    ctx.beginPath();
    ctx.arc(46, -18, 5, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(62, -18, 5, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2c2113';
    ctx.beginPath();
    ctx.arc(46, -18, 3, 0, Math.PI * 2);
    ctx.arc(62, -18, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nose and whiskers.
  ctx.fillStyle = '#b04a5e';
  ctx.beginPath();
  ctx.moveTo(72, -10);
  ctx.lineTo(78, -6);
  ctx.lineTo(72, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(44,33,19,0.7)';
  ctx.lineWidth = 1.5;
  for (const wy of [-14, -8]) {
    ctx.beginPath();
    ctx.moveTo(70, wy);
    ctx.lineTo(88, wy - 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWren(ctx, state, t) {
  const x = 430;
  const baseY = 622;
  const bob = Math.sin(t / 800) * 2;
  ctx.save();
  ctx.translate(x, baseY + bob);
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -190, 0, 0);
  cloak.addColorStop(0, '#2e6b6b');
  cloak.addColorStop(1, '#1d4545');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-58, -120, -30, -178);
  ctx.lineTo(30, -178);
  ctx.quadraticCurveTo(58, -120, 52, 0);
  ctx.closePath();
  ctx.fill();
  // Cloak trim and brass buttons.
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-58, -120, -30, -178);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(52, 0);
  ctx.quadraticCurveTo(58, -120, 30, -178);
  ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  for (const by of [-150, -120, -90]) {
    ctx.beginPath();
    ctx.arc(0, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head and hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -208, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -214, 27, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -238, 12, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim keeper's hat.
  ctx.fillStyle = '#2c2113';
  ctx.beginPath();
  ctx.ellipse(0, -230, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -234, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(-22, -238, 44, 5);
  // Face: eyes looking at the lamp, a small smile.
  ctx.fillStyle = '#2c2113';
  ctx.beginPath();
  ctx.arc(-9, -208, 2.5, 0, Math.PI * 2);
  ctx.arc(9, -208, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2113';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -198, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Arm pointing toward the lamp.
  ctx.strokeStyle = '#1d4545';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, -150);
  ctx.quadraticCurveTo(62, -138, 78, -158);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(80, -160, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspotRings(ctx, state, t, hover) {
  for (const h of Object.values(HOTSPOTS)) {
    const c = hotspotCenter(state, h.id);
    const pulse = 0.55 + 0.45 * Math.sin(t / 450 + c.x);
    const isHover = hover === h.id;
    const r = h.r * (isHover ? 1.06 : 1);
    ctx.save();
    ctx.strokeStyle = isHover ? '#ffe9a8' : `rgba(255, 214, 120, ${0.45 + pulse * 0.4})`;
    ctx.lineWidth = isHover ? 5 : 3;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -t / 40;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label chip. The cabinet's label changes once it stands open.
    ctx.font = 'bold 15px Georgia, serif';
    const label = h.id === 'cabinet' && state.cabinetOpen ? 'The Open Cabinet' : h.label;
    const tw = ctx.measureText(label).width;
    const lx = c.x - tw / 2 - 10;
    const ly = c.y + h.r - 6;
    ctx.fillStyle = isHover ? 'rgba(44, 33, 19, 0.95)' : 'rgba(20, 16, 30, 0.8)';
    rr(ctx, lx, ly, tw + 20, 28, 9);
    ctx.fill();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 1.5;
    rr(ctx, lx, ly, tw + 20, 28, 9);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(label, c.x, ly + 19);
    ctx.restore();
  }
}

function drawItemIcon(ctx, id, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  if (id === 'key') {
    ctx.strokeStyle = '#e8c96a';
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.arc(-size * 0.28, 0, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, 0);
    ctx.lineTo(size * 0.42, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.3, 0);
    ctx.lineTo(size * 0.3, size * 0.22);
    ctx.moveTo(size * 0.42, 0);
    ctx.lineTo(size * 0.42, size * 0.22);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7fae8a';
    rr(ctx, -size * 0.28, -size * 0.18, size * 0.5, size * 0.42, 5);
    ctx.fill();
    ctx.strokeStyle = '#5d8a6a';
    ctx.beginPath();
    ctx.moveTo(size * 0.22, -size * 0.1);
    ctx.lineTo(size * 0.42, -size * 0.32);
    ctx.stroke();
    ctx.fillStyle = '#c9a44a';
    ctx.fillRect(-size * 0.08, -size * 0.34, size * 0.16, size * 0.16);
  } else if (id === 'striker') {
    ctx.fillStyle = '#9aa4b0';
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.15);
    ctx.lineTo(0, -size * 0.3);
    ctx.lineTo(size * 0.3, size * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8c96a';
    ctx.beginPath();
    ctx.moveTo(-size * 0.05, size * 0.28);
    ctx.lineTo(size * 0.35, -size * 0.05);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(size * 0.38, -size * 0.08, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDialogue(ctx, state) {
  const y = 648;
  ctx.fillStyle = '#1c1626';
  rr(ctx, 16, y, W - 32, 82, 10);
  ctx.fill();
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 2;
  rr(ctx, 16, y, W - 32, 82, 10);
  ctx.stroke();
  // Portrait of whoever is speaking.
  const px = 62;
  const py = y + 41;
  ctx.fillStyle = state.speaker === 'Pip' ? '#d07a35' : '#2e6b6b';
  ctx.beginPath();
  ctx.arc(px, py, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 26, 0, Math.PI * 2);
  ctx.stroke();
  if (state.speaker === 'Pip') {
    ctx.fillStyle = '#d07a35';
    ctx.beginPath();
    ctx.moveTo(px - 16, py - 18);
    ctx.lineTo(px - 12, py - 30);
    ctx.lineTo(px - 4, py - 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px + 6, py - 20);
    ctx.lineTo(px + 12, py - 30);
    ctx.lineTo(px + 16, py - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c2113';
    ctx.beginPath();
    ctx.arc(px - 8, py - 2, 2.5, 0, Math.PI * 2);
    ctx.arc(px + 8, py - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c2113';
    ctx.beginPath();
    ctx.ellipse(px, py - 14, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(px, py + 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2113';
    ctx.beginPath();
    ctx.arc(px - 5, py, 2, 0, Math.PI * 2);
    ctx.arc(px + 5, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8c96a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.speaker.toUpperCase(), 104, y + 24);
  ctx.fillStyle = '#e8e2d0';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.line, W - 140);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 104, y + 50 + i * 22));
  // Progress note, right aligned.
  ctx.fillStyle = '#b9b09a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(progressNote(state), W - 34, y + 24);
}

function drawInventory(ctx, state) {
  const y = 736;
  ctx.fillStyle = '#241d33';
  rr(ctx, 16, y, W - 32, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 2;
  rr(ctx, 16, y, W - 32, 56, 10);
  ctx.stroke();
  ctx.fillStyle = '#e8c96a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 34, y + 34);
  ctx.fillStyle = '#b9b09a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(selectedHint(state), 150, y + 34);
  for (const slot of inventorySlots(state)) {
    const item = ITEMS[slot.id];
    const isSelected = state.selected === slot.id;
    ctx.fillStyle = isSelected ? '#4a3a1e' : '#332a44';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffe9a8' : '#6e5a3a';
    ctx.lineWidth = isSelected ? 3 : 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + 22, 34);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + 46);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 16, 30, 0.72)';
  rr(ctx, 330, 12, 620, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, 640, 36);
  ctx.fillStyle = '#b9b09a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, 640, 56);
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 30, 0.45)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = '#2c2113';
  rr(ctx, 340, 205, 600, 200, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 3;
  rr(ctx, 340, 205, 600, 200, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_BANNER, 640, 268);
  ctx.fillStyle = '#e8e2d0';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, WIN_SUB, 540);
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 304 + i * 26));
  ctx.fillStyle = '#b9b09a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(winLine(state.moves), 640, 360);
  ctx.fillStyle = '#c9a44a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 388);
}

export function render(ctx, state, t, hover) {
  ctx.clearRect(0, 0, W, H);
  drawRoom(ctx, state, t);
  drawCabinet(ctx, state);
  drawWorkbench(ctx);
  drawLamp(ctx, state, t);
  drawWren(ctx, state, t);
  drawPip(ctx, state, t);
  drawTitle(ctx);
  drawHotspotRings(ctx, state, t, hover);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.won) drawWin(ctx, state);
}
