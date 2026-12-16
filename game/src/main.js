// SECOND CABINET — the curator swore both cabinets match. Accuse every swapped
// curio before the opening bell, or spend your hints and let the lie open the museum.
// Two near-identical cabinets side by side; click a difference on either one.

import { CABINETS, CAMPAIGN_PUZZLES, LIE_LABELS } from './themes.js';
import { campaignPuzzle, endlessPuzzle, contentCounts } from './puzzle.js';
import { drawCurio } from './item-art.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);

const PANEL = { y: 150, w: 560, h: 470 };
const PANEL_X = [56, W - 56 - PANEL.w];
const COUNTS = contentCounts();

let state = 'menu'; // menu | play | complete | failed
let puzzle = null;
let puzzleNumber = 0; // campaign index, or -1 for endless
let found = new Set();
let mistakes = 0, hintsLeft = 3, score = 0, combo = 0, bestCombo = 0;
let timeLeft = 0, lastTick = performance.now(), frozen = false;
let message = '', messageUntil = 0;
let hintSlot = -1, hintUntil = 0;
let wrongMarks = []; // {panel, x, y, until}
let foundPops = []; // {slot, until}
let focusSlot = 0, focusPanel = 1, keyboardMode = false;
let unlocked = Number(localStorage.getItem('second-cabinet-unlocked') || 0);
let stars = JSON.parse(localStorage.getItem('second-cabinet-stars') || '{}');
let muted = false;
const particles = Array.from({ length: 240 }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0, r: 3, color: '#fff' }));
let particleCursor = 0;

