// Tiny WebAudio synth: no audio files, every sound is an oscillator blip.
// The context is created lazily on the first user gesture (browser policy),
// and M toggles mute. Screenshot mode never touches this module's output.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  play() { tone(520, 0.09, 'triangle', 0.06, 760); },
  hit() { tone(190, 0.14, 'sawtooth', 0.07, 70); },
  block() { tone(320, 0.1, 'square', 0.045, 240); },
  hurt() { tone(140, 0.2, 'sawtooth', 0.08, 60); },
  draw() { tone(880, 0.05, 'sine', 0.03, 1180); },
  coin() { tone(1320, 0.07, 'square', 0.04); tone(1760, 0.1, 'square', 0.04, null, 0.07); },
  heal() { tone(523, 0.16, 'sine', 0.06); tone(784, 0.22, 'sine', 0.06, null, 0.1); },
  death() { tone(420, 0.35, 'triangle', 0.08, 60); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, 'triangle', 0.07, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, null, i * 0.16)); },
  turn() { tone(660, 0.06, 'sine', 0.035, 660); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
