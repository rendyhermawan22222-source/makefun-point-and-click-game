// All sound is synthesised with WebAudio — no audio files, no network. A pentatonic pluck
// (gamelan flavour), a pickup chime, a success arpeggio, an error buzz and a soft click.
// Audio only starts after the player's first gesture, as browsers require.

const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 pentatonic-ish ladder

export function createAudio() {
  let ctx = null;
  let muted = false;
  let ambientTimer = 0;
  let ambientStep = 0;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, when, dur, type, gain) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function pluck(freq, when) {
    tone(freq, when, 0.9, 'triangle', 0.12);
    tone(freq * 2, when, 0.4, 'sine', 0.04);
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      const c = ensure();
      if (!c) return;
      tone(660, c.currentTime, 0.07, 'sine', 0.08);
    },
    pickup() {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      pluck(784, t);
      pluck(1046, t + 0.09);
    },
    success() {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, t + i * 0.11));
    },
    error() {
      const c = ensure();
      if (!c) return;
      tone(160, c.currentTime, 0.22, 'sawtooth', 0.05);
    },
    talk() {
      const c = ensure();
      if (!c) return;
      pluck(587.33, c.currentTime);
    },
    /** A slow gamelan-ish pluck every few seconds while playing; seeded, never random. */
    ambient(now) {
      const c = ensure();
      if (!c || muted) return;
      if (now - ambientTimer < 3.4) return;
      ambientTimer = now;
      ambientStep += 1;
      const seq = [0, 2, 4, 3, 5, 4, 2, 1];
      pluck(NOTES[seq[ambientStep % seq.length]], c.currentTime);
    },
  };
}
