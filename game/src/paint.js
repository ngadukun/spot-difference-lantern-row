// paint.js — tiny canvas drawing kit shared by every scene painter.
// All coordinates are in panel space: 560 wide, 440 tall, origin top-left.

export const PANEL_W = 560;
export const PANEL_H = 440;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function box(ctx, x, y, w, h, color, radius = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
}

export function label(ctx, text, x, y, size, color, align = "center", weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// Deterministic scatter so both panels share identical stars, speckles, etc.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function starField(ctx, seed, count, top, bottom, color = "rgba(255,246,220,0.9)") {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = 8 + rnd() * (PANEL_W - 16);
    const y = top + rnd() * (bottom - top);
    const r = 0.8 + rnd() * 1.7;
    disc(ctx, x, y, r, color);
    if (rnd() > 0.82) {
      line(ctx, x - r * 3, y, x + r * 3, y, "rgba(255,246,220,0.35)", 1);
      line(ctx, x, y - r * 3, x, y + r * 3, "rgba(255,246,220,0.35)", 1);
    }
  }
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function lantern(ctx, x, y, r, body, trim = "#7a2d1d") {
  glow(ctx, x, y, r * 3.1, "rgba(255,176,66,0.20)");
  line(ctx, x, y - r - 16, x, y - r, trim, 2);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,30,10,0.45)";
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(f * 1.4)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - r * 0.42, y - r - 4, r * 0.84, 6, trim, 2);
  box(ctx, x - r * 0.42, y + r - 2, r * 0.84, 6, trim, 2);
  line(ctx, x, y + r + 4, x, y + r + 15, "#e8b64c", 3);
  disc(ctx, x, y, r * 0.3, "rgba(255,244,200,0.85)");
}

export function windowPane(ctx, x, y, w, h, lit, frame = "#2b1d3d") {
  box(ctx, x - 2, y - 2, w + 4, h + 4, frame, 3);
  box(ctx, x, y, w, h, lit ? "#ffd98a" : "#3d4a6b", 2);
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, "rgba(255,205,110,0.22)");
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

export function catSilhouette(ctx, x, y, s, color = "#191024") {
  // Sitting cat: haunch, chest, head, ears, curled tail.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 15 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 8 * s, y - 12 * s, 9 * s, 13 * s, -0.25, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x + 13 * s, y - 27 * s, 8.5 * s, color);
  poly(ctx, [[x + 6 * s, y - 33 * s], [x + 8 * s, y - 42 * s], [x + 13 * s, y - 34 * s]], color);
  poly(ctx, [[x + 15 * s, y - 34 * s], [x + 20 * s, y - 42 * s], [x + 21 * s, y - 32 * s]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 13 * s, y - 2 * s, 11 * s, Math.PI * 0.7, Math.PI * 1.75);
  ctx.stroke();
  disc(ctx, x + 16 * s, y - 28 * s, 1.4 * s, "#ffd98a");
}

export function bird(ctx, x, y, s, color) {
  curve(ctx, x - 11 * s, y, x - 5 * s, y - 7 * s, x, y, color, 2.4 * s);
  curve(ctx, x, y, x + 5 * s, y - 7 * s, x + 11 * s, y, color, 2.4 * s);
}

export function plantPot(ctx, x, y, s, leaf, pot = "#b5542f") {
  poly(ctx, [[x - 13 * s, y], [x + 13 * s, y], [x + 9 * s, y + 20 * s], [x - 9 * s, y + 20 * s]], pot);
  box(ctx, x - 15 * s, y - 5 * s, 30 * s, 7 * s, pot, 2);
  const rnd = seeded(Math.round(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.9;
    const len = (20 + rnd() * 18) * s;
    const tx = x + Math.cos(a) * len;
    const ty = y - 4 * s + Math.sin(a) * len;
    curve(ctx, x, y - 4 * s, x + Math.cos(a) * len * 0.4, y - 4 * s + Math.sin(a) * len * 0.7, tx, ty, leaf, 3 * s);
    disc(ctx, tx, ty, 4.2 * s, leaf);
  }
}

export function steamCurl(ctx, x, y, s, color = "rgba(255,250,238,0.75)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 8 * s, y - 12 * s, x + 9 * s, y - 20 * s, x, y - 34 * s);
  ctx.stroke();
}

export function bunting(ctx, x1, y1, x2, y2, sag, flags, skipIndex = -1) {
  const colors = ["#ff5d73", "#ffb340", "#5ee08a", "#54c8e8", "#c792ff", "#ffd98a"];
  ctx.strokeStyle = "rgba(255,240,210,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / flags;
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    poly(ctx, [[px - 9, py], [px + 9, py], [px, py + 20]], colors[i % colors.length]);
  }
}
