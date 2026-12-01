// Starfall Salvage — synthesised sound effects. No audio files: every blip
// is an oscillator shaped by a tiny envelope, so the game stays silent on
// disk and still sings in the browser.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  // One note: a sine or triangle tone that slides from `from` to `to`
  // over `dur` seconds, fading out so it never clicks.
  function tone({ from = 440, to = null, dur = 0.12, type = 'sine', vol = 0.16, delay = 0 }) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A short burst of filtered noise for impacts and whooshes.
  function noise({ dur = 0.15, vol = 0.2, freq = 1200, delay = 0 }) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    catch() { tone({ from: 880, to: 1320, dur: 0.09, type: 'triangle', vol: 0.14 }); },
    comet() {
      tone({ from: 660, to: 1980, dur: 0.22, type: 'triangle', vol: 0.16 });
      tone({ from: 1320, to: 2640, dur: 0.18, type: 'sine', vol: 0.08, delay: 0.05 });
    },
    nearMiss() { tone({ from: 1500, to: 1900, dur: 0.06, type: 'sine', vol: 0.07 }); },
    dash() { noise({ dur: 0.16, vol: 0.12, freq: 2600 }); },
    smash() {
      noise({ dur: 0.2, vol: 0.22, freq: 900 });
      tone({ from: 220, to: 55, dur: 0.2, type: 'square', vol: 0.1 });
    },
    hit() {
      noise({ dur: 0.3, vol: 0.25, freq: 500 });
      tone({ from: 180, to: 40, dur: 0.35, type: 'sawtooth', vol: 0.14 });
    },
    shield() { tone({ from: 520, to: 780, dur: 0.16, type: 'sine', vol: 0.12 }); },
    wave() {
      tone({ from: 523, dur: 0.1, type: 'triangle', vol: 0.12 });
      tone({ from: 659, dur: 0.1, type: 'triangle', vol: 0.12, delay: 0.09 });
      tone({ from: 784, dur: 0.16, type: 'triangle', vol: 0.12, delay: 0.18 });
    },
    storm() {
      tone({ from: 392, to: 196, dur: 0.4, type: 'sawtooth', vol: 0.1 });
      noise({ dur: 0.4, vol: 0.1, freq: 700 });
    },
    gameOver() {
      tone({ from: 392, dur: 0.25, type: 'triangle', vol: 0.14 });
      tone({ from: 311, dur: 0.25, type: 'triangle', vol: 0.14, delay: 0.22 });
      tone({ from: 233, dur: 0.5, type: 'triangle', vol: 0.14, delay: 0.44 });
    },
  };
}