// ---------- sound: tiny WebAudio chimes, pitch jittered so repeats never grate
let audio = null;
let gestured = false; // browsers refuse an AudioContext before a user gesture
addEventListener('pointerdown', () => { gestured = true; }, { once: true });
addEventListener('keydown', () => { gestured = true; }, { once: true });
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08) {
  if (muted || !gestured) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.value = freq * (0.95 + Math.random() * 0.1);
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfxFound = () => { tone(660 + combo * 60, 0.14); tone(990 + combo * 60, 0.18, 'triangle', 0.06); };
const sfxWrong = () => tone(160, 0.2, 'sawtooth', 0.05);
const sfxBell = () => { tone(1180, 0.5, 'triangle', 0.09); tone(880, 0.6, 'triangle', 0.07); };

// ---------- puzzle flow
function startPuzzle(n, endlessSeed = null) {
  puzzleNumber = endlessSeed === null ? n : -1;
  puzzle = endlessSeed === null ? campaignPuzzle(n) : endlessPuzzle(endlessSeed);
  found = new Set();
  mistakes = 0; hintsLeft = 3; combo = 0; bestCombo = 0;
  timeLeft = puzzle.seconds;
  hintSlot = -1; wrongMarks = []; foundPops = [];
  focusSlot = 0; focusPanel = 1;
  state = 'play';
  say(`${CABINETS[puzzle.cabinetIndex].name}: ${puzzle.lies.length} lies hide between the cabinets.`);
  announce(`${puzzle.lies.length} differences to find. ${puzzle.seconds} seconds before the bell.`);
}

function remaining() { return puzzle.lies.length - found.size; }

function say(text, ms = 2600) { message = text; messageUntil = performance.now() + ms; }
function announce(text) { statusEl.textContent = text; }

function burst(x, y, color, n = 16) {
  if (reducedMotion) return;
  for (let i = 0; i < n; i++) {
    const p = particles[particleCursor++ % particles.length];
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 160;
    p.life = 0.55 + Math.random() * 0.35;
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 60;
    p.r = 2 + Math.random() * 3.5; p.color = color;
  }
}

function slotCenter(panel, slot) {
  const col = slot % puzzle.cols, row = Math.floor(slot / puzzle.cols);
  const cw = PANEL.w / puzzle.cols, ch = PANEL.h / puzzle.rows;
  return { x: PANEL_X[panel] + (col + 0.5) * cw, y: PANEL.y + (row + 0.5) * ch, cw, ch };
}

function accuse(panel, x, y) {
  if (state !== 'play') return;
  const col = Math.floor((x - PANEL_X[panel]) / (PANEL.w / puzzle.cols));
  const row = Math.floor((y - PANEL.y) / (PANEL.h / puzzle.rows));
  if (col < 0 || row < 0 || col >= puzzle.cols || row >= puzzle.rows) return;
  const slot = row * puzzle.cols + col;
  const lie = puzzle.lies.find((l) => l.slot === slot);
  if (lie && !found.has(slot)) {
    found.add(slot);
    combo++; bestCombo = Math.max(bestCombo, combo);
    const gained = 100 + combo * 25 + Math.round(timeLeft);
    score += gained;
    foundPops.push({ slot, until: performance.now() + 450 });
    const c = slotCenter(panel, slot);
    burst(c.x, c.y, '#ffd23f', 18);
    burst(slotCenter(1 - panel, slot).x, c.y, '#2ec4b6', 12);
    sfxFound();
    say(`Accused! That curio ${LIE_LABELS[lie.kind]}. +${gained} — ${remaining()} lie${remaining() === 1 ? '' : 's'} left.`);
    announce(`Found. ${remaining()} differences remain.`);
    if (remaining() === 0) finishPuzzle(true);
  } else if (lie && found.has(slot)) {
    say('Already accused. The curator is sweating — keep looking.');
  } else {
    mistakes++; combo = 0;
    timeLeft = Math.max(0, timeLeft - 5);
    wrongMarks.push({ panel, x, y, until: performance.now() + 700 });
    burst(x, y, '#e63946', 8);
    sfxWrong();
    say('Innocent curio. The bell creeps 5 seconds closer.');
    announce(`Wrong. ${remaining()} differences remain.`);
    if (timeLeft <= 0) finishPuzzle(false);
  }
}

function useHint() {
  if (state !== 'play' || hintsLeft <= 0) return;
  const hidden = puzzle.lies.filter((l) => !found.has(l.slot));
  if (!hidden.length) return;
  hintsLeft--;
  score = Math.max(0, score - 150);
  hintSlot = hidden[Math.floor(Math.random() * hidden.length)].slot;
  hintUntil = performance.now() + 2400;
  tone(520, 0.16, 'triangle');
  say(`The ${CABINETS[puzzle.cabinetIndex].keeper} coughs toward one shelf… (−150)`);
}

function finishPuzzle(won) {
  state = won ? 'complete' : 'failed';
  sfxBell();
  if (won) {
    score += Math.round(timeLeft) * 10;
    if (puzzleNumber >= 0) {
      const earned = mistakes === 0 && hintsLeft === 3 ? 3 : mistakes <= 2 ? 2 : 1;
      stars[puzzleNumber] = Math.max(stars[puzzleNumber] || 0, earned);
      unlocked = Math.max(unlocked, Math.min(CAMPAIGN_PUZZLES - 1, puzzleNumber + 1));
      localStorage.setItem('second-cabinet-stars', JSON.stringify(stars));
      localStorage.setItem('second-cabinet-unlocked', String(unlocked));
    }
    const c = slotCenter(0, Math.floor(puzzle.cols * puzzle.rows / 2));
    burst(c.x, c.y, '#ffd23f', 40); burst(W - c.x, c.y, '#ff5d8f', 40);
    announce(`Cabinet cleared with ${Math.ceil(timeLeft)} seconds to spare.`);
  } else {
    announce('The bell rang. The lie opens the museum.');
  }
}

// ---------- drawing helpers
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(str, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function drawWall(cabinet) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, cabinet.wall[0]); g.addColorStop(1, cabinet.wall[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
  const t = reducedMotion || frozen ? 0 : performance.now() / 1000;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173) % W) + Math.sin(t * 0.4 + i) * 6;
    const y = ((i * 97) % H) + Math.cos(t * 0.3 + i * 1.7) * 6;
    if (cabinet.decor === 'waves') { ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI); ctx.fill(); }
    else if (cabinet.decor === 'orbits' || cabinet.decor === 'stars') {
      ctx.beginPath(); ctx.arc(x, y, i % 3 + 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (cabinet.decor === 'lanterns') { rr(x - 5, y - 8, 10, 16, 5, '#ffffff'); }
    else if (cabinet.decor === 'leaves') {
      ctx.beginPath(); ctx.ellipse(x, y, 10, 5, i, 0, Math.PI * 2); ctx.fill();
    } else { ctx.fillRect(x - 16, y, 32, 4); }
  }
  ctx.restore();
}

