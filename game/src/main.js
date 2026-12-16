// main.js — game state, input, HUD and overlays for Twin Lanterns.
// The pictures themselves live in scenes.js; sounds in audio.js.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { playFind, playMiss, playHint, playWin, playTick, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;
const LEFT = { x: 34, y: 118 };
const RIGHT = { x: 666, y: 118 };
const TIME_LIMIT = 240;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  mode: 'menu', // menu | playing | won | timeout
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: TIME_LIMIT,
  hintId: null,
  hintUntil: 0,
  misses: [], // {x, y, panel, at}
  particles: [],
  floaters: [], // {x, y, text, at, color}
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, shown: false },
  startedAt: 0,
  lastTickSecond: -1,
  banner: '',
  bannerUntil: 0,
};
let buttons = [];
const now = () => performance.now() / 1000;
const scene = () => SCENES[game.sceneIndex];
const remaining = () => scene().diffs.length - game.found.size;

function startScene(index, keepTotal) {
  game.sceneIndex = index;
  game.found = new Set();
  game.score = 0;
  if (!keepTotal) game.totalScore = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.timeLeft = TIME_LIMIT;
  game.hintId = null;
  game.misses = [];
  game.particles = [];
  game.floaters = [];
  game.mode = 'playing';
  game.startedAt = now();
  game.banner = `${scene().name} — ${scene().tagline}`;
  game.bannerUntil = now() + 3.2;
}

function burst(x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 150;
    game.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      born: now(), life: 0.7 + Math.random() * 0.6, color,
    });
  }
}

function mark(panel, px, py) {
  if (game.mode !== 'playing') return;
  const hit = scene().diffs.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 6,
  );
  const origin = panel === 0 ? LEFT : RIGHT;
  if (hit) {
    game.found.add(hit.id);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    if (game.hintId === hit.id) game.hintId = null;
    burst(LEFT.x + hit.x, LEFT.y + hit.y, '#ffd98a');
    burst(RIGHT.x + hit.x, RIGHT.y + hit.y, '#7ac7c4');
    game.floaters.push({ x: origin.x + px, y: origin.y + py - 18, text: `+${gained}`, at: now(), color: '#ffd98a' });
    playFind(game.combo);
    if (remaining() === 0) winScene();
  } else {
    const already = scene().diffs.some(
      (d) => game.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 6,
    );
    if (already) return;
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 25);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.misses.push({ x: px, y: py, panel, at: now() });
    game.floaters.push({ x: origin.x + px, y: origin.y + py - 18, text: '−5s', at: now(), color: '#ff9a8a' });
    playMiss();
  }
}

function stars() {
  let s = 3;
  if (game.mistakes > 2 || game.hintsUsed > 1) s -= 1;
  if (game.mistakes > 5 || game.timeLeft < 45) s -= 1;
  return Math.max(1, s);
}

function winScene() {
  const bonus = Math.round(game.timeLeft) * 2;
  game.score += bonus;
  game.totalScore += game.score;
  game.mode = 'won';
  playWin();
  for (let i = 0; i < 5; i++) {
    burst(180 + i * 230, 240 + (i % 2) * 120, ['#ffd98a', '#e86a92', '#7ac7c4', '#f2a541', '#b48ce8'][i]);
  }
  try {
    const best = Number(localStorage.getItem('twin-lanterns-best') || 0);
    if (game.totalScore > best) localStorage.setItem('twin-lanterns-best', String(game.totalScore));
  } catch { /* private mode: no best score, no problem */ }
}

function useHint() {
  if (game.mode !== 'playing' || game.hintsLeft <= 0) return;
  const left = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  game.hintId = pick.id;
  game.hintUntil = now() + 2.6;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 50);
  playHint();
}

