// game.js — Lantern Row: hunt the differences between two twin panels.
// Mouse or keyboard crosshair; three scenes, timer, hints, streaks, score.

import { SCENES } from "./scenes.js";
import { PANEL_W, PANEL_H } from "./paint.js";
import {
  soundFound, soundWrong, soundHint, soundWin, soundLose, soundTick, toggleSound,
} from "./audio.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const LEFT_X = 14, RIGHT_X = 606, PANEL_Y = 34;
const VIEW_W = canvas.width, VIEW_H = canvas.height;

const el = (id) => document.getElementById(id);
const ui = {
  sceneName: el("scene-name"), remaining: el("remaining"), found: el("found"),
  clock: el("clock"), score: el("score"), streak: el("streak"), hints: el("hints"),
  overlay: el("overlay"), overlayTitle: el("overlay-title"), overlayText: el("overlay-text"),
  startBtn: el("start-btn"), scenePick: el("scene-pick"), dots: el("dots"),
  status: el("status-line"), toast: el("toast"), hintBtn: el("hint-btn"),
  pauseBtn: el("pause-btn"), clockMeter: el("clock").parentElement,
};

const state = {
  sceneIndex: 0,
  phase: "menu", // menu | playing | paused | won | lost
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: 3,
  secondsLeft: SCENES[0].seconds,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  hintPulse: null, // {id, until}
  wrongMarks: [], // {x, y, panel, until}
  bursts: [], // {x, y, panel, born}
  shakeUntil: 0,
  lastTickSecond: -1,
  startedAt: 0,
};

const scene = () => SCENES[state.sceneIndex];
const remaining = () => scene().differences.length - state.found.size;

function formatClock(total) {
  const s = Math.max(0, Math.ceil(total));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function toast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ui.toast.classList.remove("show"), 1900);
}

function refreshHud() {
  ui.sceneName.textContent = `${scene().name} · scene ${state.sceneIndex + 1} of ${SCENES.length}`;
  ui.remaining.textContent = String(remaining());
  ui.found.textContent = `${state.found.size} / ${scene().differences.length}`;
  ui.clock.textContent = formatClock(state.secondsLeft);
  ui.clockMeter.classList.toggle("urgent", state.phase === "playing" && state.secondsLeft <= 20);
  ui.score.textContent = String(state.score);
  ui.streak.textContent = `×${state.streak}`;
  ui.hints.textContent = String(state.hintsLeft);
  ui.hintBtn.disabled = state.phase !== "playing" || state.hintsLeft <= 0 || remaining() === 0;
  ui.dots.innerHTML = "";
  scene().differences.forEach((d) => {
    const dot = document.createElement("span");
    dot.className = "dot" + (state.found.has(d.id) ? " found" : "");
    dot.textContent = "✓";
    dot.title = state.found.has(d.id) ? d.label : "still hiding";
    ui.dots.appendChild(dot);
  });
}

function setStatus(html) { ui.status.innerHTML = html; }

function startScene(index, keepScore = false) {
  state.sceneIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.hintsLeft = 3;
  state.secondsLeft = scene().seconds;
  state.wrongMarks = [];
  state.bursts = [];
  state.hintPulse = null;
  if (!keepScore) { state.score = 0; state.bestStreak = 0; }
  state.phase = "playing";
  state.startedAt = performance.now();
  ui.overlay.classList.add("hidden");
  ui.pauseBtn.textContent = "Pause (P)";
  setStatus(`<b>${scene().name}</b> — ${scene().differences.length} differences hide between the twins. Click either panel where they disagree.`);
  refreshHud();
  canvas.focus();
}

function showMenu(title, text, buttonText) {
  state.phase = "menu";
  ui.overlayTitle.textContent = title;
  ui.overlayText.textContent = text;
  ui.startBtn.textContent = buttonText;
  ui.overlay.classList.remove("hidden");
  buildScenePick();
  refreshHud();
}

/* ---------------- rendering ---------------- */

function roundedClip(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
}

