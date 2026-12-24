// HUD, minimap, big map, inventory and victory screens for AETHER VALE.
// The stakes stay on screen at all times: health, level, crystals, gold, the active
// quest with its golden marker, and a labelled map that matches the world.

import { WORLD, BIOMES, ROUTE, LANDMARKS, ITEMS } from './world.js';
import { roundRect, labelPill } from './render.js';

const PANEL = 'rgba(10,14,30,0.86)';
const GOLD = '#ffd93d';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,61,0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill();
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

export function drawHud(ctx, view, state) {
  // Top-left: hero card.
  panel(ctx, 18, 16, 330, 118);
  ctx.fillStyle = '#2471a3';
  ctx.beginPath(); ctx.arc(64, 62, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(64, 56, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath(); ctx.arc(64, 46, 21, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lv ' + state.level, 64, 116);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('AETHER VALE', 112, 46);
  bar(ctx, 112, 60, 216, 22, state.hp / state.hpMax, '#e74c3c', `HP ${state.hp}/${state.hpMax}`);
  bar(ctx, 112, 90, 216, 19, state.xp / 100, '#9b59b6', `XP ${state.xp}/100`);
  // Top-center: active quest banner.
  const quest = state.questText;
  ctx.font = '900 25px system-ui, sans-serif';
  const qw = Math.max(430, ctx.measureText(quest).width + 90);
  panel(ctx, view.w / 2 - qw / 2, 16, qw, 62, 18);
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('◆ ' + quest, view.w / 2, 48);
  // Top-right: clock, weather, gold, score.
  panel(ctx, view.w - 300, 16, 282, 62, 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText(`${state.clock}  ${state.weather}   🪙 ${state.gold}`, view.w - 159, 40);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}   ◆ ${state.crystals}/5`, view.w - 159, 66);
  drawMinimap(ctx, view, state);
  // Bottom: controls hint and hotbar.
  panel(ctx, 18, view.h - 58, 560, 44, 14);
  ctx.fillStyle = '#dfe9f5';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · SPACE attack · F horse · E talk · I bag · M map', 36, view.h - 35);
  const hot = ['⚔', '♥', '◆', '♪', '✚'];
  hot.forEach((icon, i) => {
    const x = view.w - 330 + i * 64;
    panel(ctx, x, view.h - 72, 56, 56, 12);
    ctx.font = '28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ['#e74c3c', '#e84393', '#59d7ff', GOLD, '#d4ac0d'][i];
    ctx.fillText(icon, x + 28, view.h - 42);
  });
  if (state.dialogue) {
    panel(ctx, view.w / 2 - 360, view.h - 168, 720, 86, 18);
    ctx.fillStyle = GOLD;
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.name, view.w / 2 - 330, view.h - 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 23px system-ui, sans-serif';
    ctx.fillText('“' + state.dialogue.line + '”', view.w / 2 - 330, view.h - 106);
  }
}

export function drawMinimap(ctx, view, state) {
  const w = 282, h = 204, x = view.w - w - 18, y = 90;
  panel(ctx, x - 6, y - 6, w + 12, h + 12, 16);
  drawMapInto(ctx, x, y, w, h, state, false);
  ctx.fillStyle = GOLD;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MAP · M', x + 10, y + 20);
}

export function drawMapInto(ctx, x, y, w, h, state, labelled) {
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(sx(b.x), sy(b.y), (b.w / WORLD.w) * w, (b.h / WORLD.h) * h);
  }
  ctx.fillStyle = '#2e9be6';
  ctx.beginPath();
  ctx.ellipse(sx(3050), sy(1050), (430 / WORLD.w) * w, (330 / WORLD.h) * h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8cf8f';
  ctx.lineWidth = labelled ? 7 : 4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ROUTE.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(sx(rx), sy(ry)) : ctx.lineTo(sx(rx), sy(ry))));
  ctx.stroke();
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.kind === 'dragon' ? '#a569bd' : '#ffffff';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), labelled ? 8 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7d6608'; ctx.lineWidth = 2; ctx.stroke();
    if (labelled) {
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.fillStyle = '#10203a';
      ctx.textAlign = 'center';
      ctx.fillText(lm.name, sx(lm.x), sy(lm.y) - 14);
    }
  }
  // Golden quest marker.
  const q = state.questTarget;
  if (q) {
    ctx.fillStyle = GOLD;
    ctx.strokeStyle = '#7d6608'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx(q.x), sy(q.y) - (labelled ? 26 : 16));
    ctx.lineTo(sx(q.x) + (labelled ? 13 : 8), sy(q.y));
    ctx.lineTo(sx(q.x), sy(q.y) + (labelled ? 26 : 16));
    ctx.lineTo(sx(q.x) - (labelled ? 13 : 8), sy(q.y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Player arrow.
  ctx.fillStyle = '#e74c3c';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(sx(state.x), sy(state.y), labelled ? 11 : 7, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawInventoryMap(ctx, view, state) {
  ctx.fillStyle = 'rgba(6,10,24,0.55)';
  ctx.fillRect(0, 0, view.w, view.h);
  // Left: inventory grid, twelve named items.
  panel(ctx, 36, 36, 560, view.h - 72, 22);
  ctx.fillStyle = GOLD;
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🎒 INVENTORY', 66, 82);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(`Gold 🪙 ${state.gold}    Crystals ◆ ${state.crystals}/5    Level ${state.level}`, 66, 122);
  ITEMS.forEach(([name, color, icon], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 62 + col * 172, y = 148 + row * 138;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    roundRect(ctx, x, y, 156, 122, 16); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '52px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon, x + 78, y + 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(name, x + 78, y + 98);
  });
  // Right: the big labelled map with the golden route.
  panel(ctx, 632, 36, view.w - 668, view.h - 72, 22);
  ctx.fillStyle = GOLD;
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🗺 AETHER VALE MAP', 662, 82);
  drawMapInto(ctx, 662, 116, view.w - 728, 452, state, true);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('◆ ACTIVE QUEST: ' + state.questText, 662, 606);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#dfe9f5';
  ctx.fillText('Follow the golden route. ◆ = next crystal. ● = you.', 662, 642);
  ctx.fillText('Ride Blaze the horse with F to cross the Vale faster.', 662, 674);
  ctx.fillText('Press I or M to close.', 662, 706);
}

export function drawBossBar(ctx, view, boss) {
  const w = 760, x = view.w / 2 - w / 2, y = 96;
  panel(ctx, x - 14, y - 34, w + 28, 92, 18);
  ctx.fillStyle = '#f5c6ff';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐲 VEXALITH, TERROR OF DRAGONWOOD', view.w / 2, y - 10);
  bar(ctx, x, y + 12, w, 26, boss.hp / boss.hpMax, '#a569bd', `BOSS HP ${boss.hp} / ${boss.hpMax}`);
}

export function drawVictory(ctx, view, state, time) {
  // Confetti rain over the saved vale.
  const colors = ['#ffd93d', '#ff6b9d', '#59d7ff', '#51cf66', '#c084fc', '#ff8c1a'];
  for (let i = 0; i < 170; i++) {
    const x = (i * 167) % view.w;
    const y = ((i * 211 + time * 130) % (view.h + 60)) - 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i + time * 2);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-8, -4, 16, 8);
    ctx.restore();
  }
  panel(ctx, view.w / 2 - 430, 86, 860, 252, 28);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 70px system-ui, sans-serif';
  ctx.fillText('★ WORLD SAVED ★', view.w / 2, 152);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('Vexalith is defeated and the sky crystals shine again!', view.w / 2, 212);
  ctx.font = '900 33px system-ui, sans-serif';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}    🪙 ${state.gold}    ◆ 5/5    Lv ${state.level}`, view.w / 2, 264);
  ctx.fillStyle = '#51cf66';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('QUEST COMPLETE — press R to play again', view.w / 2, 308);
}
