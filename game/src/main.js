// AETHER VALE — an open world quest in one canvas.
// Cross a five-biome vale on foot or on Blaze the horse, follow the golden route,
// gather 5 sky crystals for Elder Mira, level up, and face Vexalith the dragon.
// Controls: WASD/arrows move, SPACE attack, F mount horse, E talk, I inventory, M map.
// Deterministic staged scenes for screenshots: ?shot=1 cover, 2 boss, 3 bag+map, 4 victory.

import { WORLD, CRYSTALS, NPCS, scatterTrees, scatterDetails } from './world.js';
import {
  drawTerrain, drawLandmarks, drawTree, drawCrystal, drawHorse, drawHero,
  drawVillager, drawDragon, drawSlime, labelPill,
} from './render.js';
import { drawHud, drawInventoryMap, drawBossBar, drawVictory } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 800 };
canvas.width = view.w;
canvas.height = view.h;

const trees = scatterTrees().sort((a, b) => a.y - b.y);
const details = scatterDetails();
const shot = new URLSearchParams(location.search).get('shot');

const state = {
  x: 1825, y: 1600, dir: 1, walk: 0, riding: true,
  hp: 86, hpMax: 100, xp: 64, level: 4, gold: 1250, score: 18450,
  crystals: 0, collected: new Set(), questStage: 0,
  clock: '10:24', weather: '☀ Sunny', dialogue: null,
  overlay: null, won: false, attackFx: 0, hurtFx: 0,
  boss: { x: 520, y: 980, hp: 640, hpMax: 1000, active: false },
  slimes: [
    { x: 1500, y: 1700 }, { x: 2300, y: 1650 }, { x: 1000, y: 1600 },
    { x: 2700, y: 1900 }, { x: 1350, y: 900 },
  ],
  floaters: [],
};
const horse = { x: 1760, y: 1640 };

function questInfo() {
  if (state.won) return { text: 'WORLD SAVED!', target: null };
  if (state.questStage === 0) {
    const next = CRYSTALS.find((c, i) => !state.collected.has(i));
    return {
      text: `Collect sky crystals ${state.crystals}/5`,
      target: next ? { x: next.x, y: next.y } : { x: 1900, y: 2080 },
    };
  }
  if (state.questStage === 1) return { text: 'Return to Elder Mira at the Sky Shrine', target: { x: 1900, y: 2080 } };
  return { text: 'Defeat VEXALITH in Dragonwood!', target: { x: 520, y: 980 } };
}

const keys = new Set();
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === 'i') state.overlay = state.overlay === 'bag' ? null : 'bag';
  if (k === 'm') state.overlay = state.overlay === 'bag' ? null : 'bag';
  if (k === 'f') toggleHorse();
  if (k === 'e') talk();
  if (k === ' ') { attack(); e.preventDefault(); }
  if (k === 'r' && state.won) location.href = location.pathname;
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function toggleHorse() {
  if (state.riding) {
    state.riding = false;
    horse.x = state.x - 90; horse.y = state.y + 30;
    floatText(state.x, state.y - 170, 'On foot', '#ffffff');
  } else if (Math.hypot(horse.x - state.x, horse.y - state.y) < 260) {
    state.riding = true;
    floatText(state.x, state.y - 170, 'Riding Blaze! 🐴', '#ffd93d');
  } else {
    floatText(state.x, state.y - 170, 'Blaze is too far!', '#ff8787');
  }
}

function talk() {
  const npc = NPCS.find((n) => Math.hypot(n.x - state.x, n.y - state.y) < 240);
  if (npc) {
    state.dialogue = { name: npc.name, line: npc.line };
    if (npc.name === 'ELDER MIRA' && state.questStage === 1) {
      state.questStage = 2;
      state.level = 5;
      state.hp = state.hpMax;
      state.dialogue = { name: 'ELDER MIRA', line: 'Level 5! Now face Vexalith, west in Dragonwood!' };
      floatText(state.x, state.y - 210, 'LEVEL UP! Lv 5', '#ffd93d', 44);
    }
  }
}

function floatText(x, y, text, color, size = 30) {
  state.floaters.push({ x, y, text, color, size, life: 1.6 });
}