function drawMarker(x, y, r, now, found) {
  const pulse = 1 + Math.sin(now / 260) * 0.05;
  ctx.save();
  ctx.strokeStyle = found ? "#5ee08a" : "#ffb340";
  ctx.lineWidth = 4;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse - 4, 0, Math.PI * 2);
  ctx.stroke();
  if (found) {
    ctx.fillStyle = "#5ee08a";
    ctx.beginPath();
    ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#12351f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
    ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
    ctx.lineTo(x + r * 0.72 + 5.5, y - r * 0.72 - 4.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(originX, changed, panelIndex, now) {
  ctx.save();
  roundedClip(originX, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.translate(originX, PANEL_Y);
  scene().paint(ctx, changed);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255,214,150,0.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(originX, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.stroke();
  // Panel caption chip.
  const caption = panelIndex === 0 ? "ORIGINAL" : "THE TWIN";
  ctx.font = "800 13px 'Avenir Next','Segoe UI',system-ui,sans-serif";
  const w = ctx.measureText(caption).width + 26;
  ctx.fillStyle = "rgba(16,10,32,0.82)";
  ctx.beginPath();
  ctx.roundRect(originX + 12, PANEL_Y + 12, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,214,150,0.5)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(caption, originX + 12 + w / 2, PANEL_Y + 26);
  ctx.restore();

  // Found markers ring the same spot in both panels.
  for (const d of scene().differences) {
    if (state.found.has(d.id)) drawMarker(originX + d.x, PANEL_Y + d.y, Math.min(d.r, 34), now, true);
  }
  // Hint pulse.
  if (state.hintPulse && now < state.hintPulse.until) {
    const d = scene().differences.find((x) => x.id === state.hintPulse.id);
    if (d) {
      const t = 1 - (state.hintPulse.until - now) / 2600;
      drawMarker(originX + d.x, PANEL_Y + d.y, 26 + Math.sin(t * Math.PI * 6) * 9, now, false);
    }
  }
  // Wrong-guess crosses.
  for (const m of state.wrongMarks) {
    if (m.panel !== panelIndex || now > m.until) continue;
    const x = originX + m.x, y = PANEL_Y + m.y;
    ctx.strokeStyle = "#ff5d73";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }
  // Sparkle burst on a fresh find.
  for (const b of state.bursts) {
    if (b.panel !== panelIndex) continue;
    const age = (now - b.born) / 650;
    if (age > 1) continue;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + age;
      const dist = 14 + age * 46;
      ctx.fillStyle = `rgba(255,217,138,${1 - age})`;
      ctx.beginPath();
      ctx.arc(originX + b.x + Math.cos(a) * dist, PANEL_Y + b.y + Math.sin(a) * dist, 3.4 * (1 - age) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Keyboard crosshair, mirrored in both panels.
  if (state.cursor.visible && state.phase === "playing") {
    const x = originX + state.cursor.x, y = PANEL_Y + state.cursor.y;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

function draw(now) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, "#241740");
  grad.addColorStop(1, "#170f2c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 260;
    ctx.translate(Math.sin(now / 18) * 5 * k, 0);
  }
  const allChanged = new Set(scene().differences.map((d) => d.id));
  drawPanel(LEFT_X, new Set(), 0, now);
  drawPanel(RIGHT_X, allChanged, 1, now);
  ctx.restore();

  // Versus badge between the twins.
  const cx = VIEW_W / 2, cy = PANEL_Y + PANEL_H / 2;
  ctx.fillStyle = "#ffb340";
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#2a1602";
  ctx.font = "900 15px 'Avenir Next','Segoe UI',system-ui,sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("VS", cx, cy + 1);

  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(13,8,26,0.62)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#fff7e8";
    ctx.font = "900 44px 'Avenir Next','Segoe UI',system-ui,sans-serif";
    ctx.fillText("Paused", cx, cy - 8);
    ctx.font = "600 18px 'Avenir Next','Segoe UI',system-ui,sans-serif";
    ctx.fillStyle = "#cdbfa9";
    ctx.fillText("Press P to keep hunting", cx, cy + 30);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === "playing") {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      soundTick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      endScene(false);
    } else if (Math.abs(state.secondsLeft * 10 - Math.round(state.secondsLeft * 10)) < dt * 10) {
      refreshHud();
    }
  }
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  state.bursts = state.bursts.filter((b) => now - b.born < 700);
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  const inY = p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H;
  if (!inY) return;
  if (p.x >= LEFT_X && p.x <= LEFT_X + PANEL_W) markAt(p.x - LEFT_X, p.y - PANEL_Y, 0);
  else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PANEL_W) markAt(p.x - RIGHT_X, p.y - PANEL_Y, 1);
});

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  if (p.x >= LEFT_X && p.x <= LEFT_X + PANEL_W) {
    state.cursor = { x: p.x - LEFT_X, y: p.y - PANEL_Y, visible: false };
  } else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PANEL_W) {
    state.cursor = { x: p.x - RIGHT_X, y: p.y - PANEL_Y, visible: false };
  }
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (MOVE_KEYS[key]) {
    event.preventDefault();
    const step = event.shiftKey ? 4 : 14;
    state.cursor.visible = true;
    state.cursor.x = Math.max(6, Math.min(PANEL_W - 6, state.cursor.x + MOVE_KEYS[key][0] * step));
    state.cursor.y = Math.max(6, Math.min(PANEL_H - 6, state.cursor.y + MOVE_KEYS[key][1] * step));
  } else if (key === "Enter" || key === " ") {
    if (state.phase === "playing" && state.cursor.visible) {
      event.preventDefault();
      markAt(state.cursor.x, state.cursor.y, 0);
    } else if (state.phase === "menu") {
      event.preventDefault();
      ui.startBtn.click();
    }
  } else if (key === "h" || key === "H") useHint();
  else if (key === "p" || key === "P") togglePause();
  else if (key === "r" || key === "R") { if (state.phase !== "menu") startScene(state.sceneIndex, true); }
});