// ---------------------------------------------------------------- drawing
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPanel(origin, right, label) {
  ctx.save();
  roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  scene().draw(ctx, right);
  ctx.restore();
  ctx.strokeStyle = right ? '#7ac7c4' : '#f2a541';
  ctx.lineWidth = 3;
  roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(20,16,42,0.78)';
  roundRect(origin.x + 12, origin.y + 10, 118, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, origin.x + 71, origin.y + 30);
}

function drawRing(origin, d, t, color, width) {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(24, d.r * 0.72) * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(24, d.r * 0.72) * pulse + 5, 0, Math.PI * 2);
  ctx.stroke();
}

function drawButton(x, y, w, h, text, action, accent) {
  buttons.push({ x, y, w, h, action });
  ctx.fillStyle = accent ? '#f2a541' : 'rgba(58,42,94,0.92)';
  roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = accent ? '#ffd98a' : '#7a68a8';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = accent ? '#241a3e' : '#f2ead8';
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h / 2 + 6);
}

function drawHud(t) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2ead8';
  ctx.font = '600 27px Georgia, serif';
  ctx.fillText(scene().name, 34, 44);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#c9bce0';
  ctx.fillText(scene().tagline, 34, 68);

  // remaining counter: the number the whole game hangs on
  const cx = W / 2;
  ctx.fillStyle = 'rgba(58,42,94,0.9)';
  roundRect(cx - 150, 14, 300, 76, 16);
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(`${remaining()} to find`, cx, 58);
  for (let i = 0; i < scene().diffs.length; i++) {
    ctx.fillStyle = i < game.found.size ? '#7ac74f' : 'rgba(242,234,216,0.28)';
    ctx.beginPath();
    ctx.arc(cx - 81 + i * 18, 78, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f2ead8';
  ctx.font = '600 24px Georgia, serif';
  const mins = Math.floor(game.timeLeft / 60);
  const secs = Math.floor(game.timeLeft % 60);
  ctx.fillStyle = game.timeLeft < 30 && game.mode === 'playing' ? '#ff9a8a' : '#f2ead8';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, W - 34, 44);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9bce0';
  ctx.fillText(`score ${game.totalScore + (game.mode === 'won' ? 0 : game.score)}`, W - 34, 68);
  if (game.combo > 1 && game.mode === 'playing') {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'italic 600 16px Georgia, serif';
    ctx.fillText(`combo ×${game.combo}`, W - 34, 90);
  }
  // timer bar
  const frac = Math.max(0, game.timeLeft / TIME_LIMIT);
  ctx.fillStyle = 'rgba(242,234,216,0.16)';
  roundRect(34, 98, W - 68, 8, 4);
  ctx.fill();
  ctx.fillStyle = frac < 0.15 ? '#e8563d' : '#f2a541';
  if (frac > 0) {
    roundRect(34, 98, (W - 68) * frac, 8, 4);
    ctx.fill();
  }
  void t;
}

function drawFooter() {
  buttons = buttons.filter((b) => b.y < 680);
  drawButton(34, 682, 170, 32, `💡 Hint (${game.hintsLeft})`, useHint, false);
  drawButton(216, 682, 130, 32, '↺ Restart', () => startScene(game.sceneIndex, true), false);
  SCENES.forEach((s, i) => {
    drawButton(470 + i * 118, 682, 106, 32, `${i + 1}. ${s.name.split(' ')[0]}`, () => startScene(i, false), i === game.sceneIndex);
  });
  drawButton(W - 164, 682, 130, 32, isMuted() ? '🔇 Muted' : '🔊 Sound', () => toggleMute(), false);
}

function drawOverlay(title, lines, actionText, action) {
  ctx.fillStyle = 'rgba(16,12,36,0.62)';
  ctx.fillRect(0, 0, W, H);
  const bw = 620;
  const bh = 300 + lines.length * 30;
  const x = (W - bw) / 2;
  const y = (H - bh) / 2;
  ctx.fillStyle = 'rgba(36,26,62,0.97)';
  roundRect(x, y, bw, bh, 20);
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(title, W / 2, y + 66);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 116 + i * 30));
  drawButton(W / 2 - 130, y + bh - 76, 260, 48, actionText, action, true);
}

