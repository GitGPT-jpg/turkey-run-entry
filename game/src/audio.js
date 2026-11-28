// Synthesized sound, no audio files: a gobble, a jump boop, collect chimes,
// a stumble thud, the farmer's panting, and the win and caught stings.
// Everything is built from oscillators and noise through WebAudio.
export function createAudio() {
  return {
    ctx: null,
    muted: false,
    master: null,
    pantTimer: 0,
  };
}

function ensure(audio) {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.5;
  audio.master.connect(audio.ctx.destination);
  return audio.ctx;
}

function tone(audio, freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(audio, dur, vol = 0.25, lowpass = 1200, delay = 0) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start(t0);
}

// A turkey gobble: three quick descending clucks.
export function playGobble(audio) {
  tone(audio, 420, 0.09, 'square', 0.12, 300);
  tone(audio, 360, 0.09, 'square', 0.12, 260, 0.1);
  tone(audio, 300, 0.14, 'square', 0.12, 200, 0.2);
}

export function playJump(audio) {
  tone(audio, 320, 0.16, 'sine', 0.16, 620);
}

export function playLand(audio) {
  noiseBurst(audio, 0.08, 0.12, 700);
}

export function playCorn(audio) {
  tone(audio, 880, 0.1, 'sine', 0.16);
  tone(audio, 1320, 0.14, 'sine', 0.14, null, 0.07);
}

export function playFeather(audio) {
  tone(audio, 660, 0.1, 'triangle', 0.16);
  tone(audio, 990, 0.1, 'triangle', 0.16, null, 0.08);
  tone(audio, 1320, 0.18, 'triangle', 0.16, null, 0.16);
}

export function playStumble(audio) {
  noiseBurst(audio, 0.22, 0.3, 500);
  tone(audio, 160, 0.25, 'sawtooth', 0.18, 70);
}

export function playSplash(audio) {
  noiseBurst(audio, 0.18, 0.18, 900);
}

export function playStage(audio) {
  tone(audio, 523, 0.12, 'triangle', 0.16);
  tone(audio, 659, 0.12, 'triangle', 0.16, null, 0.1);
  tone(audio, 784, 0.2, 'triangle', 0.16, null, 0.2);
}

export function playCaught(audio) {
  tone(audio, 220, 0.3, 'sawtooth', 0.2, 110);
  tone(audio, 165, 0.5, 'sawtooth', 0.2, 82, 0.25);
  noiseBurst(audio, 0.4, 0.2, 400, 0.1);
}

export function playEscaped(audio) {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((f, i) => tone(audio, f, 0.18, 'triangle', 0.18, null, i * 0.13));
}

// The farmer's panting, called every frame while playing: a soft breath that
// quickens as he closes in. It is the chase you hear, not just see.
export function playPant(audio, closeness, dt) {
  if (audio.muted) return;
  audio.pantTimer -= dt;
  if (audio.pantTimer > 0) return;
  audio.pantTimer = 0.9 - closeness * 0.45;
  noiseBurst(audio, 0.12, 0.05 + closeness * 0.1, 500);
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}