ui.startBtn.addEventListener("click", () => {
  const keep = state.phase === "menu" && state.score > 0 && state.sceneIndex > 0;
  startScene(state.sceneIndex, keep);
});
el("hint-btn").addEventListener("click", useHint);
el("pause-btn").addEventListener("click", togglePause);
el("restart-btn").addEventListener("click", () => startScene(state.sceneIndex, true));
el("sound-btn").addEventListener("click", (event) => {
  event.target.textContent = toggleSound() ? "Sound on" : "Sound off";
});

/* Screenshot staging: ?shot=sceneIndex,foundCount,hintFlag freezes a
   mid-hunt frame (real game state, real render) for the maker's captures. */
function stageShot() {
  const params = new URLSearchParams(location.search);
  if (!params.has("shot")) return false;
  const [sceneIdx, foundCount, hintFlag] = params.get("shot").split(",").map(Number);
  startScene(Math.min(SCENES.length - 1, Math.max(0, sceneIdx || 0)), false);
  const diffs = scene().differences;
  for (let i = 0; i < Math.min(foundCount || 0, diffs.length - 1); i++) state.found.add(diffs[i].id);
  state.streak = state.found.size;
  state.bestStreak = state.streak;
  state.score = state.found.size * 125;
  state.secondsLeft = scene().seconds - 47;
  state.cursor = { x: diffs[Math.min(foundCount || 0, diffs.length - 1)].x, y: diffs[Math.min(foundCount || 0, diffs.length - 1)].y, visible: true };
  if (hintFlag) {
    const hiding = diffs.filter((d) => !state.found.has(d.id));
    state.hintsLeft = 2;
    state.hintPulse = { id: hiding[hiding.length - 1].id, until: performance.now() + 60000 };
  }
  setStatus(`<b>${remaining()} remaining.</b> Green rings mark the differences already found in both panels.`);
  refreshHud();
  return true;
}

if (!stageShot()) {
  buildScenePick();
  previewScene();
  setStatus("Pick a scene to begin. The counter above always shows how many differences remain.");
}
requestAnimationFrame(frame);