function frame() {
  const t = now();
  if (game.mode === 'playing' && !shot) {
    game.timeLeft = Math.max(0, TIME_LIMIT - (t - game.startedAt) - game.mistakes * 5);
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      playTick();
    }
    if (game.timeLeft <= 0) game.mode = 'timeout';
  }

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2c2148');
  bg.addColorStop(1, '#191230');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  buttons = [];
  drawPanel(LEFT, false, 'ORIGINAL');
  drawPanel(RIGHT, true, 'THE TWIN');

  for (const d of scene().diffs) {
    if (game.found.has(d.id)) {
      drawRing(LEFT, d, t, '#7ac74f', 4);
      drawRing(RIGHT, d, t, '#7ac74f', 4);
    }
  }
  if (game.hintId && t < game.hintUntil) {
    const d = scene().diffs.find((x) => x.id === game.hintId);
    if (d) {
      const blink = Math.sin(t * 10) > -0.2;
      if (blink) {
        drawRing(LEFT, d, t, '#ffd98a', 4);
        drawRing(RIGHT, d, t, '#ffd98a', 4);
      }
    }
  }
  game.misses = game.misses.filter((m) => t - m.at < 0.9);
  for (const m of game.misses) {
    const origin = m.panel === 0 ? LEFT : RIGHT;
    const a = 1 - (t - m.at) / 0.9;
    ctx.strokeStyle = `rgba(232,86,61,${a})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origin.x + m.x - 14, origin.y + m.y - 14);
    ctx.lineTo(origin.x + m.x + 14, origin.y + m.y + 14);
    ctx.moveTo(origin.x + m.x + 14, origin.y + m.y - 14);
    ctx.lineTo(origin.x + m.x - 14, origin.y + m.y + 14);
    ctx.stroke();
  }
  if (game.reticle.shown && game.mode === 'playing') {
    const origin = game.reticle.panel === 0 ? LEFT : RIGHT;
    const x = origin.x + game.reticle.x;
    const y = origin.y + game.reticle.y;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 30);
    ctx.stroke();
  }

  game.particles = game.particles.filter((p) => t - p.born < p.life);
  for (const p of game.particles) {
    const age = t - p.born;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  game.floaters = game.floaters.filter((f) => t - f.at < 1.1);
  ctx.textAlign = 'center';
  ctx.font = '700 24px Georgia, serif';
  for (const f of game.floaters) {
    const age = t - f.at;
    ctx.globalAlpha = 1 - age / 1.1;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - age * 46);
  }
  ctx.globalAlpha = 1;

  drawHud(t);
  drawFooter();

  if (game.banner && t < game.bannerUntil && game.mode === 'playing') {
    ctx.fillStyle = 'rgba(20,16,42,0.82)';
    roundRect(W / 2 - 330, 128, 660, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'italic 600 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.banner, W / 2, 157);
  }

  if (game.mode === 'menu') {
    drawOverlay('✦ TWIN LANTERNS ✦', [
      'Two pictures hang side by side. Ten details',
      'quietly changed in the twin — click either',
      'picture to mark each one you spot.',
      '',
      'Faster finds build a combo. Wrong clicks',
      'cost five seconds. Three hints per scene,',
      'three scenes: harbor, market, alpine morning.',
    ], '▶  Start hunting', () => startScene(0, false));
  } else if (game.mode === 'won') {
    const last = game.sceneIndex === SCENES.length - 1;
    drawOverlay(`${'★'.repeat(stars())}${'☆'.repeat(3 - stars())}  Scene complete!`, [
      `All ${scene().diffs.length} differences found in ${scene().name}.`,
      `Scene score ${game.score} · total ${game.totalScore}`,
      `Best combo ×${game.bestCombo} · mistakes ${game.mistakes} · hints ${game.hintsUsed}`,
      `Time to spare: ${Math.floor(game.timeLeft / 60)}:${String(Math.floor(game.timeLeft % 60)).padStart(2, '0')}`,
      '',
      ...scene().diffs.slice(0, 5).map((d) => `· ${d.label}`),
      `· …and ${scene().diffs.length - 5} more quiet changes`,
    ], last ? '↺  Play again' : '▶  Next scene', () => startScene(last ? 0 : game.sceneIndex + 1, !last));
  } else if (game.mode === 'timeout') {
    drawOverlay('The lanterns dimmed…', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${scene().name}.`,
      `You found ${game.found.size} of ${scene().diffs.length} · score ${game.score}`,
      'Study one corner at a time, left to right —',
      'the twin always confesses eventually.',
    ], '↺  Try again', () => startScene(game.sceneIndex, true));
  }

  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  const button = [...buttons].reverse().find(
    (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h,
  );
  if (button) {
    button.action();
    return;
  }
  for (const [panel, origin] of [[0, LEFT], [1, RIGHT]]) {
    const px = p.x - origin.x;
    const py = p.y - origin.y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      game.reticle = { panel, x: px, y: py, shown: false };
      mark(panel, px, py);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 42 : 14;
  const r = game.reticle;
  if (event.key.startsWith('Arrow')) {
    r.shown = true;
    if (event.key === 'ArrowLeft') r.x -= step;
    if (event.key === 'ArrowRight') r.x += step;
    if (event.key === 'ArrowUp') r.y -= step;
    if (event.key === 'ArrowDown') r.y += step;
    r.x = Math.max(0, Math.min(PANEL_W, r.x));
    r.y = Math.max(0, Math.min(PANEL_H, r.y));
    event.preventDefault();
  } else if (event.key === 'Tab') {
    r.panel = 1 - r.panel;
    r.shown = true;
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (game.mode === 'menu') startScene(0, false);
    else if (game.mode === 'won') startScene((game.sceneIndex + 1) % SCENES.length, game.sceneIndex < 2);
    else if (game.mode === 'timeout') startScene(game.sceneIndex, true);
    else mark(r.panel, r.x, r.y);
    event.preventDefault();
  } else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') startScene(game.sceneIndex, true);
  else if (event.key === 'm' || event.key === 'M') toggleMute();
  else if (['1', '2', '3'].includes(event.key)) startScene(Number(event.key) - 1, false);
});

