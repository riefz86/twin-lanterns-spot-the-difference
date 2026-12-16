// scenes.js — the three hand-drawn picture pairs of Twin Lanterns.
// Every scene is painted twice from the same code; the right-hand panel
// applies its list of differences, so a difference can never drift out of
// sync with the art. Panel space is 580 x 550 for every scene.

export const PANEL_W = 580;
export const PANEL_H = 550;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [30, 6, 20], [-30, 8, 18], [8, -12, 20]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 44 * s, y, 92 * s, 14 * s);
}

function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

function lantern(ctx, x, y, r, body, glow) {
  const halo = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
  halo.addColorStop(0, glow);
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = 'rgba(90,30,20,0.55)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.4, y - r - 4, r * 0.8, 5, '#5b3418');
  rect(ctx, x - r * 0.4, y + r - 1, r * 0.8, 5, '#5b3418');
  ctx.strokeStyle = '#c33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 4);
  ctx.lineTo(x, y + r + 15);
  ctx.stroke();
}

function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 4 * s, y - 26 * s, 8 * s, 28 * s, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 13) * s;
    const top = y - (118 - i * 34) * s;
    poly(ctx, [[x - w / 2, top + 52 * s], [x + w / 2, top + 52 * s], [x, top]], i % 2 ? light : dark);
  }
}

function person(ctx, x, y, s, coat, hat) {
  circle(ctx, x, y - 44 * s, 9 * s, '#e8b48c');
  poly(ctx, [[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y - 36 * s], [x - 8 * s, y - 36 * s]], coat);
  ellipse(ctx, x, y - 52 * s, 13 * s, 4 * s, hat);
  rect(ctx, x - 8 * s, y - 62 * s, 16 * s, 11 * s, hat);
}

