// audio.js — tiny WebAudio chimes, synthesized live; no sound files.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ac.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}
export function playFind(combo) {
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.13);
}
export function playMiss() {
  tone(150, 0, 0.25, 'triangle', 0.14);
  tone(118, 0.08, 0.3, 'triangle', 0.11);
}
export function playHint() {
  tone(990, 0, 0.18, 'sine', 0.1);
  tone(1320, 0.1, 0.24, 'sine', 0.09);
}
export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.45, 'sine', 0.14));
}
export function playTick() {
  tone(880, 0, 0.07, 'square', 0.045);
}
