// audio.js — every sound is synthesised: clicks with weight, a chime,
// a dial's ratchet, waves under everything. No audio files, no network.

let ctx = null, master = null, muted = false, waveTimer = null;

export function audioReady() { return !!ctx; }
export function isMuted() { return muted; }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.9; }

export function startAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startWaves();
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.1, freq = 900, q = 0.8, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}

// Waves: filtered noise swelling on a slow LFO, the room's heartbeat.
function startWaves() {
  if (!ctx || waveTimer) return;
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.035;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(); lfo.start();
  waveTimer = 1;
}

export const sfx = {
  click()    { noise(0.05, 0.12, 1800, 2); tone(660, 0.06, "triangle", 0.05); },
  pick()     { tone(520, 0.12, "triangle", 0.12, 780); noise(0.08, 0.05, 2400, 1); },
  thunk()    { tone(96, 0.22, "sine", 0.3, 54); noise(0.12, 0.1, 300, 0.7); },
  locked()   { tone(180, 0.1, "square", 0.05); tone(150, 0.14, "square", 0.05, null, 0.09); noise(0.06, 0.08, 900, 3); },
  unlock()   { noise(0.07, 0.14, 2600, 2); tone(392, 0.16, "triangle", 0.14, null, 0.05); tone(587, 0.24, "triangle", 0.14, null, 0.14); },
  keyBeep(n) { tone(880 + n * 40, 0.09, "square", 0.045); },
  keyBad()   { tone(196, 0.28, "square", 0.08, 147); },
  keyGood()  { [659, 880, 1318].forEach((f, i) => tone(f, 0.2, "triangle", 0.12, null, i * 0.09)); },
  dialTick() { noise(0.03, 0.09, 3200, 4); },
  dialStop() { noise(0.06, 0.16, 1400, 2); tone(220, 0.1, "triangle", 0.08); },
  book()     { noise(0.16, 0.07, 700, 0.6); },
  drawer()   { noise(0.4, 0.06, 380, 0.5); tone(140, 0.3, "sine", 0.05, 90); },
  spark()    { noise(0.18, 0.16, 5200, 0.7); tone(1560, 0.1, "sawtooth", 0.04, 700); },
  power()    { tone(110, 0.5, "sawtooth", 0.05, 220); tone(440, 0.4, "triangle", 0.08, null, 0.18); },
  chime()    { [1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.9, "sine", 0.14, null, i * 0.34)); },
  creak()    { tone(88, 1.1, "sawtooth", 0.05, 132); noise(0.9, 0.04, 500, 2); },
  wheel()    { noise(0.5, 0.08, 600, 1.2); tone(196, 0.5, "triangle", 0.07, 147); },
  splash()   { noise(0.7, 0.14, 800, 0.5); },
  match()    { noise(0.22, 0.12, 3600, 0.8); tone(320, 0.3, "sine", 0.03, 520, 0.1); },
  win()      { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 1.1, "triangle", 0.13, null, i * 0.22)); },
};
