// audio.js — soft WebAudio chimes, synthesized live; no audio files.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function soundFound(streak) {
  const base = 660 + Math.min(streak, 8) * 55;
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.14);
}

export function soundWrong() {
  tone(196, 0, 0.2, "triangle", 0.14);
  tone(147, 0.09, 0.28, "triangle", 0.12);
}

export function soundHint() {
  tone(880, 0, 0.16, "sine", 0.1);
  tone(1175, 0.1, 0.22, "sine", 0.1);
}

export function soundWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.42, "sine", 0.16));
}

export function soundLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.13));
}

export function soundTick() {
  tone(1200, 0, 0.06, "square", 0.045);
}

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}
