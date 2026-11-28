// Tiny WebAudio sound effects, synthesized on the spot: no audio files,
// no network. Each effect is a short oscillator blip with a falling
// pitch and a quick fade, so a cheap speaker still hears the difference
// between a jump, a pickup, a hit and the escape fanfare.
export function createSound() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') {
      context.resume().catch(() => {});
    }
    return context;
  }

  function blip(from, to, seconds, type, gainValue, when = 0) {
    const audio = ensure();
    if (audio === null) return;
    const start = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + seconds);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    /** Called on the first user gesture so later sounds are allowed. */
    unlock() {
      ensure();
    },
    jump() {
      blip(320, 640, 0.14, 'sine', 0.12);
    },
    doubleJump() {
      blip(420, 840, 0.12, 'sine', 0.1);
    },
    corn() {
      blip(880, 1320, 0.09, 'triangle', 0.12);
    },
    dodge() {
      blip(520, 700, 0.07, 'sine', 0.06);
    },
    hit() {
      blip(220, 60, 0.25, 'sawtooth', 0.16);
    },
    caught() {
      blip(300, 50, 0.7, 'sawtooth', 0.18);
      blip(150, 40, 0.7, 'square', 0.08, 0.1);
    },
    escape() {
      [523, 659, 784, 1047].forEach((note, i) => {
        blip(note, note, 0.22, 'triangle', 0.14, i * 0.13);
      });
    },
  };
}
