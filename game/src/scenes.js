// scenes.js — the three twin-panel scenes. Each painter draws one panel;
// the right panel passes a set of "changed" difference ids, the left none.
// Every difference is hidden inside a busy, likeable picture on purpose.

import {
  PANEL_W, PANEL_H, skyGradient, disc, ring, box, poly, line, curve, label,
  seeded, starField, glow, lantern, windowPane, catSilhouette, bird,
  plantPot, steamCurl, bunting,
} from "./paint.js";

function rooftops(ctx, baseY, color, seed) {
  const rnd = seeded(seed);
  let x = -10;
  while (x < PANEL_W + 10) {
    const w = 58 + rnd() * 74;
    const h = 46 + rnd() * 66;
    box(ctx, x, baseY - h, w, h + 8, color);
    poly(ctx, [[x - 4, baseY - h], [x + w / 2, baseY - h - 20 - rnd() * 14], [x + w + 4, baseY - h]], color);
    x += w + 6 + rnd() * 22;
  }
}

function cobbles(ctx, y, h, seed, base, fleck) {
  box(ctx, 0, y, PANEL_W, h, base);
  const rnd = seeded(seed);
  for (let i = 0; i < 130; i++) {
    const cx = rnd() * PANEL_W;
    const cy = y + 6 + rnd() * (h - 12);
    ctx.strokeStyle = fleck;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12 + rnd() * 16, 4.5 + rnd() * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/* ---------------- Scene 1: Night Market (8 differences) ---------------- */

function paintNightMarket(ctx, changed) {
  skyGradient(ctx, [[0, "#1c1440"], [0.55, "#3a2158"], [1, "#6b3358"]]);
  starField(ctx, 41, 90, 6, 190);
  // Crescent moon; the changed panel flips which way it faces.
  glow(ctx, 492, 58, 62, "rgba(255,240,200,0.28)");
  disc(ctx, 492, 58, 26, "#ffeec2");
  disc(ctx, changed.has("moon-flip") ? 478 : 506, 50, 22, "#2a1a4e");
  rooftops(ctx, 252, "#241739", 7);
  // Lit windows sprinkled on the rooftops; one goes dark in the twin.
  const wins = [[52, 196], [118, 214], [196, 188], [286, 206], [356, 192], [428, 212], [508, 196], [160, 228], [322, 230], [472, 232]];
  wins.forEach(([x, y], i) => {
    const lit = !(changed.has("window-dark") && i === 4);
    windowPane(ctx, x, y, 17, 22, lit);
  });
  // The rooftop cat, present in one panel only.
  if (!changed.has("cat-gone")) catSilhouette(ctx, 448, 168, 1.05);
  else catSilhouette(ctx, 448, 168, 0.001, "rgba(0,0,0,0)");

  bunting(ctx, 6, 66, 300, 44, 44, 9, changed.has("flag-missing") ? 2 : -1);
  bunting(ctx, 300, 44, 554, 78, 40, 8);

  // Left stall: noodle counter with lanterns and steam.
  box(ctx, 28, 252, 216, 118, "#4a2a3d");
  poly(ctx, [[18, 258], [136, 216], [254, 258]], "#c63d4e");
  for (let i = 0; i < 6; i++) poly(ctx, [[18 + i * 39.4, 258], [37 + i * 39.4, 244.5], [57 + i * 39.4, 258]], i % 2 ? "#e8e0cc" : "#c63d4e");
  box(ctx, 28, 252, 216, 10, "#33202e");
  box(ctx, 44, 300, 184, 16, "#7a4a2b", 3);
  box(ctx, 44, 316, 184, 54, "#5d3822");
  for (let i = 0; i < 5; i++) line(ctx, 62 + i * 38, 320, 62 + i * 38, 366, "rgba(0,0,0,0.25)", 3);
  // Sign board; the price digit changes.
  box(ctx, 66, 326, 140, 34, "#f4e3bb", 6);
  label(ctx, changed.has("sign-price") ? "RAMEN · 9" : "RAMEN · 5", 136, 344, 21, "#8a2f3c");
  // Bowls with steam; one extra curl appears in the twin.
  for (const bx of [78, 136, 194]) {
    poly(ctx, [[bx - 21, 298], [bx + 21, 298], [bx + 13, 317], [bx - 13, 317]], "#e8e0cc");
    poly(ctx, [[bx - 21, 298], [bx + 21, 298], [bx + 18, 306], [bx - 18, 306]], "#c63d4e");
    ctx.fillStyle = "#f7c65e";
    ctx.beginPath(); ctx.ellipse(bx, 297, 20, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    curve(ctx, bx - 12, 296, bx - 4, 292, bx + 3, 296, "#e8a33d", 2.4);
    curve(ctx, bx - 2, 297, bx + 6, 293, bx + 13, 297, "#e8a33d", 2.4);
    steamCurl(ctx, bx - 6, 292, 0.9);
    steamCurl(ctx, bx + 7, 292, 0.75);
  }
  if (changed.has("steam-extra")) steamCurl(ctx, 136, 288, 1.25, "rgba(255,250,238,0.95)");
  lantern(ctx, 52, 128, 21, "#ff8a3d");
  lantern(ctx, 150, 104, 24, changed.has("lantern-teal") ? "#2ec4b6" : "#ff5d73");
  lantern(ctx, 238, 132, 19, "#ffb340");

  // Right stall: jars of pickles and hanging herbs.
  box(ctx, 316, 258, 216, 112, "#2e3d4a");
  poly(ctx, [[306, 264], [424, 222], [542, 264]], "#2a7f76");
  for (let i = 0; i < 6; i++) poly(ctx, [[306 + i * 39.4, 264], [325 + i * 39.4, 250.5], [345 + i * 39.4, 264]], i % 2 ? "#e8e0cc" : "#2a7f76");
  box(ctx, 316, 258, 216, 10, "#1f2c36");
  box(ctx, 332, 306, 184, 14, "#6b4a2f", 3);
  box(ctx, 332, 320, 184, 50, "#4c3423");
  box(ctx, 362, 328, 124, 32, "#f4e3bb", 6);
  label(ctx, "PICKLES", 424, 345, 19, "#2a5d56");
  const jarColors = ["#e86a4e", "#7fb069", "#f2b64c", "#c65d8f"];
  const jarCount = changed.has("jar-count") ? 3 : 4;
  for (let i = 0; i < jarCount; i++) {
    const jx = 356 + i * 46;
    box(ctx, jx - 15, 268, 30, 38, "rgba(220,240,245,0.35)", 7);
    box(ctx, jx - 12, 278, 24, 25, jarColors[i], 6);
    box(ctx, jx - 16, 262, 32, 9, "#8a5a33", 3);
    disc(ctx, jx - 5, 288, 4, "rgba(255,255,255,0.5)");
  }
  for (const hx of [340, 508]) {
    line(ctx, hx, 330, hx, 344, "#3f6212", 2);
    disc(ctx, hx, 352, 9, "#5b8c3e");
    disc(ctx, hx - 7, 346, 6, "#4a7a34");
    disc(ctx, hx + 7, 346, 6, "#6da354");
  }
  lantern(ctx, 330, 140, 18, "#ffb340");
  lantern(ctx, 512, 126, 22, "#ff8a3d");

  cobbles(ctx, 370, 70, 99, "#3a2745", "rgba(255,205,150,0.16)");
  glow(ctx, 136, 392, 120, "rgba(255,150,80,0.14)");
  glow(ctx, 424, 392, 120, "rgba(90,220,200,0.10)");
  // String of bulbs across the lane.
  curve(ctx, 0, 168, 280, 208, 560, 160, "rgba(255,240,210,0.5)", 1.6);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const px = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 280 + t * t * 560;
    const py = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 208 + t * t * 160;
    disc(ctx, px, py + 6, 4.4, i % 2 ? "#ffd98a" : "#ffb3c1");
    glow(ctx, px, py + 6, 15, "rgba(255,205,110,0.20)");
  }
}

/* ---------------- Scene 2: Harbor Dawn (9 differences) ---------------- */

function paintHarborDawn(ctx, changed) {
  skyGradient(ctx, [[0, "#2b3a6b"], [0.45, "#b6546e"], [0.72, "#f2a65a"], [1, "#f7c65e"]]);
  starField(ctx, 123, 34, 6, 110, "rgba(255,246,220,0.55)");
  // Low sun and its glitter path.
  glow(ctx, 280, 252, 150, "rgba(255,190,90,0.45)");
  disc(ctx, 280, 252, 44, "#ffd98a");
  disc(ctx, 280, 252, 36, "#ffe9b8");
  // Headland with lighthouse; its lamp is lit in one panel only.
  poly(ctx, [[0, 268], [120, 232], [196, 268], [196, 300], [0, 300]], "#33305e");
  const lampOn = !changed.has("lamp-off");
  if (lampOn) {
    const beam = ctx.createLinearGradient(96, 128, 330, 96);
    beam.addColorStop(0, "rgba(255,240,190,0.5)");
    beam.addColorStop(1, "rgba(255,240,190,0)");
    ctx.fillStyle = beam;
    poly(ctx, [[100, 122], [336, 78], [336, 128], [100, 138]], beam);
  }
  poly(ctx, [[82, 238], [92, 140], [108, 140], [118, 238]], "#e8e0cc");
  poly(ctx, [[88, 196], [112, 196], [115, 220], [85, 220]], "#c63d4e");
  poly(ctx, [[90, 162], [110, 162], [111, 180], [89, 180]], "#c63d4e");
  box(ctx, 88, 124, 24, 18, "#2b1d3d", 2);
  disc(ctx, 100, 133, 6.5, lampOn ? "#fff3c4" : "#5a6480");
  if (lampOn) glow(ctx, 100, 133, 30, "rgba(255,240,190,0.55)");
  poly(ctx, [[84, 124], [100, 108], [116, 124]], "#2b1d3d");
  windowPane(ctx, 94, 206, 12, 15, true, "#7a2d1d");
  // Gulls; one of the flock vanishes.
  const gulls = [[196, 84, 1], [248, 62, 0.8], [330, 92, 1.1], [404, 66, 0.85], [462, 104, 0.95]];
  gulls.forEach(([x, y, s], i) => {
    if (changed.has("gull-gone") && i === 2) return;
    bird(ctx, x, y, s, "#2b2440");
  });
  // Far headland right.
  poly(ctx, [[420, 286], [500, 246], [560, 262], [560, 300], [420, 300]], "#3d3468");
  for (const [x, y] of [[486, 262], [516, 272], [452, 278]]) windowPane(ctx, x, y, 11, 13, true, "#241739");

  // Sea.
  const sea = ctx.createLinearGradient(0, 292, 0, PANEL_H);
  sea.addColorStop(0, "#7a4a72");
  sea.addColorStop(0.35, "#3d4a7d");
  sea.addColorStop(1, "#232c52");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 292, PANEL_W, PANEL_H - 292);
  const rnd = seeded(555);
  for (let i = 0; i < 90; i++) {
    const y = 300 + rnd() * 128;
    const w = 14 + rnd() * 44;
    const x = rnd() * (PANEL_W - w);
    const nearSun = Math.abs(x + w / 2 - 280) < 70;
    line(ctx, x, y, x + w, y, nearSun ? "rgba(255,205,130,0.55)" : "rgba(190,215,255,0.28)", 2.4);
  }
  // Sun glitter column; a gap opens in the twin.
  for (let i = 0; i < 9; i++) {
    if (changed.has("glitter-gap") && i <= 2) continue;
    const y = 302 + i * 15;
    const w = 26 + i * 9;
    line(ctx, 280 - w / 2, y, 280 + w / 2, y, "rgba(255,220,150,0.75)", 3.4);
  }

  // Fishing boat, center stage.
  const bx = 300, by = 356;
  curve(ctx, bx - 96, by + 34, bx, by + 56, bx + 96, by + 34, "rgba(255,255,255,0.35)", 3);
  poly(ctx, [[bx - 92, by], [bx + 92, by], [bx + 62, by + 40], [bx - 58, by + 40]], "#8a3b2e");
  poly(ctx, [[bx - 92, by], [bx + 92, by], [bx + 84, by + 13], [bx - 84, by + 13]], "#e8e0cc");
  label(ctx, changed.has("boat-name") ? "MORNING" : "EVENING", bx, by + 27, 15, "#ffe9b8");
  line(ctx, bx - 8, by, bx - 8, by - 128, "#5d4030", 5);
  // Main sail; its stripe changes colour.
  poly(ctx, [[bx - 2, by - 126], [bx - 2, by - 8], [bx + 74, by - 8]], "#f4ead2");
  poly(ctx, [[bx - 2, by - 88], [bx - 2, by - 62], [bx + 40, by - 62]], changed.has("sail-stripe") ? "#2ec4b6" : "#ff5d73");
  poly(ctx, [[bx - 14, by - 118], [bx - 14, by - 8], [bx - 72, by - 8]], "#e3d3ae");
  // Mast flag changes colour.
  poly(ctx, [[bx - 8, by - 128], [bx + 26, by - 120], [bx - 8, by - 111]], changed.has("flag-color") ? "#54c8e8" : "#ffb340");
  // Cabin with a lit porthole row; one porthole darkens.
  box(ctx, bx - 66, by - 34, 46, 34, "#6b4a2f", 3);
  poly(ctx, [[bx - 70, by - 34], [bx - 43, by - 48], [bx - 16, by - 34]], "#4c3423");
  for (let i = 0; i < 3; i++) {
    const lit = !(changed.has("porthole-dark") && i === 1);
    disc(ctx, bx - 56 + i * 14, by - 18, 4.6, lit ? "#ffd98a" : "#33415e");
    ring(ctx, bx - 56 + i * 14, by - 18, 4.6, "#2b1d3d", 1.6);
  }
  // Crates and a coil of rope on the quay.
  box(ctx, 0, 404, 190, 36, "#2e2a4a");
  box(ctx, 0, 404, 190, 6, "#453f6b");
  const crateCount = changed.has("crate-count") ? 2 : 3;
  for (let i = 0; i < crateCount; i++) {
    const cx = 26 + i * 44, cy = 404 - 34 - (i === 1 ? 30 : 0);
    box(ctx, cx, cy, 40, 34, "#8a5a33", 2);
    line(ctx, cx, cy, cx + 40, cy + 34, "rgba(0,0,0,0.3)", 2.5);
    line(ctx, cx + 40, cy, cx, cy + 34, "rgba(0,0,0,0.3)", 2.5);
    box(ctx, cx, cy, 40, 5, "#a06a3c");
  }
  for (let i = 0; i < 3; i++) ring(ctx, 162, 398 - i * 5, 15 - i * 3.4, "#c9a86a", 3.4);
  // Buoy bobbing right; its colour flips.
  const buoy = changed.has("buoy-color") ? "#54c8e8" : "#ff5d73";
  poly(ctx, [[486, 392], [502, 360], [518, 392]], buoy);
  box(ctx, 492, 374, 20, 8, "#f4ead2");
  disc(ctx, 502, 356, 5, buoy);
  curve(ctx, 466, 398, 502, 388, 538, 398, "rgba(255,255,255,0.4)", 2.6);
  // Small rowboat silhouette far left.
  poly(ctx, [[150, 330], [206, 330], [194, 344], [160, 344]], "#2b2440");
  line(ctx, 178, 330, 178, 306, "#2b2440", 3);
  poly(ctx, [[180, 308], [180, 328], [198, 328]], "#463d6e");
}

/* ---------------- Scene 3: Rooftop Garden (10 differences) ---------------- */

function paintRooftopGarden(ctx, changed) {
  skyGradient(ctx, [[0, "#7ec8e8"], [0.6, "#bfe6f2"], [1, "#fdf0d0"]]);
  glow(ctx, 66, 62, 92, "rgba(255,230,160,0.65)");
  disc(ctx, 66, 62, 30, "#ffdf8a");
  disc(ctx, 66, 62, 24, "#ffeec2");
  // Clouds; an extra puff joins one in the twin.
  const cloud = (x, y, s) => {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    for (const [dx, dy, r] of [[0, 0, 24], [26, 4, 18], [-26, 5, 17], [8, -10, 18]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    box(ctx, x - 40 * s, y, 80 * s, 14 * s, "rgba(255,255,255,0.95)", 7 * s);
  };
  cloud(196, 66, 1);
  cloud(430, 50, 0.85);
  if (changed.has("cloud-puff")) cloud(430, 22, 0.6);
  bird(ctx, 300, 96, 0.9, "#3d5a73");
  bird(ctx, 348, 78, 0.7, "#3d5a73");
  // City skyline behind the parapet.
  const rnd = seeded(2024);
  let x = -6;
  while (x < PANEL_W + 6) {
    const w = 44 + rnd() * 52;
    const h = 90 + rnd() * 120;
    box(ctx, x, 316 - h, w, h, rnd() > 0.5 ? "#9db8cc" : "#87a6bf");
    for (let wy = 316 - h + 12; wy < 304; wy += 19) {
      for (let wx = x + 7; wx < x + w - 10; wx += 16) {
        if (rnd() > 0.42) box(ctx, wx, wy, 9, 12, rnd() > 0.75 ? "#ffe9b8" : "#cfe3ef");
      }
    }
    x += w + 5;
  }
  // Satellite dish on the far roof; it tilts the other way.
  line(ctx, 500, 196, 500, 226, "#5a6b7d", 4);
  ctx.save();
  ctx.translate(500, 192);
  ctx.rotate(changed.has("dish-tilt") ? 0.85 : -0.55);
  ctx.fillStyle = "#e8eef2";
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8aa0b4"; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, 0, 0, 0, -20, "#5a6b7d", 3);
  disc(ctx, 0, -21, 4, "#c63d4e");
  ctx.restore();
  // Water tower silhouette left.
  poly(ctx, [[26, 236], [44, 168], [92, 168], [110, 236]], "#7d94a8");
  poly(ctx, [[40, 168], [68, 140], [96, 168]], "#5f7a90");
  line(ctx, 40, 236, 32, 300, "#5f7a90", 5);
  line(ctx, 96, 236, 104, 300, "#5f7a90", 5);
  line(ctx, 36, 268, 100, 268, "#5f7a90", 4);

  // Parapet and deck.
  box(ctx, 0, 312, PANEL_W, 16, "#b5542f");
  box(ctx, 0, 312, PANEL_W, 5, "#cf6f45");
  box(ctx, 0, 328, PANEL_W, PANEL_H - 328, "#8a5a3b");
  for (let i = 0; i < 9; i++) line(ctx, 0, 340 + i * 13, PANEL_W, 340 + i * 13, "rgba(0,0,0,0.18)", 2);
  const deckRnd = seeded(77);
  for (let i = 0; i < 40; i++) {
    line(ctx, deckRnd() * PANEL_W, 334 + deckRnd() * 98, deckRnd() * PANEL_W, 334 + deckRnd() * 98, "rgba(255,220,180,0.10)", 2);
  }

  // String lights; one bulb is out in the twin.
  curve(ctx, 8, 120, 280, 168, 552, 112, "rgba(70,50,30,0.65)", 2);
  for (let i = 0; i <= 11; i++) {
    const t = i / 11;
    const px = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 280 + t * t * 552;
    const py = (1 - t) * (1 - t) * 120 + 2 * (1 - t) * t * 168 + t * t * 112;
    const out = changed.has("bulb-out") && i === 7;
    line(ctx, px, py, px, py + 7, "#4a3826", 2);
    disc(ctx, px, py + 13, 6, out ? "#9aa5ad" : ["#ffd98a", "#ffb3c1", "#a8e6c9"][i % 3]);
    if (!out) glow(ctx, px, py + 13, 17, "rgba(255,215,140,0.30)");
  }

  // Laundry line; the middle shirt changes colour.
  line(ctx, 330, 196, 548, 184, "rgba(70,50,30,0.8)", 2.2);
  const shirt = (x, y, color) => {
    poly(ctx, [[x - 17, y], [x - 6, y - 6], [x + 6, y - 6], [x + 17, y], [x + 12, y + 10], [x + 9, y + 6], [x + 9, y + 30], [x - 9, y + 30], [x - 9, y + 6], [x - 12, y + 10]], color);
    box(ctx, x - 3, y - 11, 6, 7, "#8a5a33", 1);
  };
  shirt(368, 200, "#54c8e8");
  shirt(428, 196, changed.has("shirt-color") ? "#c792ff" : "#ff8a5c");
  shirt(488, 192, "#f4ead2");
  // Pigeon on the parapet; gone in the twin.
  if (!changed.has("pigeon-gone")) {
    const px = 168, py = 300;
    ctx.fillStyle = "#7d8aa0";
    ctx.beginPath(); ctx.ellipse(px, py, 15, 10, -0.25, 0, Math.PI * 2); ctx.fill();
    disc(ctx, px + 14, py - 9, 6.5, "#5f7a90");
    poly(ctx, [[px + 19, py - 10], [px + 27, py - 7], [px + 19, py - 5]], "#f2a65a");
    disc(ctx, px + 15, py - 10, 1.6, "#16202e");
    poly(ctx, [[px - 13, py - 3], [px - 27, py - 9], [px - 24, py + 3]], "#5f7a90");
    ctx.beginPath(); ctx.ellipse(px - 1, py - 2, 9, 5.5, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = "#93a5ba"; ctx.fill();
    line(ctx, px - 2, py + 9, px - 2, py + 13, "#e86a4e", 2);
    line(ctx, px + 5, py + 9, px + 5, py + 13, "#e86a4e", 2);
  }

  // Tomato trellis left; one tomato is missing in the twin.
  for (const tx of [52, 96, 140]) line(ctx, tx, 392, tx, 238, "#6b4a2f", 4);
  for (const ty of [262, 306, 350]) line(ctx, 44, ty, 148, ty, "#6b4a2f", 3);
  const leafRnd = seeded(31);
  for (let i = 0; i < 46; i++) {
    const lx = 48 + leafRnd() * 98;
    const ly = 244 + leafRnd() * 140;
    disc(ctx, lx, ly, 6 + leafRnd() * 7, leafRnd() > 0.5 ? "#4a8c3e" : "#5da34c");
  }
  const tomatoes = [[66, 282], [112, 268], [132, 318], [78, 336], [118, 362], [60, 372]];
  tomatoes.forEach(([x, y], i) => {
    if (changed.has("tomato-gone") && i === 3) return;
    disc(ctx, x, y, 9.5, "#e8452e");
    disc(ctx, x - 3, y - 3, 3, "rgba(255,255,255,0.55)");
    poly(ctx, [[x - 5, y - 9], [x, y - 14], [x + 5, y - 9], [x, y - 6]], "#3f7a34");
  });
  box(ctx, 40, 388, 116, 30, "#a0522d", 3);
  box(ctx, 40, 388, 116, 7, "#b86a42", 3);

  // Sunflowers; the tall one shrinks in the twin.
  const sunflower = (x, h) => {
    curve(ctx, x, 418, x + 6, 418 - h * 0.55, x, 418 - h, "#4a7a34", 5);
    disc(ctx, x - 12, 418 - h * 0.45, 9, "#5da34c");
    disc(ctx, x + 13, 418 - h * 0.62, 8, "#4a8c3e");
    const cy = 418 - h;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = "#ffb340";
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 17, cy + Math.sin(a) * 17, 10, 5.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    disc(ctx, x, cy, 13.5, "#6b4423");
    const sr = seeded(Math.round(x));
    for (let i = 0; i < 16; i++) disc(ctx, x + (sr() - 0.5) * 20, cy + (sr() - 0.5) * 20, 1.7, "#8a5a33");
  };
  sunflower(196, changed.has("sunflower-short") ? 96 : 138);
  sunflower(238, 104);

  // Flower pots row; one pot's flowers change colour, one bee extra.
  plantPot(ctx, 300, 392, 1.15, "#4a8c3e");
  plantPot(ctx, 356, 396, 1.0, "#5da34c");
  plantPot(ctx, 512, 394, 1.1, "#4a8c3e");
  const bloom = (x, y, color) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      disc(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, color);
    }
    disc(ctx, x, y, 3.6, "#ffd98a");
  };
  bloom(286, 352, "#ff5d73"); bloom(312, 342, "#ff8fab"); bloom(300, 364, "#ff5d73");
  const potColor = changed.has("bloom-color") ? "#54c8e8" : "#c792ff";
  bloom(344, 358, potColor); bloom(368, 350, potColor); bloom(356, 370, potColor);
  bloom(500, 354, "#ffb340"); bloom(524, 346, "#ff8a5c");
  const bee = (x, y) => {
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath(); ctx.ellipse(x, y, 8, 6, 0.3, 0, Math.PI * 2); ctx.fill();
    line(ctx, x - 2, y - 5, x - 1, y + 5, "#2b2440", 3);
    line(ctx, x + 3, y - 5, x + 4, y + 5, "#2b2440", 3);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.ellipse(x - 1, y - 8, 6, 3.4, -0.5, 0, Math.PI * 2); ctx.fill();
    curve(ctx, x - 22, y + 14, x - 12, y + 4, x - 8, y + 2, "rgba(70,90,110,0.55)", 1.8);
  };
  bee(322, 322);
  if (changed.has("bee-extra")) bee(468, 318);

  // Watering can; absent in the twin.
  if (!changed.has("can-gone")) {
    const cx = 430, cy = 396;
    box(ctx, cx - 22, cy - 26, 44, 30, "#2a9d8f", 7);
    poly(ctx, [[cx - 20, cy - 20], [cx - 46, cy - 34], [cx - 42, cy - 26], [cx - 20, cy - 10]], "#21867a");
    disc(ctx, cx - 46, cy - 36, 7, "#21867a");
    ctx.strokeStyle = "#21867a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + 24, cy - 14, 13, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 28, 15, Math.PI, 0); ctx.stroke();
    disc(ctx, cx, cy - 12, 6, "rgba(255,255,255,0.35)");
  }
  // Cat asleep on a cushion, both panels (a decoy with a striped tail).
  box(ctx, 158, 402, 74, 18, "#c65d8f", 9);
  ctx.fillStyle = "#e8a05c";
  ctx.beginPath(); ctx.ellipse(196, 398, 27, 13, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, 222, 392, 11, "#e8a05c");
  poly(ctx, [[214, 384], [216, 374], [221, 382]], "#e8a05c");
  poly(ctx, [[224, 382], [229, 374], [231, 384]], "#e8a05c");
  curve(ctx, 216, 392, 220, 395, 224, 392, "#8a4a1d", 2);
  curve(ctx, 172, 402, 156, 396, 160, 384, "#e8a05c", 6);
  line(ctx, 163, 390, 168, 394, "#b56a2e", 3);
}

export const SCENES = [
  {
    id: "night-market",
    name: "Night Market",
    tagline: "Two markets. Eight lies.",
    seconds: 180,
    paint: paintNightMarket,
    differences: [
      { id: "lantern-teal", x: 150, y: 104, r: 30, label: "the big lantern turned teal" },
      { id: "cat-gone", x: 458, y: 150, r: 34, label: "the rooftop cat slipped away" },
      { id: "sign-price", x: 136, y: 344, r: 40, label: "ramen quietly got pricier" },
      { id: "moon-flip", x: 492, y: 58, r: 34, label: "the crescent moon flipped" },
      { id: "jar-count", x: 494, y: 286, r: 34, label: "a pickle jar vanished" },
      { id: "flag-missing", x: 88, y: 92, r: 28, label: "a bunting flag is missing" },
      { id: "window-dark", x: 364, y: 203, r: 30, label: "a rooftop window went dark" },
      { id: "steam-extra", x: 136, y: 272, r: 32, label: "extra steam over the middle bowl" },
    ],
  },
  {
    id: "harbor-dawn",
    name: "Harbor Dawn",
    tagline: "Nine tricks before sunrise.",
    seconds: 210,
    paint: paintHarborDawn,
    differences: [
      { id: "lamp-off", x: 100, y: 133, r: 40, label: "the lighthouse lamp went out" },
      { id: "gull-gone", x: 330, y: 92, r: 34, label: "a gull left the flock" },
      { id: "boat-name", x: 300, y: 383, r: 42, label: "the boat renamed itself" },
      { id: "sail-stripe", x: 312, y: 281, r: 36, label: "the sail stripe changed colour" },
      { id: "flag-color", x: 300, y: 236, r: 32, label: "the mast flag changed colour" },
      { id: "porthole-dark", x: 258, y: 338, r: 28, label: "a porthole went dark" },
      { id: "crate-count", x: 136, y: 386, r: 36, label: "a crate is missing from the quay" },
      { id: "buoy-color", x: 502, y: 376, r: 34, label: "the buoy changed colour" },
      { id: "glitter-gap", x: 256, y: 317, r: 36, label: "a gap opened in the sun glitter" },
    ],
  },
  {
    id: "rooftop-garden",
    name: "Rooftop Garden",
    tagline: "Ten small betrayals among the tomatoes.",
    seconds: 240,
    paint: paintRooftopGarden,
    differences: [
      { id: "cloud-puff", x: 430, y: 30, r: 38, label: "a cloud grew an extra puff" },
      { id: "dish-tilt", x: 500, y: 192, r: 38, label: "the satellite dish tilted away" },
      { id: "bulb-out", x: 354, y: 152, r: 30, label: "a string-light bulb is out" },
      { id: "shirt-color", x: 428, y: 212, r: 34, label: "a shirt changed colour on the line" },
      { id: "pigeon-gone", x: 168, y: 298, r: 32, label: "the pigeon flew off" },
      { id: "tomato-gone", x: 78, y: 336, r: 32, label: "a tomato was picked" },
      { id: "sunflower-short", x: 196, y: 292, r: 40, label: "the tall sunflower shrank" },
      { id: "bloom-color", x: 356, y: 358, r: 36, label: "the middle pot bloomed blue" },
      { id: "bee-extra", x: 468, y: 318, r: 32, label: "a second bee arrived" },
      { id: "can-gone", x: 430, y: 382, r: 38, label: "the watering can is gone" },
    ],
  },
];
