// Vector art for the 24 curio kinds. Each curio is drawn from primitives in a
// unit box centred on (0,0) with radius ~0.42, scaled by the caller. Every
// curio carries one small detail (a dot, stripe or eye) whose side flips for
// the 'detail-flipped' lie, so that lie is visible on every kind.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function box(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, w, stroke) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = stroke; ctx.stroke();
}
const INK = 'rgba(30,20,40,0.85)';
const PAPER = 'rgba(255,252,245,0.95)';

// The flippable detail: a bright dot with a dark rim, left or right of centre.
function detailDot(ctx, flip, y = 0.08) {
  const x = flip ? 0.17 : -0.17;
  circle(ctx, x, y, 0.085, INK);
  circle(ctx, x, y, 0.055, PAPER);
}

const ART = {
  star(ctx, c, flip) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.19 : 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, c); detailDot(ctx, flip, 0.02);
  },
  moon(ctx, c, flip, panel) {
    circle(ctx, -0.05, 0, 0.4, c);
    circle(ctx, 0.14, -0.12, 0.33, panel); // bite painted in the panel colour
    detailDot(ctx, flip, 0.18);
  },
  key(ctx, c, flip) {
    circle(ctx, -0.2, -0.12, 0.2, c);
    circle(ctx, -0.2, -0.12, 0.1, PAPER);
    line(ctx, -0.08, 0.0, 0.34, 0.34, 0.13, c);
    line(ctx, 0.2, 0.2, 0.34, 0.08, 0.11, c);
    line(ctx, 0.32, 0.32, 0.44, 0.2, 0.11, c);
    detailDot(ctx, flip, -0.3);
  },
  bottle(ctx, c, flip) {
    box(ctx, -0.09, -0.42, 0.18, 0.2, 0.04, c);
    box(ctx, -0.24, -0.24, 0.48, 0.66, 0.14, c);
    box(ctx, -0.15, -0.05, 0.3, 0.3, 0.05, PAPER);
    detailDot(ctx, flip, 0.1);
  },
  flower(ctx, c, flip) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      circle(ctx, Math.cos(a) * 0.24, Math.sin(a) * 0.24 - 0.05, 0.17, c);
    }
    circle(ctx, 0, -0.05, 0.15, '#ffd23f');
    line(ctx, 0, 0.1, 0, 0.42, 0.08, '#43aa8b');
    detailDot(ctx, flip, -0.05);
  },
  fish(ctx, c, flip) {
    ctx.beginPath(); ctx.ellipse(-0.05, 0, 0.34, 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[0.24, 0], [0.46, -0.24], [0.46, 0.24]], c);
    circle(ctx, -0.22, -0.05, 0.06, INK);
    line(ctx, flip ? 0.08 : -0.02, -0.16, flip ? 0.08 : -0.02, 0.16, 0.07, PAPER);
  },
  shell(ctx, c, flip) {
    ctx.beginPath(); ctx.arc(0, 0.18, 0.4, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      line(ctx, 0, 0.18, Math.sin(a) * 0.38, 0.18 - Math.cos(a) * 0.38, 0.045, PAPER);
    }
    box(ctx, -0.42, 0.14, 0.84, 0.12, 0.05, c);
    detailDot(ctx, flip, 0.32);
  },
  lantern(ctx, c, flip) {
    box(ctx, -0.16, -0.44, 0.32, 0.1, 0.04, INK);
    ctx.beginPath(); ctx.ellipse(0, 0.02, 0.3, 0.38, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    for (const x of [-0.18, 0, 0.18]) line(ctx, x, -0.32, x, 0.36, 0.04, 'rgba(30,20,40,0.35)');
    box(ctx, -0.16, 0.38, 0.32, 0.1, 0.04, INK);
    detailDot(ctx, flip, 0.02);
  },
  rocket(ctx, c, flip) {
    ctx.beginPath(); ctx.ellipse(0, -0.08, 0.2, 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[-0.18, 0.12], [-0.4, 0.42], [-0.14, 0.4]], '#e63946');
    poly(ctx, [[0.18, 0.12], [0.4, 0.42], [0.14, 0.4]], '#e63946');
    circle(ctx, 0, -0.16, 0.11, PAPER);
    circle(ctx, 0, -0.16, 0.07, '#277da1');
    detailDot(ctx, flip, 0.14);
  },
  cupcake(ctx, c, flip) {
    poly(ctx, [[-0.3, 0.05], [0.3, 0.05], [0.2, 0.44], [-0.2, 0.44]], '#b07d4f');
    circle(ctx, -0.18, -0.02, 0.18, c); circle(ctx, 0.18, -0.02, 0.18, c);
    circle(ctx, 0, -0.18, 0.2, c);
    circle(ctx, 0, -0.38, 0.09, '#e63946');
    detailDot(ctx, flip, 0.24);
  },
  hat(ctx, c, flip) {
    box(ctx, -0.24, -0.4, 0.48, 0.52, 0.06, c);
    box(ctx, -0.24, -0.02, 0.48, 0.14, 0.03, INK);
    ctx.beginPath(); ctx.ellipse(0, 0.16, 0.46, 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    detailDot(ctx, flip, -0.22);
  },
  boot(ctx, c, flip) {
    box(ctx, -0.28, -0.42, 0.34, 0.62, 0.06, c);
    poly(ctx, [[-0.28, 0.2], [0.06, 0.2], [0.42, 0.34], [0.42, 0.44], [-0.28, 0.44]], c);
    box(ctx, -0.3, -0.46, 0.38, 0.12, 0.04, PAPER);
    detailDot(ctx, flip, -0.1);
  },
  clock(ctx, c, flip) {
    circle(ctx, 0, 0, 0.42, c);
    circle(ctx, 0, 0, 0.34, PAPER);
    line(ctx, 0, 0, 0, -0.24, 0.06, INK);
    line(ctx, 0, 0, flip ? -0.2 : 0.2, 0.1, 0.06, INK);
    circle(ctx, 0, 0, 0.05, INK);
  },
  gem(ctx, c, flip) {
    poly(ctx, [[-0.4, -0.12], [-0.18, -0.34], [0.18, -0.34], [0.4, -0.12], [0, 0.44]], c);
    poly(ctx, [[-0.4, -0.12], [0.4, -0.12], [0, 0.44]], 'rgba(255,255,255,0.35)');
    line(ctx, -0.18, -0.34, 0, -0.12, 0.04, PAPER);
    line(ctx, 0.18, -0.34, 0, -0.12, 0.04, PAPER);
    detailDot(ctx, flip, -0.22);
  },
  leaf(ctx, c, flip) {
    ctx.beginPath();
    ctx.moveTo(-0.36, 0.36);
    ctx.quadraticCurveTo(-0.4, -0.36, 0.38, -0.38);
    ctx.quadraticCurveTo(0.36, 0.34, -0.36, 0.36);
    ctx.fillStyle = c; ctx.fill();
    line(ctx, -0.32, 0.32, 0.3, -0.3, 0.05, PAPER);
    detailDot(ctx, flip, 0.12);
  },
  mushroom(ctx, c, flip) {
    ctx.beginPath(); ctx.arc(0, 0.05, 0.42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    box(ctx, -0.14, 0.05, 0.28, 0.36, 0.08, PAPER);
    circle(ctx, flip ? 0.2 : -0.2, -0.16, 0.09, PAPER);
    circle(ctx, flip ? -0.08 : 0.1, -0.26, 0.06, PAPER);
  },
  bell(ctx, c, flip) {
    ctx.beginPath();
    ctx.moveTo(-0.3, 0.28);
    ctx.quadraticCurveTo(-0.3, -0.3, 0, -0.34);
    ctx.quadraticCurveTo(0.3, -0.3, 0.3, 0.28);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    box(ctx, -0.4, 0.26, 0.8, 0.12, 0.05, c);
    circle(ctx, 0, 0.46, 0.09, INK);
    circle(ctx, 0, -0.4, 0.08, INK);
    detailDot(ctx, flip, -0.02);
  },
  kite(ctx, c, flip) {
    poly(ctx, [[0, -0.44], [0.3, -0.05], [0, 0.34], [-0.3, -0.05]], c);
    poly(ctx, [[0, -0.44], [0.3, -0.05], [0, -0.05]], 'rgba(255,255,255,0.4)');
    line(ctx, 0, 0.34, flip ? -0.16 : 0.16, 0.48, 0.04, INK);
    detailDot(ctx, flip, 0.12);
  },
  anchor(ctx, c, flip) {
    circle(ctx, 0, -0.34, 0.1, c);
    circle(ctx, 0, -0.34, 0.05, PAPER);
    line(ctx, 0, -0.26, 0, 0.36, 0.11, c);
    line(ctx, -0.26, -0.12, 0.26, -0.12, 0.1, c);
    ctx.beginPath(); ctx.arc(0, 0.05, 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 0.11; ctx.strokeStyle = c; ctx.stroke();
    poly(ctx, [[-0.42, 0.12], [-0.2, 0.06], [-0.28, 0.28]], c);
    poly(ctx, [[0.42, 0.12], [0.2, 0.06], [0.28, 0.28]], c);
    detailDot(ctx, flip, -0.12);
  },
  balloon(ctx, c, flip) {
    ctx.beginPath(); ctx.ellipse(0, -0.12, 0.3, 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[-0.07, 0.24], [0.07, 0.24], [0, 0.34]], c);
    ctx.beginPath();
    ctx.moveTo(0, 0.34);
    ctx.quadraticCurveTo(flip ? -0.18 : 0.18, 0.44, 0, 0.52);
    ctx.lineWidth = 0.04; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -0.12, -0.26, 0.08, 'rgba(255,255,255,0.65)');
  },
  crown(ctx, c, flip) {
    poly(ctx, [[-0.42, 0.3], [-0.42, -0.22], [-0.2, 0.02], [0, -0.36], [0.2, 0.02], [0.42, -0.22], [0.42, 0.3]], c);
    box(ctx, -0.42, 0.3, 0.84, 0.12, 0.04, c);
    circle(ctx, flip ? 0.22 : -0.22, 0.12, 0.08, '#e63946');
    circle(ctx, flip ? -0.22 : 0.22, 0.12, 0.06, '#277da1');
    circle(ctx, 0, 0.1, 0.07, PAPER);
  },
  umbrella(ctx, c, flip) {
    ctx.beginPath(); ctx.arc(0, 0.08, 0.44, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (const x of [-0.22, 0, 0.22]) line(ctx, 0, -0.34, x, 0.08, 0.04, PAPER);
    line(ctx, 0, 0.08, 0, 0.36, 0.07, INK);
    ctx.beginPath(); ctx.arc(flip ? -0.1 : 0.1, 0.36, 0.1, Math.PI, 0, flip);
    ctx.lineWidth = 0.07; ctx.strokeStyle = INK; ctx.stroke();
    detailDot(ctx, flip, -0.14);
  },
  teapot(ctx, c, flip) {
    ctx.beginPath(); ctx.ellipse(0, 0.08, 0.34, 0.28, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[-0.3, -0.02], [-0.48, -0.2], [-0.42, 0.08], [-0.28, 0.14]], c);
    ctx.beginPath(); ctx.arc(0.36, 0.06, 0.15, -1.2, 1.2);
    ctx.lineWidth = 0.09; ctx.strokeStyle = c; ctx.stroke();
    box(ctx, -0.16, -0.26, 0.32, 0.1, 0.04, c);
    circle(ctx, 0, -0.32, 0.07, INK);
    detailDot(ctx, flip, 0.08);
  },
  telescope(ctx, c, flip) {
    ctx.save(); ctx.rotate(-0.6);
    box(ctx, -0.44, -0.13, 0.62, 0.26, 0.08, c);
    box(ctx, 0.16, -0.09, 0.3, 0.18, 0.06, INK);
    ctx.restore();
    line(ctx, -0.05, 0.12, -0.3, 0.46, 0.07, INK);
    line(ctx, -0.05, 0.12, 0.2, 0.46, 0.07, INK);
    detailDot(ctx, flip, -0.24);
  },
};

export function drawCurio(ctx, curio, palette, cx, cy, size, panel = '#ffffff') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(curio.tilt || 0);
  ctx.scale(size, size);
  // Soft contact shadow so curios sit on the shelf instead of floating.
  ctx.beginPath(); ctx.ellipse(0, 0.46, 0.34, 0.07, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30,20,40,0.18)'; ctx.fill();
  ART[curio.kind](ctx, palette[curio.color], curio.flip, panel);
  ctx.restore();
}
