'use client';

/**
 * Synthesized sound: material-specific effects and a generative ambient loop per room theme.
 * Everything is made with Web Audio, so there are no audio files to download.
 */

export type Sfx =
  | 'click' | 'metal' | 'wood' | 'paper' | 'leather' | 'plastic' | 'glass' | 'success' | 'fail' | 'pickup' | 'drop'
  | 'whoosh' | 'bounce' | 'pop' | 'tick' | 'buzz' | 'ding' | 'cheer' | 'whistle' | 'swish' | 'thud' | 'scratch' | 'switch' | 'door' | 'unlock';

export type AmbientTheme = 'locker' | 'arcade' | 'gym' | 'lounge' | 'stadium' | 'library' | 'casino' | 'arena';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let muted = false;
let musicTimer: number | null = null;

const STORAGE_KEY = 'doorscape-daniel-audio';
const VOLUME_KEY = 'doorscape-audio-volume';

function readMuted() {
  try { return window.localStorage.getItem(STORAGE_KEY) === 'muted'; } catch { return false; }
}

function readVolume() {
  try {
    const value = Number(window.localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;
  } catch { return 1; }
}

function audio() {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.18;
      musicGain.connect(master);
      muted = readMuted();
      master.gain.value = muted ? 0 : 0.9 * readVolume();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function isMuted() {
  if (typeof window === 'undefined') return false;
  return ctx ? muted : readMuted();
}

export function setMuted(value: boolean) {
  muted = value;
  try { window.localStorage.setItem(STORAGE_KEY, value ? 'muted' : 'on'); } catch { /* ignore */ }
  const a = audio();
  if (a && master) master.gain.setTargetAtTime(value ? 0 : 0.9 * readVolume(), a.currentTime, 0.05);
}

export function getVolume() {
  if (typeof window === 'undefined') return 1;
  return readVolume();
}

export function setVolume(value: number) {
  const next = Math.max(0, Math.min(1, value));
  try { window.localStorage.setItem(VOLUME_KEY, String(next)); } catch { /* ignore */ }
  const a = audio();
  if (a && master) master.gain.setTargetAtTime(muted ? 0 : 0.9 * next, a.currentTime, 0.05);
}

function tone(freq: number, dur: number, { type = 'sine', vol = 0.2, slide = 0, delay = 0, dest }: { type?: OscillatorType; vol?: number; slide?: number; delay?: number; dest?: AudioNode } = {}) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(dest ?? master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur: number, { vol = 0.2, filter = 2000, q = 1, type = 'bandpass', delay = 0 }: { vol?: number; filter?: number; q?: number; type?: BiquadFilterType; delay?: number } = {}) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = filter;
  f.Q.value = q;
  const gain = a.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(gain).connect(master);
  src.start(t);
}

export function sfx(kind: Sfx, pitch = 1) {
  switch (kind) {
    case 'click': tone(900 * pitch, 0.05, { type: 'square', vol: 0.06 }); break;
    case 'tick': tone(1800 * pitch, 0.03, { type: 'square', vol: 0.05 }); noise(0.02, { vol: 0.1, filter: 6000 }); break;
    case 'metal': tone(520 * pitch, 0.5, { type: 'triangle', vol: 0.12 }); tone(1310 * pitch, 0.4, { vol: 0.06 }); noise(0.05, { vol: 0.15, filter: 5000 }); break;
    case 'wood': tone(180 * pitch, 0.12, { type: 'triangle', vol: 0.25 }); noise(0.06, { vol: 0.2, filter: 900, q: 3 }); break;
    case 'paper': noise(0.18, { vol: 0.12, filter: 4500, q: 0.5, type: 'highpass' }); break;
    case 'leather': noise(0.12, { vol: 0.3, filter: 300, q: 1, type: 'lowpass' }); tone(80 * pitch, 0.15, { vol: 0.3 }); break;
    case 'plastic': tone(700 * pitch, 0.06, { type: 'square', vol: 0.06 }); noise(0.04, { vol: 0.1, filter: 3000 }); break;
    case 'glass': tone(2100 * pitch, 0.6, { vol: 0.08 }); tone(3150 * pitch, 0.5, { vol: 0.05 }); break;
    case 'pickup': tone(500 * pitch, 0.08, { vol: 0.12, slide: 400 }); tone(900 * pitch, 0.1, { vol: 0.1, delay: 0.06 }); break;
    case 'drop': tone(260 * pitch, 0.15, { type: 'triangle', vol: 0.2, slide: -120 }); noise(0.05, { vol: 0.15, filter: 800 }); break;
    case 'whoosh': noise(0.35, { vol: 0.25, filter: 1200, q: 0.7 }); break;
    case 'bounce': tone(140 * pitch, 0.18, { vol: 0.35, slide: -60 }); noise(0.04, { vol: 0.2, filter: 400 }); break;
    case 'thud': tone(70 * pitch, 0.25, { vol: 0.45, slide: -30 }); noise(0.08, { vol: 0.3, filter: 250, type: 'lowpass' }); break;
    case 'pop': tone(600 * pitch, 0.08, { vol: 0.15, slide: 600 }); break;
    case 'buzz': tone(110, 0.4, { type: 'sawtooth', vol: 0.12 }); tone(116, 0.4, { type: 'sawtooth', vol: 0.1 }); break;
    case 'fail': tone(220, 0.25, { type: 'sawtooth', vol: 0.1, slide: -80 }); tone(160, 0.35, { type: 'sawtooth', vol: 0.1, delay: 0.15, slide: -60 }); break;
    case 'ding': tone(1320 * pitch, 0.9, { vol: 0.12 }); tone(2640 * pitch, 0.5, { vol: 0.04 }); break;
    case 'success': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, { type: 'triangle', vol: 0.12, delay: i * 0.09 })); break;
    case 'cheer': noise(1.6, { vol: 0.18, filter: 1500, q: 0.4 }); [784, 988, 1175].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.08, delay: 0.2 + i * 0.12 })); break;
    case 'whistle': tone(2600, 0.5, { type: 'sine', vol: 0.12 }); tone(2680, 0.5, { type: 'sine', vol: 0.06 }); break;
    case 'swish': noise(0.3, { vol: 0.2, filter: 3000, q: 0.6, type: 'highpass' }); break;
    case 'scratch': noise(0.08, { vol: 0.1, filter: 7000, q: 1, type: 'highpass' }); break;
    case 'switch': tone(300, 0.04, { type: 'square', vol: 0.12 }); noise(0.03, { vol: 0.15, filter: 2000 }); break;
    case 'door': tone(90, 0.8, { type: 'sawtooth', vol: 0.06, slide: 40 }); noise(0.6, { vol: 0.08, filter: 400, type: 'lowpass' }); break;
    case 'unlock': tone(800, 0.05, { type: 'square', vol: 0.1 }); tone(1200, 0.08, { type: 'square', vol: 0.08, delay: 0.08 }); noise(0.05, { vol: 0.2, filter: 3000, delay: 0.08 }); break;
    default: break;
  }
}