function drawCabinet(panel) {
  const cabinet = CABINETS[puzzle.cabinetIndex];
  const x = PANEL_X[panel];
  rr(x - 14, PANEL.y - 44, PANEL.w + 28, PANEL.h + 62, 18, cabinet.frame);
  rr(x, PANEL.y, PANEL.w, PANEL.h, 10, cabinet.panel);
  text(panel === 0 ? '✦ THE CABINET AS CATALOGUED ✦' : '✦ THE CABINET THIS MORNING ✦',
    x + PANEL.w / 2, PANEL.y - 22, 19, '#ffe9b8');
  const cw = PANEL.w / puzzle.cols, ch = PANEL.h / puzzle.rows;
  // shelves
  for (let r = 0; r < puzzle.rows; r++) {
    const sy = PANEL.y + (r + 1) * ch - 8;
    rr(x + 8, sy, PANEL.w - 16, 9, 4, cabinet.shelf);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 8, sy + 9, PANEL.w - 16, 3);
  }
  const picture = panel === 0 ? puzzle.pictureA : puzzle.pictureB;
  for (let slot = 0; slot < picture.length; slot++) {
    const curio = picture[slot];
    if (!curio) continue;
    const c = slotCenter(panel, slot);
    const size = Math.min(cw, ch) * 0.8 * curio.scale;
    drawCurio(ctx, curio, cabinet.palette,
      c.x + curio.dx * cw, c.y - 6 + curio.dy * ch, size, cabinet.panel);
  }
  // found markers: ring + check on BOTH cabinets, never colour alone
  const now = performance.now();
  for (const slot of found) {
    const c = slotCenter(panel, slot);
    const pop = foundPops.find((p) => p.slot === slot);
    const grow = pop && !reducedMotion ? 1 + 0.35 * Math.max(0, (pop.until - now) / 450) : 1;
    const r = Math.min(cw, ch) * 0.46 * grow;
    ctx.beginPath(); ctx.arc(c.x, c.y - 4, r, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#1b7a43'; ctx.stroke();
    ctx.beginPath(); ctx.arc(c.x, c.y - 4, r, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = '#b8f1cc'; ctx.stroke();
    const bx = c.x + r * 0.72, by = c.y - 4 - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#1b7a43'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
    ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  // hint: pulsing dashed ring on the morning cabinet only
  if (panel === 1 && hintSlot >= 0 && now < hintUntil) {
    const c = slotCenter(panel, hintSlot);
    const r = Math.min(cw, ch) * (0.5 + (reducedMotion ? 0 : 0.06 * Math.sin(now / 130)));
    ctx.beginPath(); ctx.arc(c.x, c.y - 4, r, 0, Math.PI * 2);
    ctx.setLineDash([9, 7]); ctx.lineWidth = 4; ctx.strokeStyle = '#b8860b'; ctx.stroke();
    ctx.setLineDash([]);
    text('?', c.x, c.y - 4 - r - 14, 26, '#b8860b');
  }
  // wrong marks: red X with white rim
  for (const m of wrongMarks) {
    if (m.panel !== panel || now > m.until) continue;
    const s = 15;
    for (const [wdt, col] of [[9, '#ffffff'], [5, '#c9184a']]) {
      ctx.lineWidth = wdt; ctx.lineCap = 'round'; ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
    }
  }
  // keyboard focus ring
  if (keyboardMode && state === 'play' && panel === focusPanel) {
    const c = slotCenter(panel, focusSlot);
    ctx.beginPath(); ctx.roundRect(c.x - cw / 2 + 4, c.y - ch / 2 + 4, cw - 8, ch - 8, 10);
    ctx.lineWidth = 4; ctx.strokeStyle = '#123a8f'; ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
}

const BUTTONS = [];
function button(id, x, y, w, h, label, fill = '#ffd23f', ink = '#2b1a08') {
  BUTTONS.push({ id, x, y, w, h });
  rr(x, y, w, h, 12, fill);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 19, ink);
}

function drawHud() {
  const cabinet = CABINETS[puzzle.cabinetIndex];
  text('SECOND CABINET', 56, 40, 34, '#ffe9b8', 'left', 900);
  const label = puzzleNumber >= 0
    ? `Puzzle ${puzzleNumber + 1} of ${CAMPAIGN_PUZZLES} · ${cabinet.name}`
    : `Endless cabinet · ${cabinet.name}`;
  text(label, 56, 74, 18, '#ffffff', 'left', 600);
  // remaining counter: pips + number, the thing the judge must read at a glance
  const total = puzzle.lies.length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 - (total - 1) * 17 + i * 34;
    ctx.beginPath(); ctx.arc(x, 38, 13, 0, Math.PI * 2);
    ctx.fillStyle = i < found.size ? '#2ec4b6' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(i < found.size ? '✓' : '?', x, 39, 15, i < found.size ? '#06302a' : '#ffffff');
  }
  text(`${remaining()} LIE${remaining() === 1 ? '' : 'S'} LEFT`, W / 2, 74, 24, '#ffd23f', 'center', 900);
  // bell timer bar + seconds
  const frac = Math.max(0, timeLeft / puzzle.seconds);
  rr(W - 356, 24, 300, 22, 11, 'rgba(255,255,255,0.2)');
  rr(W - 356, 24, 300 * frac, 22, 11, frac < 0.25 ? '#e63946' : '#2ec4b6');
  text(`🔔 ${Math.ceil(timeLeft)}s`, W - 56, 66, 22, frac < 0.25 ? '#ff8fa3' : '#ffffff', 'right', 900);
  text(`Score ${score.toLocaleString()}${combo > 1 ? ` · combo ×${combo}` : ''}`, W - 56, 92, 17, '#ffe9b8', 'right', 600);
  if (performance.now() < messageUntil) text(message, W / 2, 112, 19, '#ffffff');
  button('hint', 56, H - 64, 252, 46, `Ask the keeper (H) · ${hintsLeft} left`, hintsLeft ? '#ffd23f' : '#8d8577');
  button('restart', 322, H - 64, 140, 46, 'Restart (R)', '#e8f4ec');
  button('menu', 476, H - 64, 164, 46, 'Cabinets (Esc)', '#e8f4ec');
  text('Click either cabinet · arrows + Enter · wrong click −5s',
    W - 56, H - 41, 16, 'rgba(255,255,255,0.85)', 'right', 600);
}

function drawMenu() {
  drawWall(CABINETS[1]);
  text('SECOND CABINET', W / 2, 84, 64, '#ffe9b8', 'center', 900);
  text('The curator swore both cabinets match. He lied — accuse every swapped curio', W / 2, 136, 22, '#ffffff', 'center', 600);
  text('before the opening bell, or spend your hints and let the lie open the museum.', W / 2, 166, 22, '#ffffff', 'center', 600);
  text(`${COUNTS.campaignPuzzles} puzzles · ${COUNTS.cabinets} cabinets · ${COUNTS.curioKinds} curios · ${COUNTS.lieKinds} kinds of lie · endless seeded cabinets`,
    W / 2, 204, 19, '#ffd23f', 'center', 800);
  // cabinet cards: name, keeper, star progress, play button per cabinet
  CABINETS.forEach((cabinet, i) => {
    const x = 70 + (i % 3) * 390, y = 238 + Math.floor(i / 3) * 178;
    const firstPuzzle = i * 6;
    const locked = firstPuzzle > unlocked;
    rr(x, y, 360, 158, 16, locked ? 'rgba(255,255,255,0.10)' : cabinet.panel);
    rr(x, y, 360, 40, 16, cabinet.frame);
    text(cabinet.name, x + 180, y + 21, 20, '#ffe9b8');
    const earned = [0, 1, 2, 3, 4, 5].reduce((s, t) => s + (stars[firstPuzzle + t] || 0), 0);
    text(locked ? '🔒 clear the cabinet before this one' : `${cabinet.keeper} · ★ ${earned}/18`,
      x + 180, y + 62, 17, locked ? '#ffffff' : '#333333', 'center', 600);
    // six tier dots, click one to play that puzzle
    for (let t = 0; t < 6; t++) {
      const n = firstPuzzle + t;
      const cx = x + 52 + t * 52, cy = y + 108;
      const open = n <= unlocked;
      ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.fillStyle = open ? cabinet.palette[t % 8] : 'rgba(120,120,120,0.5)';
      ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      text(open ? String(t + 1) : '🔒', cx, cy + 1, open ? 18 : 13, '#ffffff');
      if (stars[n]) text('★'.repeat(stars[n]), cx, cy + 34, 12, '#b8860b');
      if (open) BUTTONS.push({ id: `puzzle:${n}`, x: cx - 23, y: cy - 23, w: 46, h: 46 });
    }
  });
  button('endless', W / 2 - 190, H - 66, 380, 48, '∞  Endless seeded cabinet', '#2ec4b6', '#06302a');
}

function drawEndCard() {
  drawWall(CABINETS[puzzle.cabinetIndex]);
  drawCabinet(0); drawCabinet(1);
  ctx.fillStyle = 'rgba(8,6,20,0.62)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 330, 190, 660, 320, 22, '#fff8ec');
  if (state === 'complete') {
    text('CABINET CLEARED!', W / 2, 248, 42, '#1b7a43', 'center', 900);
    const earned = puzzleNumber >= 0 ? (stars[puzzleNumber] || 1) : 3;
    text('★'.repeat(earned) + '☆'.repeat(3 - earned), W / 2, 300, 44, '#e9a13b');
    text(`Every lie accused with ${Math.ceil(timeLeft)}s to spare · mistakes ${mistakes} · best combo ×${bestCombo}`,
      W / 2, 348, 19, '#333333', 'center', 600);
    text(`Score ${score.toLocaleString()}`, W / 2, 384, 26, '#2b1a08', 'center', 900);
    if (puzzleNumber >= 0 && puzzleNumber < CAMPAIGN_PUZZLES - 1) {
      button('next', W / 2 - 230, 424, 210, 52, 'Next puzzle →', '#2ec4b6', '#06302a');
    } else {
      button('endless', W / 2 - 230, 424, 210, 52, '∞ Endless', '#2ec4b6', '#06302a');
    }
    button('menu', W / 2 + 20, 424, 210, 52, 'Cabinets', '#ffd23f');
  } else {
    text('THE BELL RANG', W / 2, 248, 42, '#c9184a', 'center', 900);
    text(`The lie opens the museum: ${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden.`,
      W / 2, 306, 20, '#333333', 'center', 600);
    text('The rings show what you accused. The rest is still smirking.', W / 2, 340, 18, '#555555', 'center', 600);
    text(`Score ${score.toLocaleString()}`, W / 2, 384, 26, '#2b1a08', 'center', 900);
    button('retry', W / 2 - 230, 424, 210, 52, 'Try again (R)', '#2ec4b6', '#06302a');
    button('menu', W / 2 + 20, 424, 210, 52, 'Cabinets', '#ffd23f');
  }
}

function drawParticles(dt) {
  for (const p of particles) {
    if (p.life <= 0) continue;
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  BUTTONS.length = 0;
  if (state === 'play' && !frozen) {
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; finishPuzzle(false); }
  }
  if (state === 'menu') drawMenu();
  else if (state === 'play') {
    drawWall(CABINETS[puzzle.cabinetIndex]);
    drawCabinet(0); drawCabinet(1); drawHud();
  } else drawEndCard();
  drawParticles(reducedMotion ? 0 : dt);
  requestAnimationFrame(frame);
}

// ---------- input
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  const hit = BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  if (state !== 'play') return;
  for (let panel = 0; panel < 2; panel++) {
    if (x >= PANEL_X[panel] && x <= PANEL_X[panel] + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      keyboardMode = false;
      accuse(panel, x, y);
      return;
    }
  }
});
function pressButton(id) {
  tone(440, 0.07, 'triangle', 0.05);
  if (id === 'hint') useHint();
  else if (id === 'restart' || id === 'retry') {
    if (puzzleNumber >= 0) startPuzzle(puzzleNumber);
    else startPuzzle(0, puzzle.seed);
  } else if (id === 'menu') state = 'menu';
  else if (id === 'next') startPuzzle(Math.min(CAMPAIGN_PUZZLES - 1, puzzleNumber + 1));
  else if (id === 'endless') startPuzzle(0, (Math.random() * 0xffffffff) >>> 0);
  else if (id.startsWith('puzzle:')) startPuzzle(Number(id.slice(7)));
}
addEventListener('keydown', (event) => {
  const code = event.code;
  if (code === 'KeyM') { muted = !muted; say(muted ? 'Sound off.' : 'Sound on.'); return; }
  if (state === 'menu') {
    if (code === 'Enter' || code === 'Space') startPuzzle(Math.min(unlocked, CAMPAIGN_PUZZLES - 1));
    return;
  }
  if (code === 'Escape') { state = 'menu'; return; }
  if (code === 'KeyH') { useHint(); return; }
  if (code === 'KeyR') { pressButton('restart'); return; }
  if (state !== 'play') {
    if (code === 'Enter' || code === 'Space') pressButton(state === 'complete' ? 'next' : 'retry');
    return;
  }
  const col = focusSlot % puzzle.cols, row = Math.floor(focusSlot / puzzle.cols);
  if (code.startsWith('Arrow')) {
    keyboardMode = true;
    let c = col, r = row;
    if (code === 'ArrowLeft') c = Math.max(0, col - 1);
    if (code === 'ArrowRight') c = Math.min(puzzle.cols - 1, col + 1);
    if (code === 'ArrowUp') r = Math.max(0, row - 1);
    if (code === 'ArrowDown') r = Math.min(puzzle.rows - 1, row + 1);
    focusSlot = r * puzzle.cols + c;
    event.preventDefault();
  } else if (code === 'Tab') {
    keyboardMode = true; focusPanel = 1 - focusPanel; event.preventDefault();
  } else if (code === 'Enter' || code === 'Space') {
    const c = slotCenter(focusPanel, focusSlot);
    accuse(focusPanel, c.x, c.y);
    event.preventDefault();
  }
});

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

