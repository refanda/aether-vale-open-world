// All painting for AETHER VALE: terrain, roads, landmarks, characters and the dragon.
// Everything is drawn big, saturated and high-contrast so the world reads at a glance:
// a dominant hero on a horse, a long-bodied dragon, labelled landmarks, a golden route.

import { WORLD, BIOMES, ROUTE, DRAGON_ROUTE, LANDMARKS, HOUSES } from './world.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function labelPill(ctx, x, y, text, fill = 'rgba(12,16,32,0.88)', fg = '#ffffff', size = 17) {
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill;
  roundRect(ctx, x - w / 2, y - size - 7, w, size + 14, (size + 14) / 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - size / 2 + 1);
}

function drawGround(ctx, cam, details) {
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = b.accent;
    for (let i = 0; i < 26; i++) {
      const px = b.x + ((i * 373) % Math.max(1, b.w - 160));
      const py = b.y + ((i * 211) % Math.max(1, b.h - 90));
      ctx.beginPath();
      ctx.ellipse(px + 80, py + 45, 110, 42, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Mirror Lake with a bright rim and wave sparkle.
  const lake = ctx.createRadialGradient(3050, 1050, 60, 3050, 1050, 430);
  lake.addColorStop(0, '#7fd4ff');
  lake.addColorStop(0.75, '#2e9be6');
  lake.addColorStop(1, '#1b6fb8');
  ctx.fillStyle = lake;
  ctx.beginPath();
  ctx.ellipse(3050, 1050, 430, 330, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eaf7ff';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 14; i++) {
    const wx = 2720 + (i % 5) * 150, wy = 860 + Math.floor(i / 5) * 150;
    ctx.beginPath();
    ctx.arc(wx, wy, 34, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // River from the lake down to the desert.
  ctx.strokeStyle = '#3aa7e8';
  ctx.lineWidth = 54;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2900, 1350);
  ctx.quadraticCurveTo(2750, 1750, 2450, 2150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(2900, 1350);
  ctx.quadraticCurveTo(2750, 1750, 2450, 2150);
  ctx.stroke();
  // Flowers and rocks.
  for (const f of details.flowers) {
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ae';
    ctx.beginPath(); ctx.arc(f.x, f.y, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of details.rocks) {
    ctx.fillStyle = '#8d99ae';
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.s, r.s * 0.62, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8c4d4';
    ctx.beginPath(); ctx.ellipse(r.x - r.s * 0.25, r.y - r.s * 0.2, r.s * 0.5, r.s * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  for (const c of details.cacti) drawCactus(ctx, c.x, c.y, c.s);
}

function drawCactus(ctx, x, y, s) {
  ctx.fillStyle = '#2e8b57';
  roundRect(ctx, x - 9 * s, y - 58 * s, 18 * s, 62 * s, 9 * s); ctx.fill();
  roundRect(ctx, x - 30 * s, y - 42 * s, 12 * s, 30 * s, 6 * s); ctx.fill();
  roundRect(ctx, x + 18 * s, y - 50 * s, 12 * s, 36 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#ff6b9d';
  ctx.beginPath(); ctx.arc(x, y - 62 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

function drawRoute(ctx, points, color, width, dash) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawTerrain(ctx, cam, details, time) {
  drawGround(ctx, cam, details);
  drawRoute(ctx, ROUTE, '#c9a35c', 74);
  drawRoute(ctx, ROUTE, '#e8cf8f', 56);
  drawRoute(ctx, ROUTE, 'rgba(255,244,190,0.9)', 7, [26, 30]);
  drawRoute(ctx, DRAGON_ROUTE, '#8a6d3b', 52);
  drawRoute(ctx, DRAGON_ROUTE, '#b08d4f', 38);
  // Lamps along the golden route, glowing as dusk falls.
  for (const l of details.lamps) {
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(l.x - 3, l.y - 34, 6, 36);
    const glow = ctx.createRadialGradient(l.x, l.y - 42, 2, l.x, l.y - 42, 42);
    glow.addColorStop(0, 'rgba(255,220,120,0.95)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(l.x, l.y - 42, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe082';
    ctx.beginPath(); ctx.arc(l.x, l.y - 42, 9, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTree(ctx, t) {
  const { x, y, s } = t;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 6 * s, 34 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(x - 6 * s, y - 30 * s, 12 * s, 34 * s);
  if (t.pine) {
    const greens = ['#14532d', '#1b6b3a', '#22804a'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      const w = (52 - i * 13) * s, top = y - (118 - i * 34) * s;
      ctx.beginPath();
      ctx.moveTo(x - w, top + 62 * s);
      ctx.lineTo(x, top);
      ctx.lineTo(x + w, top + 62 * s);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ['#2f9e44', '#37b24d', '#51cf66'];
    const blobs = [[0, -78, 46], [-36, -52, 34], [36, -52, 34], [0, -40, 38]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = greens[i % 3];
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#ff8787';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.sin(i * 2.4 + t.hue * 9) * 34 * s, y - 62 * s + Math.cos(i * 1.7) * 26 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawHouse(ctx, x, y, i) {
  const roofs = ['#c0392b', '#8e44ad', '#2471a3', '#ca6f1e'];
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(x - 62, y + 34, 132, 16);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(x - 58, y - 34, 116, 76);
  ctx.fillStyle = roofs[i % roofs.length];
  ctx.beginPath();
  ctx.moveTo(x - 74, y - 30); ctx.lineTo(x, y - 96); ctx.lineTo(x + 74, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(x - 15, y - 2, 30, 44);
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(x - 44, y - 14, 22, 22);
  ctx.fillRect(x + 24, y - 14, 22, 22);
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
  ctx.strokeRect(x - 44, y - 14, 22, 22);
  ctx.strokeRect(x + 24, y - 14, 22, 22);
}

export function drawCastle(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 108, 230, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aebfd1';
  ctx.fillRect(x - 170, y - 60, 340, 168);
  ctx.fillStyle = '#8fa5ba';
  for (let i = 0; i < 9; i++) ctx.fillRect(x - 170 + i * 40, y - 88, 26, 34);
  for (const dx of [-190, 190]) {
    ctx.fillStyle = '#b9cadd';
    ctx.fillRect(x + dx - 42, y - 190, 84, 298);
    ctx.fillStyle = '#7d3c98';
    ctx.beginPath();
    ctx.moveTo(x + dx - 58, y - 186); ctx.lineTo(x + dx, y - 292); ctx.lineTo(x + dx + 58, y - 186);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 292); ctx.lineTo(x + dx + 46, y - 276); ctx.lineTo(x + dx, y - 260);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(x + dx - 13, y - 140, 26, 40);
  }
  ctx.fillStyle = '#c9d8e6';
  ctx.fillRect(x - 62, y - 210, 124, 318);
  ctx.fillStyle = '#6c3483';
  ctx.beginPath();
  ctx.moveTo(x - 80, y - 206); ctx.lineTo(x, y - 330); ctx.lineTo(x + 80, y - 206);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.moveTo(x, y - 330); ctx.lineTo(x + 58, y - 312); ctx.lineTo(x, y - 294);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe082';
  ctx.beginPath(); ctx.arc(x, y - 150, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7d6608'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 108); ctx.lineTo(x - 42, y + 18);
  ctx.quadraticCurveTo(x, y - 26, x + 42, y + 18); ctx.lineTo(x + 42, y + 108);
  ctx.closePath(); ctx.fill();
}

export function drawMountain(ctx, x, y, s = 1) {
  ctx.fillStyle = '#7f8c9b';
  ctx.beginPath();
  ctx.moveTo(x - 260 * s, y + 150 * s); ctx.lineTo(x, y - 260 * s); ctx.lineTo(x + 260 * s, y + 150 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#95a5b8';
  ctx.beginPath();
  ctx.moveTo(x, y - 260 * s); ctx.lineTo(x + 260 * s, y + 150 * s); ctx.lineTo(x + 40 * s, y + 150 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - 82 * s, y - 128 * s); ctx.lineTo(x, y - 260 * s); ctx.lineTo(x + 82 * s, y - 128 * s);
  ctx.lineTo(x + 34 * s, y - 152 * s); ctx.lineTo(x, y - 118 * s); ctx.lineTo(x - 38 * s, y - 154 * s);
  ctx.closePath(); ctx.fill();
}

export function drawPyramid(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 128, 270, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x - 250, y + 130); ctx.lineTo(x, y - 220); ctx.lineTo(x + 250, y + 130);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b9822e';
  ctx.beginPath();
  ctx.moveTo(x, y - 220); ctx.lineTo(x + 250, y + 130); ctx.lineTo(x + 30, y + 130);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,72,20,0.45)'; ctx.lineWidth = 5;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(x - 250 + 250 * t, y + 130 - 350 * t);
    ctx.lineTo(x + 250 - 250 * t, y + 130 - 350 * t);
    ctx.stroke();
  }
  ctx.fillStyle = '#59d7ff';
  ctx.beginPath();
  ctx.moveTo(x, y - 258); ctx.lineTo(x + 22, y - 218); ctx.lineTo(x, y - 182); ctx.lineTo(x - 22, y - 218);
  ctx.closePath(); ctx.fill();
}

export function drawShrine(ctx, x, y, time) {
  ctx.fillStyle = '#e8e3d5';
  ctx.beginPath(); ctx.ellipse(x, y + 60, 170, 44, 0, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-120, -40, 40, 120]) {
    ctx.fillStyle = '#f4efe0';
    ctx.fillRect(x + dx - 16, y - 110, 32, 168);
    ctx.fillStyle = '#d4ac0d';
    ctx.fillRect(x + dx - 22, y - 126, 44, 18);
  }
  ctx.fillStyle = '#b7950b';
  ctx.beginPath();
  ctx.moveTo(x - 170, y - 122); ctx.lineTo(x, y - 196); ctx.lineTo(x + 170, y - 122);
  ctx.closePath(); ctx.fill();
  drawCrystal(ctx, x, y - 40 + Math.sin(time * 2) * 8, 1.5);
}

export function drawCrystal(ctx, x, y, s = 1) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 86 * s);
  glow.addColorStop(0, 'rgba(120,225,255,0.85)');
  glow.addColorStop(1, 'rgba(120,225,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 86 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#59d7ff';
  ctx.beginPath();
  ctx.moveTo(x, y - 62 * s); ctx.lineTo(x + 34 * s, y - 8 * s); ctx.lineTo(x + 16 * s, y + 54 * s);
  ctx.lineTo(x - 16 * s, y + 54 * s); ctx.lineTo(x - 34 * s, y - 8 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9f6ff';
  ctx.beginPath();
  ctx.moveTo(x, y - 62 * s); ctx.lineTo(x + 16 * s, y - 4 * s); ctx.lineTo(x, y + 40 * s); ctx.lineTo(x - 15 * s, y - 6 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * s; ctx.stroke();
}

export function drawLandmarks(ctx, time) {
  drawMountain(ctx, 900, 300, 1.05);
  drawMountain(ctx, 420, 340, 0.72);
  drawMountain(ctx, 1450, 320, 0.8);
  drawMountain(ctx, 2600, 300, 0.9);
  drawMountain(ctx, 3250, 330, 0.75);
  drawCastle(ctx, 1825, 820);
  HOUSES.forEach(([x, y], i) => drawHouse(ctx, x, y, i));
  drawPyramid(ctx, 2900, 2150);
  drawShrine(ctx, 1825, 2150, time);
  for (const lm of LANDMARKS) {
    if (lm.kind === 'lake') labelPill(ctx, lm.x, lm.y - 330, '≈ ' + lm.name, 'rgba(10,60,110,0.9)', '#bfe9ff', 21);
    else if (lm.kind === 'dragon') labelPill(ctx, lm.x, lm.y - 300, '🐲 ' + lm.name, 'rgba(60,10,80,0.92)', '#f5c6ff', 21);
    else if (lm.kind === 'mountain') labelPill(ctx, lm.x, lm.y - 300, '▲ ' + lm.name, 'rgba(30,50,80,0.9)', '#ffffff', 21);
    else labelPill(ctx, lm.x, lm.y - (lm.kind === 'castle' ? 372 : 300), '★ ' + lm.name, 'rgba(70,45,5,0.92)', '#ffe082', 21);
  }
}

export function drawHorse(ctx, x, y, s, dir, gallop) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 58, 92, 17, 0, 0, Math.PI * 2); ctx.fill();
  const legSwing = Math.sin(gallop) * 22;
  ctx.strokeStyle = '#7b4a21';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  for (const [lx, ph] of [[-58, 0], [-34, Math.PI], [48, Math.PI], [70, 0]]) {
    ctx.beginPath();
    ctx.moveTo(lx, 22);
    ctx.lineTo(lx + Math.sin(gallop + ph) * 20, 62);
    ctx.stroke();
  }
  ctx.fillStyle = '#96622c';
  ctx.beginPath(); ctx.ellipse(0, 0, 88, 42, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a9713a';
  ctx.beginPath(); ctx.ellipse(-8, -10, 74, 32, -0.05, 0, Math.PI * 2); ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#96622c';
  ctx.beginPath();
  ctx.moveTo(52, -28); ctx.lineTo(104, -86); ctx.lineTo(132, -70); ctx.lineTo(86, 8);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(126, -72, 40, 21, 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7b4a21';
  ctx.beginPath(); ctx.ellipse(152, -52, 17, 12, 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b2410';
  ctx.beginPath(); ctx.arc(118, -82, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.moveTo(92, -104); ctx.lineTo(106, -132); ctx.lineTo(116, -100);
  ctx.closePath(); ctx.fill();
  // Mane and tail.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.moveTo(98, -104); ctx.quadraticCurveTo(52, -78, 44, -18);
  ctx.quadraticCurveTo(66, -58, 84, -70); ctx.quadraticCurveTo(76, -34, 84, -8);
  ctx.quadraticCurveTo(98, -52, 112, -88);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-84, -24); ctx.quadraticCurveTo(-132, 6, -118, 62);
  ctx.quadraticCurveTo(-96, 22, -70, 8);
  ctx.closePath(); ctx.fill();
  // Saddle blanket and saddle.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, -42, -46, 84, 52, 10); ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(-42, 0, 84, 8);
  ctx.fillStyle = '#6d4c2f';
  roundRect(ctx, -30, -58, 60, 26, 9); ctx.fill();
  ctx.restore();
}

export function drawHero(ctx, x, y, s, dir, walk, riding) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  const bob = riding ? Math.sin(walk * 2) * 3 : Math.abs(Math.sin(walk)) * -5;
  ctx.translate(0, bob);
  // Golden ring at the feet: the hero always reads as the player.
  ctx.strokeStyle = '#ffd93d';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, riding ? 6 : 52, 46, 14, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,61,0.45)';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.ellipse(0, riding ? 6 : 52, 52, 17, 0, 0, Math.PI * 2); ctx.stroke();
  if (!riding) {
    const step = Math.sin(walk) * 16;
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 18); ctx.lineTo(-10 + step, 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 18); ctx.lineTo(12 - step, 50); ctx.stroke();
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath(); ctx.ellipse(-10 + step, 54, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12 - step, 54, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-30, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(36, 32); ctx.stroke();
  }
  // Red cloak flowing behind.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.quadraticCurveTo(-64, -20, -56, 34);
  ctx.quadraticCurveTo(-30, 16, -14, 26);
  ctx.closePath(); ctx.fill();
  // Tunic, belt, chest emblem.
  ctx.fillStyle = '#2471a3';
  roundRect(ctx, -26, -62, 52, 78, 16); ctx.fill();
  ctx.fillStyle = '#1a5276';
  roundRect(ctx, -26, -62, 52, 26, 14); ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.moveTo(0, -54); ctx.lineTo(11, -36); ctx.lineTo(0, -20); ctx.lineTo(-11, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(-26, 2, 52, 12);
  ctx.fillStyle = '#f7dc6f';
  ctx.fillRect(-8, 3, 16, 10);
  // Shield arm.
  ctx.fillStyle = '#a93226';
  ctx.beginPath();
  ctx.moveTo(-46, -44); ctx.lineTo(-18, -44); ctx.lineTo(-20, 2);
  ctx.quadraticCurveTo(-32, 18, -44, 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#f7dc6f';
  ctx.beginPath(); ctx.arc(-32, -20, 8, 0, Math.PI * 2); ctx.fill();
  // Sword arm raised.
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(24, -48); ctx.lineTo(48, -74); ctx.stroke();
  ctx.strokeStyle = '#dfe6ee';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(48, -74); ctx.lineTo(92, -122); ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(52, -78); ctx.lineTo(92, -122); ctx.stroke();
  ctx.strokeStyle = '#b7950b';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(38, -62); ctx.lineTo(58, -86); ctx.stroke();
  // Head, hair, determined face.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(2, -86, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath(); ctx.arc(0, -98, 28, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-24, -84, 9, 20, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(-24, -112, 52, 9);
  ctx.fillStyle = '#59d7ff';
  ctx.beginPath();
  ctx.moveTo(2, -122); ctx.lineTo(10, -108); ctx.lineTo(2, -96); ctx.lineTo(-6, -108);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b2631';
  ctx.beginPath(); ctx.arc(13, -86, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1b2631'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(6, -96); ctx.lineTo(19, -93); ctx.stroke();
  ctx.strokeStyle = '#a93226';
  ctx.beginPath(); ctx.arc(12, -72, 7, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
  labelPill(ctx, x, y - 138 * s, '▼ YOU', 'rgba(12,16,32,0.92)', '#ffd93d', Math.round(19 * Math.min(1.25, s)));
}

export function drawVillager(ctx, npc, time) {
  const bob = Math.sin(time * 2.4 + npc.x) * 3;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y + 42, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.color;
  roundRect(ctx, npc.x - 21, npc.y - 34 + bob, 42, 72, 15); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 56 + bob, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 66 + bob, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b2631';
  ctx.beginPath(); ctx.arc(npc.x - 7, npc.y - 54 + bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(npc.x + 7, npc.y - 54 + bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a93226'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 44 + bob, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  labelPill(ctx, npc.x, npc.y - 92 + bob, npc.name, 'rgba(12,16,32,0.88)', '#ffffff', 16);
}

// Vexalith: long horizontal body, long neck, big toothed head, scalloped purple wings,
// golden back spikes and horns, clawed legs, spade tail. Reads as a dragon at 300px.
export function drawDragon(ctx, x, y, s, time, hurt) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.6) * 10);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(10, 128, 250, 34, 0, 0, Math.PI * 2); ctx.fill();
  const flap = Math.sin(time * 3.2) * 26;
  // Far wing.
  ctx.fillStyle = '#6c3483';
  ctx.beginPath();
  ctx.moveTo(-30, -70);
  ctx.quadraticCurveTo(-190, -230 - flap, -330, -190 - flap);
  ctx.quadraticCurveTo(-270, -120, -300, -60);
  ctx.quadraticCurveTo(-230, -92, -210, -30);
  ctx.quadraticCurveTo(-140, -70, -90, -16);
  ctx.closePath(); ctx.fill();
  // Tail with spade tip.
  ctx.strokeStyle = '#7d3c98';
  ctx.lineWidth = 44; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-210, 18);
  ctx.quadraticCurveTo(-330, 44, -398, -28);
  ctx.stroke();
  ctx.fillStyle = '#a569bd';
  ctx.beginPath();
  ctx.moveTo(-398, -96); ctx.lineTo(-352, -30); ctx.lineTo(-398, 26); ctx.lineTo(-444, -30);
  ctx.closePath(); ctx.fill();
  // Legs with claws.
  ctx.strokeStyle = '#6c3483';
  ctx.lineWidth = 34;
  for (const lx of [-150, -70, 96, 168]) {
    ctx.beginPath(); ctx.moveTo(lx, 52); ctx.lineTo(lx + 8, 118); ctx.stroke();
    ctx.fillStyle = '#f7dc6f';
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(lx + c * 16 - 7, 122); ctx.lineTo(lx + c * 16 + 4, 146); ctx.lineTo(lx + c * 16 + 12, 120);
      ctx.closePath(); ctx.fill();
    }
  }
  // Long body with belly scales.
  const body = ctx.createLinearGradient(0, -90, 0, 90);
  body.addColorStop(0, hurt ? '#c86dd7' : '#9b59b6');
  body.addColorStop(1, '#6c3483');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 238, 92, -0.04, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8daef';
  ctx.beginPath(); ctx.ellipse(18, 42, 178, 48, -0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(108,52,131,0.5)'; ctx.lineWidth = 4;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(18 + i * 38, 30, 24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Golden back spikes.
  ctx.fillStyle = '#f1c40f';
  for (let i = 0; i < 9; i++) {
    const sx = -196 + i * 48;
    const sy = -78 + Math.abs(i - 4) * 7;
    ctx.beginPath();
    ctx.moveTo(sx - 20, sy + 26); ctx.lineTo(sx + 4, sy - 44); ctx.lineTo(sx + 26, sy + 24);
    ctx.closePath(); ctx.fill();
  }
  // Near wing, scalloped purple membrane.
  ctx.fillStyle = '#8e44ad';
  ctx.beginPath();
  ctx.moveTo(30, -66);
  ctx.quadraticCurveTo(-60, -268 - flap, -238, -252 - flap);
  ctx.quadraticCurveTo(-188, -168, -224, -96);
  ctx.quadraticCurveTo(-152, -128, -136, -56);
  ctx.quadraticCurveTo(-70, -96, -34, -28);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5b2c6f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(30, -66); ctx.quadraticCurveTo(-60, -268 - flap, -238, -252 - flap); ctx.stroke();
  // Long neck rising to the head.
  ctx.strokeStyle = '#8e44ad';
  ctx.lineWidth = 76; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(188, -28);
  ctx.quadraticCurveTo(292, -104, 330, -196);
  ctx.stroke();
  ctx.strokeStyle = '#e8daef';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(212, -6);
  ctx.quadraticCurveTo(300, -84, 332, -168);
  ctx.stroke();
  ctx.fillStyle = '#f1c40f';
  for (let i = 0; i < 4; i++) {
    const nx = 226 + i * 34, ny = -92 - i * 36;
    ctx.beginPath();
    ctx.moveTo(nx - 16, ny + 18); ctx.lineTo(nx - 4, ny - 34); ctx.lineTo(nx + 18, ny + 14);
    ctx.closePath(); ctx.fill();
  }
  // Big head: toothed snout, angry red eye, golden horns, fire in the mouth.
  ctx.save();
  ctx.translate(352, -216);
  ctx.rotate(0.16);
  ctx.fillStyle = '#f1c40f';
  for (const [hx, hy, rot] of [[-38, -44, -0.7], [-6, -58, -0.35]]) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-13, 0); ctx.lineTo(0, -74); ctx.lineTo(15, 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#9b59b6';
  ctx.beginPath(); ctx.ellipse(0, 0, 76, 56, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(72, 16, 62, 34, 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d3c98';
  ctx.beginPath(); ctx.ellipse(66, 44, 56, 20, 0.12, 0, Math.PI * 2); ctx.fill();
  // Open mouth with fire glow and teeth.
  ctx.fillStyle = '#641e16';
  ctx.beginPath(); ctx.ellipse(84, 30, 48, 19, 0.1, 0, Math.PI * 2); ctx.fill();
  const fire = ctx.createRadialGradient(104, 30, 2, 104, 30, 46);
  fire.addColorStop(0, '#fff3b0');
  fire.addColorStop(0.55, '#ff8c1a');
  fire.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = fire;
  ctx.beginPath(); ctx.ellipse(104, 30, 48, 21, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const tx = 44 + i * 17;
    ctx.beginPath();
    ctx.moveTo(tx, 14); ctx.lineTo(tx + 8, 34); ctx.lineTo(tx + 16, 13);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx + 6, 48); ctx.lineTo(tx + 13, 32); ctx.lineTo(tx + 20, 47);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5b2c6f';
  ctx.beginPath(); ctx.arc(112, 2, 7, 0, Math.PI * 2); ctx.fill();
  // Angry red eye under a heavy brow.
  ctx.fillStyle = '#ff2d20';
  ctx.beginPath(); ctx.arc(18, -22, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b0000';
  ctx.beginPath(); ctx.ellipse(20, -22, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(13, -28, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a235a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(38, -34); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawSlime(ctx, x, y, time, seed) {
  const squash = 1 + Math.sin(time * 5 + seed) * 0.14;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#58d68d';
  ctx.beginPath(); ctx.ellipse(x, y, 36 * squash, 30 / squash, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 36 * squash, y - 2, 72 * squash, 24);
  ctx.fillStyle = '#abebc6';
  ctx.beginPath(); ctx.ellipse(x - 13, y - 16, 13, 8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#145a32';
  ctx.beginPath(); ctx.arc(x - 12, y - 4, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 12, y - 4, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#145a32'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y + 6, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}