/** Musical note frequency from a semitone offset (A4 = 0). */
const note = (n: number) => 440 * 2 ** (n / 12);

const THEMES: Record<AmbientTheme, { chords: number[][]; tempo: number; wave: OscillatorType; drums: boolean; bass: boolean }> = {
  locker: { chords: [[-9, -5, -2], [-7, -4, 0], [-12, -9, -5], [-10, -7, -3]], tempo: 2.4, wave: 'triangle', drums: false, bass: true },
  arcade: { chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], tempo: 1.2, wave: 'square', drums: true, bass: true },
  gym: { chords: [[-9, -5, -2], [-9, -5, -2], [-14, -10, -7], [-12, -9, -5]], tempo: 1.6, wave: 'sawtooth', drums: true, bass: true },
  lounge: { chords: [[-5, -1, 2, 6], [-7, -3, 0, 4], [-10, -6, -3, 1], [-8, -5, -1, 2]], tempo: 2.8, wave: 'sine', drums: false, bass: true },
  stadium: { chords: [[-2, 2, 5], [-7, -3, 0], [0, 3, 7], [-5, -2, 2]], tempo: 2, wave: 'triangle', drums: true, bass: true },
  library: { chords: [[-9, -5, -2, 2], [-12, -8, -5, -1], [-14, -10, -7, -3], [-10, -7, -3, 0]], tempo: 3.4, wave: 'sine', drums: false, bass: false },
  casino: { chords: [[-4, 0, 3, 7], [-9, -5, -2, 2], [-2, 2, 5, 9], [-7, -3, 0, 4]], tempo: 2.2, wave: 'triangle', drums: true, bass: true },
  arena: { chords: [[-12, -5, 0], [-8, -1, 4], [-10, -3, 2], [-7, 0, 5]], tempo: 1.8, wave: 'sawtooth', drums: true, bass: true },
};

/** Starts a quiet generative loop. Returns a stop function. */
export function startAmbient(theme: AmbientTheme) {
  stopAmbient();
  const a = audio();
  if (!a || !musicGain) return stopAmbient;
  const t = THEMES[theme];
  let step = 0;
  const play = () => {
    const chord = t.chords[step % t.chords.length];
    chord.forEach((n) => tone(note(n), t.tempo * 0.95, { type: t.wave, vol: t.wave === 'sine' ? 0.12 : 0.05, dest: musicGain! }));
    if (t.bass) tone(note(chord[0] - 12), t.tempo * 0.6, { type: 'triangle', vol: 0.18, dest: musicGain! });
    if (t.drums) {
      for (let i = 0; i < 4; i += 1) {
        const d = (t.tempo / 4) * i;
        if (i % 2 === 0) tone(60, 0.15, { vol: 0.35, slide: -30, delay: d, dest: musicGain! });
        else noise(0.08, { vol: 0.06, filter: 5000, type: 'highpass', delay: d });
      }
    }
    step += 1;
  };
  play();
  musicTimer = window.setInterval(play, t.tempo * 1000);
  return stopAmbient;
}

export function stopAmbient() {
  if (musicTimer !== null) window.clearInterval(musicTimer);
  musicTimer = null;
}