// ---------- screenshot / self-test hooks (real game states, seeded)
function autoFind(n) {
  for (const lie of puzzle.lies.slice(0, n)) {
    const c = slotCenter(1, lie.slot);
    accuse(1, c.x, c.y);
  }
}
const shot = params.get('shot');
if (shot === 'cover') { startPuzzle(10); autoFind(3); frozen = true; timeLeft = 64; }
else if (shot === 'menu') { unlocked = 35; state = 'menu'; }
else if (shot === 'play') { startPuzzle(1); autoFind(1); frozen = true; timeLeft = 58; }
else if (shot === 'hard') { startPuzzle(35); autoFind(2); frozen = true; timeLeft = 81; }
else if (shot === 'complete') { startPuzzle(4); autoFind(puzzle.lies.length); frozen = true; }

if (params.get('test') === '1') {
  // Construction audit: 36 campaign + 500 endless puzzles, key vs pictures.
  let audited = 0, bad = 0;
  const check = (p) => {
    audited++;
    const diffSlots = [];
    for (let s = 0; s < p.pictureA.length; s++) {
      if (JSON.stringify(p.pictureA[s]) !== JSON.stringify(p.pictureB[s])) diffSlots.push(s);
    }
    const keySlots = p.lies.map((l) => l.slot).sort((a, b) => a - b);
    if (JSON.stringify(diffSlots) !== JSON.stringify(keySlots)) bad++;
    if (new Set(keySlots).size !== keySlots.length) bad++;
  };
  for (let n = 0; n < CAMPAIGN_PUZZLES; n++) check(campaignPuzzle(n));
  for (let s = 1; s <= 500; s++) check(endlessPuzzle(s * 2654435761 >>> 0));
  // Flow audit: find, wrong click, hint, complete.
  startPuzzle(0);
  const lie = puzzle.lies[0];
  let c = slotCenter(1, lie.slot); accuse(1, c.x, c.y);
  const foundOk = found.size === 1;
  const innocent = Array.from({ length: puzzle.cols * puzzle.rows }, (_, s) => s)
    .find((s) => !puzzle.lies.some((l) => l.slot === s));
  c = slotCenter(0, innocent); accuse(0, c.x, c.y);
  const wrongOk = mistakes === 1;
  useHint();
  const hintOk = hintsLeft === 2 && hintSlot >= 0;
  for (const l of puzzle.lies.slice(1)) { const cc = slotCenter(0, l.slot); accuse(0, cc.x, cc.y); }
  const completeOk = state === 'complete';
  const result = { audited, bad, foundOk, wrongOk, hintOk, completeOk, counts: COUNTS };
  document.title = `TESTRESULT ${JSON.stringify(result)}`;
  statusEl.textContent = document.title;
  console.log(document.title);
}

requestAnimationFrame(frame);
