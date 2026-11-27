// Tiny synthesized sounds (Web Audio, no files): a chirp for jumping, a ding for corn,
// a low thud for a hit, a little fanfare for escaping. Created lazily on the first
// user gesture, so browsers never complain; silent when audio is unavailable.
export function createSound() {
  let audio = null;

  function ensure() {
    if (audio) return audio;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audio = new Ctor();
    } catch {
      return null;
    }
    return audio;
  }

  function tone(frequency, duration, type, gainValue, slideTo) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
      gain.gain.setValueAtTime(gainValue, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    jump() {
      tone(420, 0.16, 'sine', 0.12, 780);
    },
    pickup() {
      tone(880, 0.1, 'triangle', 0.1, 1320);
    },
    feather() {
      tone(660, 0.12, 'triangle', 0.12, 990);
      setTimeout(() => tone(990, 0.14, 'triangle', 0.1, 1480), 90);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.16, 60);
    },
    escape() {
      [523, 659, 784, 1047].forEach((note, index) => {
        setTimeout(() => tone(note, 0.22, 'triangle', 0.14), index * 130);
      });
    },
    caught() {
      [392, 330, 262, 196].forEach((note, index) => {
        setTimeout(() => tone(note, 0.25, 'sawtooth', 0.1), index * 150);
      });
    },
  };
}