// ---------------------------------------------------------------- harbor
function drawHarbor(ctx, right) {
  const d = (id) => right && HARBOR_DIFFS.has(id);
  sky(ctx, [[0, '#2b4a7a'], [0.42, '#e8875a'], [0.62, '#f7c873'], [0.64, '#2e6f8e'], [1, '#173f5c']]);
  circle(ctx, 452, 118, 74, 'rgba(255,214,140,0.35)');
  circle(ctx, d('sun') ? 452 : 452, d('sun') ? 96 : 118, 40, '#ffd98a');
  cloud(ctx, 110, 74, 1, 'rgba(255,205,170,0.85)');
  cloud(ctx, 330, 52, 0.75, 'rgba(255,190,160,0.7)');
  if (!d('cloud')) cloud(ctx, 520, 178, 0.65, 'rgba(255,220,190,0.8)');
  bird(ctx, 150, 150, 1, '#24344d');
  bird(ctx, 196, 128, 0.8, '#24344d');
  if (!d('bird')) bird(ctx, 258, 166, 0.9, '#24344d');
  // distant headland + lighthouse
  poly(ctx, [[0, 352], [0, 300], [90, 272], [180, 318], [215, 352]], '#33506e');
  const lx = 96;
  poly(ctx, [[lx - 15, 300], [lx + 15, 300], [lx + 10, 208], [lx - 10, 208]], '#f2ead8');
  rect(ctx, lx - 13, 238, 26, 17, '#c8452c');
  rect(ctx, lx - 14, 272, 28, 17, '#c8452c');
  rect(ctx, lx - 11, 192, 22, 18, '#2c3444');
  circle(ctx, lx, 201, 6, d('lamp') ? '#8a93a3' : '#ffe9a3');
  poly(ctx, [[lx - 15, 192], [lx + 15, 192], [lx, 174]], '#c8452c');
  if (!d('lamp')) {
    const beam = ctx.createLinearGradient(lx, 201, 330, 250);
    beam.addColorStop(0, 'rgba(255,233,163,0.5)');
    beam.addColorStop(1, 'rgba(255,233,163,0)');
    ctx.fillStyle = beam;
    poly(ctx, [[lx + 8, 196], [340, 232], [340, 282], [lx + 8, 208]], beam);
  }
  // town silhouette along the shore
  const rand = rng(7);
  for (let i = 0; i < 9; i++) {
    const x = 228 + i * 40;
    const h = 46 + rand() * 52;
    rect(ctx, x, 352 - h, 34, h, i % 2 ? '#3a4a66' : '#2f3e58');
    poly(ctx, [[x - 3, 352 - h], [x + 37, 352 - h], [x + 17, 352 - h - 17]], '#22304a');
    for (let wnd = 0; wnd < 6; wnd++) {
      const wx = x + 6 + (wnd % 2) * 15;
      const wy = 352 - h + 12 + Math.floor(wnd / 2) * 20;
      const lit = rand() > 0.35;
      const off = d('window') && i === 5 && wnd === 3;
      rect(ctx, wx, wy, 8, 11, lit && !off ? '#ffd98a' : '#1d2a40');
    }
  }
  rect(ctx, 439, 320, 9, 13, d('window') ? '#1d2a40' : '#ffd98a');
  rect(ctx, 0, 348, PANEL_W, 8, '#1d2f47');
  // water sparkle
  const spark = rng(21);
  ctx.fillStyle = 'rgba(255,205,140,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = spark() * PANEL_W;
    const y = 366 + spark() * 168;
    ctx.fillRect(x, y, 8 + spark() * 26, 2);
  }
  ellipse(ctx, 452, 430, 66, 90, 'rgba(255,190,110,0.20)');
  // big fishing boat
  const bx = 300, by = 452;
  poly(ctx, [[bx - 118, by], [bx + 128, by], [bx + 92, by + 42], [bx - 78, by + 42]], '#7a3b2a');
  rect(ctx, bx - 118, by - 8, 246, 10, '#a85638');
  rect(ctx, bx - 58, by - 58, 74, 52, '#f0e4cc');
  poly(ctx, [[bx - 66, by - 58], [bx + 24, by - 58], [bx - 21, by - 82]], '#37506e');
  rect(ctx, bx - 44, by - 46, 20, 20, '#9fd4e8');
  rect(ctx, bx - 12, by - 46, 20, 20, d('cabin') ? '#37506e' : '#9fd4e8');
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bx + 52, by - 4); ctx.lineTo(bx + 52, by - 148); ctx.stroke();
  poly(ctx, [[bx + 58, by - 142], [bx + 58, by - 16], [bx + 122, by - 16]], d('sail') ? '#e8ddc4' : '#f7efdb');
  if (!d('stripe')) poly(ctx, [[bx + 58, by - 84], [bx + 58, by - 58], [bx + 94, by - 58]], '#c8452c');
  poly(ctx, [[bx + 46, by - 142], [bx + 46, by - 16], [bx - 2, by - 16]], '#e2d2ae');
  if (!d('flag')) poly(ctx, [[bx + 52, by - 150], [bx + 52, by - 132], [bx + 86, by - 141]], '#e8a33d');
  for (let i = 0; i < 4; i++) circle(ctx, bx - 84 + i * 34, by + 20, 8, '#f2ead8');
  // small boat, left
  const sx = 104, sy = 492;
  poly(ctx, [[sx - 62, sy], [sx + 66, sy], [sx + 42, sy + 26], [sx - 40, sy + 26]], '#2e6f8e');
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(sx, sy - 2); ctx.lineTo(sx, sy - 84); ctx.stroke();
  poly(ctx, [[sx + 5, sy - 80], [sx + 5, sy - 8], [sx + 48, sy - 8]], '#f7efdb');
  person(ctx, sx - 26, sy - 2, 0.72, d('coat') ? '#3f7a4d' : '#c8452c', '#f2c14e');
  // crates + barrels on the quay
  rect(ctx, 0, 520, PANEL_W, 30, '#24344d');
  rect(ctx, 470, 484, 38, 38, '#8a5a33');
  rect(ctx, 478, 452, 32, 32, '#a06a3a');
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 3;
  ctx.strokeRect(470, 484, 38, 38); ctx.strokeRect(478, 452, 32, 32);
  if (!d('barrel')) {
    ellipse(ctx, 540, 492, 17, 7, '#6e4525');
    rect(ctx, 523, 492, 34, 30, '#8a5a33');
    ellipse(ctx, 540, 522, 17, 6, '#5b3a1e');
  }
  lantern(ctx, 44, 448, 15, '#e8563d', 'rgba(255,170,90,0.55)');
  ctx.strokeStyle = '#1d2a40'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(44, 520); ctx.lineTo(44, 428); ctx.stroke();
}
const HARBOR_DIFFS = new Set(['sun', 'cloud', 'bird', 'lamp', 'window', 'cabin', 'stripe', 'flag', 'coat', 'barrel']);