// ------------------------------------------------- screenshot staging
// ?shot=start|play|alpine|end freezes a representative moment for the
// entry screenshots: real gameplay state, found rings and all.
function stageShot() {
  if (!shot) return;
  const presets = {
    start: { scene: 0, found: 4, time: 187, score: 475, combo: 3 },
    play: { scene: 1, found: 6, time: 132, score: 825, combo: 4 },
    alpine: { scene: 2, found: 3, time: 201, score: 350, combo: 2 },
    end: { scene: 1, found: 10, time: 96, score: 0, combo: 6 },
  };
  const preset = presets[shot] || presets.start;
  startScene(preset.scene, false);
  game.bannerUntil = 0;
  scene().diffs.slice(0, preset.found).forEach((d) => game.found.add(d.id));
  game.timeLeft = preset.time;
  game.score = preset.score;
  game.combo = preset.combo;
  game.bestCombo = Math.max(preset.combo, 5);
  game.mistakes = shot === 'end' ? 1 : 2;
  game.hintsUsed = 1;
  game.hintsLeft = 2;
  if (shot === 'end') {
    game.score = 1450;
    game.totalScore = 1450;
    game.mode = 'won';
  }
  if (shot === 'play') {
    const next = scene().diffs[preset.found];
    game.hintId = next.id;
    game.hintUntil = now() + 9999;
  }
}

stageShot();
requestAnimationFrame(frame);