function attack() {
  state.attackFx = 0.32;
  const boss = state.boss;
  if (Math.hypot(boss.x - state.x, boss.y - state.y) < 620 && boss.hp > 0) {
    const crit = Math.random() < 0.3;
    const dmg = crit ? 148 : 72 + Math.floor(Math.random() * 30);
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.active = true;
    state.hurtFx = 0.25;
    state.score += dmg * 10;
    floatText(boss.x + 240, boss.y - 330, crit ? `CRITICAL -${dmg}!` : `-${dmg}`, crit ? '#ffd93d' : '#ffffff', crit ? 52 : 38);
    if (boss.hp === 0) {
      state.won = true;
      state.gold += 1000;
      state.score += 10000;
    }
    return;
  }
  for (const s of state.slimes) {
    if (Math.hypot(s.x - state.x, s.y - state.y) < 220) {
      s.x += state.dir * 160;
      state.xp = Math.min(100, state.xp + 12);
      state.gold += 25;
      state.score += 250;
      floatText(s.x, s.y - 90, '+25 🪙  +12 XP', '#ffd93d', 30);
    }
  }
}

// Touch: left half drags to move, tap right side to attack.
let touchMove = null;
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const px = ((e.clientX - r.left) / r.width) * view.w;
  const py = ((e.clientY - r.top) / r.height) * view.h;
  if (px > view.w * 0.66) attack();
  else touchMove = { px, py };
});
canvas.addEventListener('pointermove', (e) => {
  if (!touchMove) return;
  const r = canvas.getBoundingClientRect();
  touchMove.px = ((e.clientX - r.left) / r.width) * view.w;
  touchMove.py = ((e.clientY - r.top) / r.height) * view.h;
});
addEventListener('pointerup', () => { touchMove = null; });