// ---------------------------------------------------------------- market
function drawMarket(ctx, right) {
  const d = (id) => right && MARKET_DIFFS.has(id);
  sky(ctx, [[0, '#191636'], [0.55, '#3a2a5e'], [0.78, '#6e3a5e'], [1, '#241a3e']]);
  const stars = rng(31);
  for (let i = 0; i < 90; i++) circle(ctx, stars() * PANEL_W, stars() * 240, stars() * 1.7 + 0.5, 'rgba(255,244,214,0.85)');
  circle(ctx, 500, 74, 34, '#f7ead0');
  if (d('moon')) circle(ctx, 484, 64, 30, '#2a2150');
  else circle(ctx, 486, 66, 30, 'rgba(58,42,94,0.0)');
  cloud(ctx, 130, 66, 0.9, 'rgba(70,54,110,0.9)');
  // rooftops
  const rand = rng(11);
  for (let i = 0; i < 6; i++) {
    const x = i * 102 - 12;
    const h = 150 + rand() * 70;
    rect(ctx, x, 392 - h, 96, h, i % 2 ? '#2c2148' : '#352857');
    poly(ctx, [[x - 6, 392 - h], [x + 102, 392 - h], [x + 48, 392 - h - 34]], '#1d1638');
    for (let wnd = 0; wnd < 8; wnd++) {
      const wx = x + 14 + (wnd % 3) * 28;
      const wy = 392 - h + 22 + Math.floor(wnd / 3) * 40;
      const off = d('window') && i === 2 && wnd === 4;
      rect(ctx, wx, wy, 15, 20, rand() > 0.4 && !off ? '#ffca7a' : '#191230');
    }
  }
  rect(ctx, 226, 292, 15, 20, d('window') ? '#191230' : '#ffca7a');
  // strings of lanterns
  const wire = (y0, sag, colors, skip) => {
    ctx.strokeStyle = 'rgba(20,14,40,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0 - 14);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const x = -6 + t * (PANEL_W + 12);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 14);
      if (skip === i) continue;
      ctx.strokeStyle = 'rgba(20,14,40,0.9)';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 13); ctx.stroke();
      lantern(ctx, x, y + 30, 14, colors[i % colors.length], 'rgba(255,180,90,0.5)');
    }
  };
  wire(96, 44, ['#e8563d', '#f2a541', '#e86a92'], d('lantern') ? 3 : -1);
  wire(196, 38, ['#f2a541', '#7ac74f', '#e8563d'], -1);
  // market stalls
  const stall = (x, awning, goods) => {
    rect(ctx, x, 430, 168, 92, '#4a2f22');
    rect(ctx, x - 8, 420, 184, 16, '#6e4525');
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 14 + i * 32, 420], [x + 18 + i * 32, 420], [x + 8 + i * 32, 378], [x - 4 + i * 32, 378]], i % 2 ? '#f2ead8' : awning);
    }
    goods(x);
  };
  stall(26, '#c8452c', (x) => {
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 6; i++)
        circle(ctx, x + 24 + i * 24, 462 + row * 26, 11, ['#f28c28', '#e8563d', '#f2c14e'][(i + row) % 3]);
    if (!d('melon')) ellipse(ctx, x + 140, 500, 20, 14, '#3f7a4d');
  });
  stall(386, d('awning') ? '#3f7a9e' : '#7a4d9e', (x) => {
    for (let i = 0; i < 5; i++) {
      const jx = x + 26 + i * 30;
      rect(ctx, jx - 10, 452, 20, 34, ['#e86a92', '#7ac7c4', '#f2c14e', '#b48ce8', '#f28c28'][i]);
      rect(ctx, jx - 6, 444, 12, 9, '#2c2148');
    }
    for (let i = 0; i < 4; i++) circle(ctx, x + 34 + i * 34, 508, 12, '#e8ddc4');
  });
  // center cart with umbrella
  rect(ctx, 232, 462, 118, 52, '#5b3a5e');
  circle(ctx, 258, 524, 17, '#241a3e'); circle(ctx, 326, 524, 17, '#241a3e');
  circle(ctx, 258, 524, 7, '#8a7aa8'); circle(ctx, 326, 524, 7, '#8a7aa8');
  ctx.strokeStyle = '#241a3e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(291, 462); ctx.lineTo(291, 372); ctx.stroke();
  poly(ctx, [[196, 384], [386, 384], [291, 322]], d('umbrella') ? '#e8a33d' : '#c8452c');
  for (let i = 0; i < 5; i++) circle(ctx, 216 + i * 38, 384, 12, d('umbrella') ? '#e8a33d' : '#c8452c');
  for (let i = 0; i < (d('sign') ? 3 : 6); i++) lantern(ctx, 246 + i * 18, 448, 8, '#f2a541', 'rgba(255,180,90,0.45)');
  // people
  person(ctx, 222, 540, 0.95, '#3f7a9e', '#f2ead8');
  person(ctx, 368, 544, 0.9, d('dress') ? '#7ac74f' : '#e86a92', '#3a2a5e');
  if (!d('child')) person(ctx, 404, 544, 0.58, '#f2c14e', '#c8452c');
  person(ctx, 150, 546, 0.88, '#6e4525', '#241a3e');
  // cat on the left stall roof edge
  if (!d('cat')) {
    const cx = 196, cy = 412;
    ellipse(ctx, cx, cy, 17, 10, '#191230');
    circle(ctx, cx + 15, cy - 9, 8, '#191230');
    poly(ctx, [[cx + 9, cy - 15], [cx + 12, cy - 23], [cx + 15, cy - 15]], '#191230');
    poly(ctx, [[cx + 16, cy - 15], [cx + 20, cy - 22], [cx + 22, cy - 14]], '#191230');
    ctx.strokeStyle = '#191230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 16, cy); ctx.quadraticCurveTo(cx - 30, cy - 14, cx - 24, cy - 26); ctx.stroke();
    circle(ctx, cx + 18, cy - 10, 1.8, '#ffd98a');
  }
  rect(ctx, 0, 540, PANEL_W, 10, '#191230');
}
const MARKET_DIFFS = new Set(['moon', 'window', 'lantern', 'melon', 'awning', 'umbrella', 'dress', 'child', 'cat', 'sign']);