function buildScenePick() {
  ui.scenePick.innerHTML = "";
  SCENES.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = `${i + 1}. ${s.name} · ${s.differences.length}`;
    b.className = i === state.sceneIndex ? "chosen" : "";
    b.addEventListener("click", () => { state.sceneIndex = i; buildScenePick(); previewScene(); });
    ui.scenePick.appendChild(b);
  });
}

function previewScene() {
  state.found = new Set();
  state.secondsLeft = scene().seconds;
  refreshHud();
}

function endScene(won) {
  state.phase = won ? "won" : "lost";
  if (won) {
    const bonus = Math.ceil(state.secondsLeft) * 5;
    state.score += bonus;
    soundWin();
    const last = state.sceneIndex === SCENES.length - 1;
    showMenu(
      last ? "All three scenes cleared!" : `${scene().name} cleared!`,
      `Every difference found with ${formatClock(state.secondsLeft)} to spare (+${bonus} time bonus). ` +
      `Score ${state.score}, best streak ×${state.bestStreak}.` +
      (last ? " The twins have no secrets left — play again for a faster run." : ` Next: ${SCENES[state.sceneIndex + 1].name}.`),
      last ? "Play again from scene 1" : `Start ${SCENES[state.sceneIndex + 1].name}`,
    );
    if (!last) state.sceneIndex += 1, buildScenePick(), previewScene();
    else state.sceneIndex = 0, buildScenePick(), previewScene();
  } else {
    soundLose();
    const missed = scene().differences.filter((d) => !state.found.has(d.id)).map((d) => d.label);
    showMenu(
      "Time's up — the twins keep their secrets",
      `${remaining()} still hiding: ${missed.join("; ")}. Score ${state.score}. Try the scene again — hints ring one hiding place each.`,
      `Retry ${scene().name}`,
    );
  }
  refreshHud();
}

function markAt(px, py, panel) {
  if (state.phase !== "playing") return;
  const diffs = scene().differences;
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  const now = performance.now();
  if (best) {
    state.found.add(best.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.bursts.push({ x: best.x, y: best.y, panel, born: now });
    if (state.hintPulse && state.hintPulse.id === best.id) state.hintPulse = null;
    soundFound(state.streak);
    toast(`Found it — ${best.label} (+${gained})`);
    setStatus(remaining() > 0
      ? `<b>${remaining()} remaining.</b> Last find: ${best.label}.`
      : `<b>That was the last one!</b>`);
    if (remaining() === 0) { refreshHud(); setTimeout(() => endScene(true), 650); }
  } else {
    const already = diffs.some((d) => state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r);
    if (already) { toast("Already ringed — keep hunting"); return; }
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.secondsLeft = Math.max(0, state.secondsLeft - 3);
    state.wrongMarks.push({ x: px, y: py, panel, until: now + 750 });
    state.shakeUntil = now + 260;
    soundWrong();
    toast("No difference there · −3s");
    setStatus(`<b>${remaining()} remaining.</b> A wrong guess costs 3 seconds and breaks the streak.`);
    if (state.secondsLeft <= 0) { refreshHud(); endScene(false); return; }
  }
  refreshHud();
}

function useHint() {
  if (state.phase !== "playing" || state.hintsLeft <= 0) return;
  const hiding = scene().differences.filter((d) => !state.found.has(d.id));
  if (!hiding.length) return;
  const pick = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintPulse = { id: pick.id, until: performance.now() + 2600 };
  soundHint();
  toast("A hint rings one hiding place (−40)");
  refreshHud();
}

function togglePause() {
  if (state.phase === "playing") {
    state.phase = "paused";
    ui.pauseBtn.textContent = "Resume (P)";
    setStatus("<b>Paused.</b> The twins wait. Press P to keep hunting.");
  } else if (state.phase === "paused") {
    state.phase = "playing";
    ui.pauseBtn.textContent = "Pause (P)";
    setStatus(`<b>${remaining()} remaining.</b> Back to the hunt.`);
  }
  refreshHud();
}
