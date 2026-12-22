// audio.js — every sound is synthesised with WebAudio: rain, thunder,
// brass clicks, a heavy bolt and the small chime of a lock giving way.
// No audio files, no network. Sound starts on the first click (autoplay rules).
"use strict";
window.LH = window.LH || {};

LH.audio = (() => {
  let ctx = null;
  let master = null;
  let rainGain = null;
  let muted = false;

  function ensureAudio() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    startRainLoop();
    return ctx;
  }

  function noiseBuffer(seconds) {
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28; // brown-ish: rain, not static
      data[i] = last * 2.4;
    }
    return buf;
  }

  function startRainLoop() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(3);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    filter.Q.value = 0.35;
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.055;
    src.connect(filter).connect(rainGain).connect(master);
    src.start();
    // Slow swells, as gusts hit the tower.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(rainGain.gain);
    lfo.start();
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (!ensureAudio()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, freq, gain, delay) {
    if (!ensureAudio()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.1);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.25), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  return {
    unlock: ensureAudio,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.8;
      return muted;
    },
    isMuted: () => muted,
    click() { tone(1900, 0.05, "square", 0.035); noiseBurst(0.04, 4000, 0.05); },
    dialTurn(step) { tone(520 + step * 90, 0.14, "triangle", 0.1, 380 + step * 90); noiseBurst(0.09, 2200, 0.06); },
    keyBeep(digit) { tone(760 + digit * 45, 0.11, "sine", 0.09); },
    denied() { tone(196, 0.22, "sawtooth", 0.07, 147); tone(147, 0.3, "sawtooth", 0.06, 110, 0.16); },
    pickup() { tone(880, 0.12, "triangle", 0.09); tone(1318, 0.18, "triangle", 0.08, null, 0.09); },
    pageTurn() { noiseBurst(0.28, 2600, 0.1); },
    drawerCreak() { tone(140, 0.5, "sawtooth", 0.035, 210); noiseBurst(0.45, 900, 0.07); },
    padlockOpen() { tone(1560, 0.07, "square", 0.05); noiseBurst(0.16, 3000, 0.1, 0.05); tone(1046, 0.2, "triangle", 0.08, null, 0.12); },
    chainFall() { for (let i = 0; i < 5; i++) tone(2100 - i * 260, 0.09, "square", 0.04, null, i * 0.07); noiseBurst(0.5, 1800, 0.09); },
    boltSlide() { noiseBurst(0.4, 700, 0.16); tone(92, 0.45, "sine", 0.16, 58, 0.28); },
    hatchCreak() { tone(110, 0.8, "sawtooth", 0.045, 175); noiseBurst(0.7, 650, 0.08); },
    thunder() { noiseBurst(2.4, 420, 0.34, 0.35); noiseBurst(1.4, 900, 0.14, 0.4); },
    lensHum() { tone(220, 1.1, "sine", 0.07, 440); tone(660, 0.9, "sine", 0.045, 880, 0.15); },
    dawnChime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, "triangle", 0.09, null, i * 0.22)); },
  };
})();