// ---------------------------------------------------------------- alpine
function drawAlpine(ctx, right) {
  const d = (id) => right && ALPINE_DIFFS.has(id);
  sky(ctx, [[0, '#7ec3e8'], [0.5, '#cfeaf7'], [0.72, '#eef7ee'], [1, '#dff0e2']]);
  circle(ctx, 84, 76, 52, 'rgba(255,236,170,0.6)');
  circle(ctx, 84, 76, 32, '#ffdf7a');
  cloud(ctx, 300, 66, 0.9, 'rgba(255,255,255,0.95)');
  if (!d('cloud')) cloud(ctx, 486, 118, 0.7, 'rgba(255,255,255,0.9)');
  bird(ctx, 410, 74, 0.9, '#37506e');
  if (!d('bird')) bird(ctx, 452, 98, 0.75, '#37506e');
  // mountains
  poly(ctx, [[-20, 360], [130, 150], [280, 360]], '#5e7fa6');
  poly(ctx, [[86, 216], [130, 150], [176, 218], [150, 204], [128, 226], [106, 204]], '#ffffff');
  poly(ctx, [[170, 360], [360, 110], [560, 360]], '#4a6c94');
  poly(ctx, [[306, 182], [360, 110], [418, 184], [386, 168], [358, 194], [330, 166]], '#ffffff');
  poly(ctx, [[400, 360], [520, 210], [620, 360]], '#6e8fb4');
  poly(ctx, [[486, 256], [520, 210], [556, 258], [534, 246], [518, 264], [502, 244]], '#ffffff');
  // meadow
  poly(ctx, [[0, 550], [0, 372], [200, 348], [420, 366], [580, 350], [580, 550]], '#6fae5a');
  poly(ctx, [[0, 550], [0, 452], [260, 428], [580, 458], [580, 550]], '#5d9c4a');
  // winding path
  ctx.strokeStyle = '#e3d3a8';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(292, 550);
  ctx.quadraticCurveTo(268, 486, 306, 452);
  ctx.quadraticCurveTo(338, 424, 316, 398);
  ctx.stroke();
  // chalet
  const hx = 150, hy = 452;
  rect(ctx, hx - 78, hy - 92, 156, 92, '#8a5a33');
  for (let i = 0; i < 4; i++) rect(ctx, hx - 78, hy - 92 + i * 24, 156, 4, '#6e4525');
  poly(ctx, [[hx - 98, hy - 88], [hx + 98, hy - 88], [hx, hy - 162]], '#5b3a1e');
  poly(ctx, [[hx - 98, hy - 88], [hx + 98, hy - 88], [hx + 84, hy - 98], [hx - 84, hy - 98]], '#7a4d26');
  rect(ctx, hx + 44, hy - 150, 20, 40, '#9a8a7a');
  if (!d('smoke')) {
    circle(ctx, hx + 58, hy - 166, 11, 'rgba(255,255,255,0.85)');
    circle(ctx, hx + 72, hy - 186, 15, 'rgba(255,255,255,0.7)');
    circle(ctx, hx + 92, hy - 208, 19, 'rgba(255,255,255,0.5)');
  }
  rect(ctx, hx - 18, hy - 62, 36, 62, d('door') ? '#3f7a9e' : '#c8452c');
  circle(ctx, hx + 10, hy - 32, 3.5, '#f2c14e');
  for (const wx of [hx - 62, hx + 36]) {
    rect(ctx, wx, hy - 72, 28, 28, '#bfe3f2');
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 3;
    ctx.strokeRect(wx, hy - 72, 28, 28);
    ctx.beginPath();
    ctx.moveTo(wx + 14, hy - 72); ctx.lineTo(wx + 14, hy - 44);
    ctx.moveTo(wx, hy - 58); ctx.lineTo(wx + 28, hy - 58);
    ctx.stroke();
    rect(ctx, wx - 3, hy - 42, 34, 9, '#6e4525');
    for (let f = 0; f < 4; f++) circle(ctx, wx + 3 + f * 8, hy - 44, 4.5, ['#e86a92', '#f2c14e', '#e8563d'][f % 3]);
  }
  if (!d('wreath')) {
    ctx.strokeStyle = '#3f7a4d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(hx, hy - 118, 15, 0, Math.PI * 2); ctx.stroke();
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      circle(ctx, hx + Math.cos(a) * 15, hy - 118 + Math.sin(a) * 15, 3.6, '#e8563d');
    }
  }
  // pines
  pine(ctx, 44, 470, 1.15, '#2e5e3a', '#3f7a4d');
  pine(ctx, 512, 478, 1.3, '#2e5e3a', '#3f7a4d');
  pine(ctx, 452, 452, 0.85, '#356b42', '#478a55');
  if (!d('pine')) pine(ctx, 556, 442, 0.8, '#2e5e3a', '#3f7a4d');
  // fence
  ctx.fillStyle = '#7a5a38';
  for (let i = 0; i < 7; i++) rect(ctx, 356 + i * 30, 492, 7, 34, '#7a5a38');
  rect(ctx, 352, 500, 196, 6, '#8a6a42');
  rect(ctx, 352, 516, 196, 6, '#8a6a42');
  // cow
  const cx = 428, cy = 492;
  ellipse(ctx, cx, cy - 34, 46, 26, '#f5f0e6');
  if (!d('spot')) ellipse(ctx, cx - 14, cy - 42, 17, 12, '#4a3a30');
  ellipse(ctx, cx + 22, cy - 26, 13, 9, '#4a3a30');
  circle(ctx, cx + 52, cy - 46, 16, '#f5f0e6');
  ellipse(ctx, cx + 62, cy - 36, 11, 8, '#e8b4b8');
  circle(ctx, cx + 48, cy - 52, 3, '#2c2c34');
  poly(ctx, [[cx + 40, cy - 60], [cx + 34, cy - 72], [cx + 46, cy - 62]], '#e3d3a8');
  if (!d('bell')) {
    rect(ctx, cx + 38, cy - 34, 16, 6, '#c8452c');
    circle(ctx, cx + 46, cy - 22, 6, '#f2c14e');
  }
  for (const lx of [cx - 32, cx - 12, cx + 24, cx + 40]) rect(ctx, lx, cy - 16, 9, 30, '#e8e0d0');
  ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 46, cy - 44); ctx.quadraticCurveTo(cx - 58, cy - 20, cx - 52, cy - 2); ctx.stroke();
  // flowers + butterflies
  const fl = rng(41);
  for (let i = 0; i < 60; i++) {
    const x = fl() * PANEL_W;
    const y = 452 + fl() * 92;
    circle(ctx, x, y, 3.4, ['#ffffff', '#f2c14e', '#e86a92', '#b48ce8'][i % 4]);
  }
  const butterfly = (x, y, color) => {
    ellipse(ctx, x - 8, y - 4, 9, 6, color);
    ellipse(ctx, x + 8, y - 4, 9, 6, color);
    ellipse(ctx, x - 7, y + 5, 7, 5, color);
    ellipse(ctx, x + 7, y + 5, 7, 5, color);
    ellipse(ctx, x, y, 3, 9, '#2c2c34');
  };
  butterfly(250, 330, '#e86a92');
  if (!d('butterfly')) butterfly(486, 318, '#7ab8e8');
  if (!d('flower')) {
    for (let i = 0; i < 5; i++) {
      const tx = 58 + i * 15;
      ctx.strokeStyle = '#2e5e3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tx, 532); ctx.lineTo(tx, 510); ctx.stroke();
      poly(ctx, [[tx - 6, 512], [tx + 6, 512], [tx + 4, 496], [tx, 504], [tx - 4, 496]], '#e8563d');
    }
  }
  person(ctx, 316, 512, 0.92, '#e8a33d', '#c8452c');
}
const ALPINE_DIFFS = new Set(['cloud', 'bird', 'smoke', 'door', 'wreath', 'pine', 'spot', 'bell', 'butterfly', 'flower']);