function update(dt, time) {
  if (shot || state.overlay || state.won) return;
  let mx = 0, my = 0;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (keys.has('w') || keys.has('arrowup')) my -= 1;
  if (keys.has('s') || keys.has('arrowdown')) my += 1;
  if (touchMove) {
    mx = Math.sign(touchMove.px - view.w * 0.3);
    my = Math.sign(touchMove.py - view.h * 0.55);
  }
  const speed = state.riding ? 430 : 235;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    state.x = Math.max(70, Math.min(WORLD.w - 70, state.x + (mx / len) * speed * dt));
    state.y = Math.max(180, Math.min(WORLD.h - 70, state.y + (my / len) * speed * dt));
    if (mx) state.dir = Math.sign(mx);
    state.walk += dt * (state.riding ? 11 : 9);
    state.dialogue = null;
  }
  CRYSTALS.forEach((c, i) => {
    if (!state.collected.has(i) && Math.hypot(c.x - state.x, c.y - state.y) < 110) {
      state.collected.add(i);
      state.crystals++;
      state.score += 1500;
      state.gold += 150;
      floatText(c.x, c.y - 150, `◆ SKY CRYSTAL ${state.crystals}/5!`, '#59d7ff', 42);
      if (state.crystals === 5) state.questStage = 1;
    }
  });
  if (Math.hypot(state.boss.x - state.x, state.boss.y - state.y) < 760) state.boss.active = true;
  const minutes = 624 + Math.floor(time * 2) % 600;
  state.clock = `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function camera() {
  if (shot === '1') return { x: 2150, y: 1240, zoom: 0.66 };
  if (shot === '2') return { x: 760, y: 1000, zoom: 0.78 };
  if (shot === '3') return { x: 2050, y: 1180, zoom: 0.72 };
  if (shot === '4') return { x: 1825, y: 2020, zoom: 0.8 };
  return { x: state.x, y: state.y, zoom: state.riding ? 0.82 : 0.95 };
}

function stageShot() {
  if (shot === '1') {
    state.x = 2180; state.y = 1240; state.dir = 1; state.riding = true;
    state.crystals = 3; state.collected = new Set([0, 1, 3]);
    state.dialogue = null;
  } else if (shot === '2') {
    state.x = 1010; state.y = 1120; state.dir = -1; state.riding = false;
    horse.x = 1180; horse.y = 1220;
    state.crystals = 5; state.collected = new Set([0, 1, 2, 3, 4]);
    state.questStage = 2; state.level = 5; state.hp = 72;
    state.boss.hp = 640; state.boss.active = true;
    state.attackFx = 0.3; state.hurtFx = 0.2;
    floatText(620, 1320, 'CRITICAL -148!', '#ffd93d', 58);
  } else if (shot === '3') {
    state.x = 2180; state.y = 1240; state.riding = true;
    state.crystals = 3; state.collected = new Set([0, 1, 3]);
    state.overlay = 'bag';
  } else if (shot === '4') {
    state.x = 1825; state.y = 2080; state.dir = 1; state.riding = false;
    horse.x = 1620; horse.y = 2140;
    state.crystals = 5; state.collected = new Set([0, 1, 2, 3, 4]);
    state.questStage = 2; state.level = 5; state.won = true;
    state.score = 28450; state.gold = 2250; state.hp = 64;
    state.boss.hp = 0;
  }
}
stageShot();

function draw(time) {
  const cam = camera();
  const quest = questInfo();
  state.questText = quest.text;
  state.questTarget = quest.target;
  ctx.fillStyle = '#79b657';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, details, time);
  drawLandmarks(ctx, time);
  CRYSTALS.forEach((c, i) => {
    if (!state.collected.has(i)) {
      drawCrystal(ctx, c.x, c.y + Math.sin(time * 2.4 + i) * 10, 1.05);
      labelPill(ctx, c.x, c.y - 104, '◆ SKY CRYSTAL', 'rgba(8,60,90,0.9)', '#bfe9ff', 18);
    }
  });
  for (const t of trees) {
    if (Math.abs(t.x - cam.x) < 1250 && Math.abs(t.y - cam.y) < 900) drawTree(ctx, t);
  }
  for (const npc of NPCS) drawVillager(ctx, npc, time);
  state.slimes.forEach((s, i) => drawSlime(ctx, s.x, s.y, time, i * 1.7));
  if (state.boss.hp > 0) {
    drawDragon(ctx, state.boss.x, state.boss.y, 1.12, time, state.hurtFx > 0);
    labelPill(ctx, state.boss.x, state.boss.y - 430, '🐲 VEXALITH', 'rgba(60,10,80,0.94)', '#f5c6ff', 26);
    if (state.boss.active) {
      // Fire breath cone toward the hero.
      const ang = Math.atan2(state.y - (state.boss.y - 240), state.x - (state.boss.x + 390));
      ctx.save();
      ctx.translate(state.boss.x + 400, state.boss.y - 240);
      ctx.rotate(ang);
      const flame = ctx.createLinearGradient(0, 0, 430, 0);
      flame.addColorStop(0, 'rgba(255,240,170,0.95)');
      flame.addColorStop(0.5, 'rgba(255,140,26,0.75)');
      flame.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(430, -86); ctx.lineTo(470, 0); ctx.lineTo(430, 86);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  if (!state.riding) drawHorse(ctx, horse.x, horse.y, 1.15, 1, 0);
  if (state.riding) drawHorse(ctx, state.x, state.y + 58, 1.35, state.dir, state.walk);
  drawHero(ctx, state.x, state.y - (state.riding ? 66 : 0), 1.55, state.dir, state.walk, state.riding);
  if (state.riding) labelPill(ctx, state.x, state.y + 150, '🐴 BLAZE', 'rgba(70,45,5,0.9)', '#ffe082', 17);
  if (state.attackFx > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(state.x + state.dir * 70, state.y - 90, 105, state.dir > 0 ? -1.2 : Math.PI - 0.6, state.dir > 0 ? 0.7 : Math.PI + 1.3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(89,215,255,0.8)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(state.x + state.dir * 70, state.y - 90, 128, state.dir > 0 ? -1.0 : Math.PI - 0.4, state.dir > 0 ? 0.5 : Math.PI + 1.1);
    ctx.stroke();
  }
  // Golden quest marker bobbing over the target.
  if (quest.target && !state.won && !state.boss.active) {
    const bobY = Math.sin(time * 3) * 12;
    ctx.fillStyle = '#ffd93d';
    ctx.strokeStyle = '#7d6608'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(quest.target.x, quest.target.y - 210 + bobY);
    ctx.lineTo(quest.target.x + 34, quest.target.y - 158 + bobY);
    ctx.lineTo(quest.target.x, quest.target.y - 106 + bobY);
    ctx.lineTo(quest.target.x - 34, quest.target.y - 158 + bobY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    labelPill(ctx, quest.target.x, quest.target.y - 238 + bobY, '◆ QUEST', 'rgba(70,45,5,0.94)', '#ffd93d', 20);
  }
  for (const f of state.floaters) {
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(10,14,30,0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
  // Soft vignette for depth.
  const vig = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,16,40,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, view.w, view.h);
  drawHud(ctx, view, state);
  if (state.boss.active && state.boss.hp > 0 && (shot === '2' || Math.hypot(state.boss.x - state.x, state.boss.y - state.y) < 900)) {
    drawBossBar(ctx, view, state.boss);
  }
  if (state.overlay === 'bag') drawInventoryMap(ctx, view, state);
  if (state.won) drawVictory(ctx, view, state, time);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = shot ? 3.7 : now / 1000;
  update(dt, time);
  if (state.attackFx > 0 && !shot) state.attackFx -= dt;
  if (state.hurtFx > 0 && !shot) state.hurtFx -= dt;
  for (const f of state.floaters) { if (!shot) { f.y -= dt * 46; f.life -= dt; } }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  draw(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