// ---------------------------------------------------------------- catalog
// A difference is a circle in panel space: click inside it (either panel)
// and the find counts. Labels are revealed in the win summary.
export const SCENES = [
  {
    name: 'Harbor at Dusk',
    tagline: 'The lighthouse keeper swears nothing changed.',
    draw: drawHarbor,
    diffs: [
      { id: 'sun', x: 452, y: 107, r: 44, label: 'the sun climbed' },
      { id: 'cloud', x: 520, y: 178, r: 40, label: 'a cloud drifted off' },
      { id: 'bird', x: 258, y: 166, r: 26, label: 'one gull left' },
      { id: 'lamp', x: 150, y: 220, r: 52, label: 'the lamp went dark' },
      { id: 'window', x: 443, y: 326, r: 28, label: 'a window went out' },
      { id: 'cabin', x: 298, y: 416, r: 30, label: 'a cabin window shut' },
      { id: 'stripe', x: 374, y: 381, r: 34, label: 'the sail lost its stripe' },
      { id: 'flag', x: 369, y: 311, r: 30, label: 'the flag is gone' },
      { id: 'coat', x: 78, y: 462, r: 34, label: 'the fisher changed coats' },
      { id: 'barrel', x: 540, y: 504, r: 34, label: 'a barrel rolled away' },
    ],
  },
  {
    name: 'Night Market',
    tagline: 'Lanterns, melons, and one very smug cat.',
    draw: drawMarket,
    diffs: [
      { id: 'moon', x: 500, y: 74, r: 40, label: 'the moon thinned' },
      { id: 'window', x: 233, y: 302, r: 30, label: 'a window went dark' },
      { id: 'lantern', x: 290, y: 168, r: 40, label: 'a lantern vanished' },
      { id: 'melon', x: 166, y: 500, r: 34, label: 'the melon was sold' },
      { id: 'awning', x: 470, y: 400, r: 52, label: 'the awning changed color' },
      { id: 'umbrella', x: 291, y: 362, r: 56, label: 'the umbrella turned gold' },
      { id: 'dress', x: 368, y: 512, r: 38, label: 'her dress turned green' },
      { id: 'child', x: 404, y: 516, r: 32, label: 'the child wandered off' },
      { id: 'cat', x: 196, y: 404, r: 36, label: 'the cat slipped away' },
      { id: 'sign', x: 291, y: 448, r: 40, label: 'the cart lanterns dimmed' },
    ],
  },
  {
    name: 'Alpine Morning',
    tagline: 'Fresh air, one cow, ten quiet changes.',
    draw: drawAlpine,
    diffs: [
      { id: 'cloud', x: 486, y: 118, r: 42, label: 'a cloud melted' },
      { id: 'bird', x: 452, y: 98, r: 28, label: 'one bird flew on' },
      { id: 'smoke', x: 228, y: 262, r: 48, label: 'the chimney smoke stopped' },
      { id: 'door', x: 150, y: 421, r: 38, label: 'the door turned blue' },
      { id: 'wreath', x: 150, y: 334, r: 32, label: 'the wreath came down' },
      { id: 'pine', x: 556, y: 400, r: 42, label: 'a pine is missing' },
      { id: 'spot', x: 414, y: 450, r: 36, label: 'the cow lost a spot' },
      { id: 'bell', x: 474, y: 466, r: 32, label: 'the cowbell is gone' },
      { id: 'butterfly', x: 486, y: 318, r: 30, label: 'a butterfly left' },
      { id: 'flower', x: 88, y: 510, r: 36, label: 'the tulips were picked' },
    ],
  },
];
