(function () {
  window.NorthPole = window.NorthPole || {};

  class NorthPoleAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isPlayingMusic = false;
      this.lastStepSound = 0;
      this.isPageVisible = !document.hidden;

      document.addEventListener("visibilitychange", () => {
        this.isPageVisible = !document.hidden;
      });
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch (_err) {
        this.ctx = null;
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    }

    isMuted() {
      return this.muted;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.muted) {
        this.stopMusic();
      } else {
        this.unlock();
        if (this.isPlayingMusic) {
          this.ensureMusicLoop();
        }
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    playTone(freq, startOffset, duration, gainPeak, type = "sine", harmonic = true) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);

      if (harmonic) {
        const over = ctx.createOscillator();
        const overGain = ctx.createGain();
        over.type = "sine";
        over.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(0.0001, now);
        overGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainPeak * 0.25), now + 0.015);
        overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.72);
        over.connect(overGain);
        overGain.connect(ctx.destination);
        over.start(now);
        over.stop(now + duration * 0.78);
      }
    }

    startMusic() {
      this.isPlayingMusic = true;
      if (this.muted) return;
      this.unlock();
      this.ensureMusicLoop();
    }

    ensureMusicLoop() {
      if (this.musicTimer) return;
      // Gentle original holiday music-box arpeggio in C major / A minor
      const pattern = [
        { note: 523.25, bass: 261.63 }, // C5 / C4
        { note: 659.25, bass: null },   // E5
        { note: 783.99, bass: null },   // G5
        { note: 659.25, bass: null },   // E5
        { note: 587.33, bass: 220.0 },  // D5 / A3
        { note: 659.25, bass: null },   // E5
        { note: 783.99, bass: null },   // G5
        { note: 1046.5, bass: null },   // C6
        { note: 880.0, bass: 174.61 },  // A5 / F3
        { note: 783.99, bass: null },   // G5
        { note: 698.46, bass: null },   // F5
        { note: 659.25, bass: null },   // E5
        { note: 587.33, bass: 196.0 },  // D5 / G3
        { note: 659.25, bass: null },   // E5
        { note: 523.25, bass: null },   // C5
        { note: 392.0, bass: null },    // G4
        { note: 659.25, bass: 261.63 }, // E5 / C4
        { note: 783.99, bass: null },   // G5
        { note: 987.77, bass: null },   // B5
        { note: 783.99, bass: null },   // G5
        { note: 880.0, bass: 220.0 },   // A5 / A3
        { note: 659.25, bass: null },   // E5
        { note: 783.99, bass: null },   // G5
        { note: 659.25, bass: null },   // E5
        { note: 698.46, bass: 174.61 }, // F5 / F3
        { note: 587.33, bass: null },   // D5
        { note: 659.25, bass: null },   // E5
        { note: 523.25, bass: null },   // C5
        { note: 493.88, bass: 196.0 },  // B4 / G3
        { note: 587.33, bass: null },   // D5
        { note: 523.25, bass: 130.81 }, // C5 / C3
        { note: null, bass: null },
      ];

      this.musicTimer = setInterval(() => {
        if (this.muted || !this.isPlayingMusic || !this.isPageVisible) return;
        const step = pattern[this.musicStep % pattern.length];
        this.musicStep += 1;
        if (step.note) {
          this.playTone(step.note, 0, 1.35, 0.026, "triangle", true);
        }
        if (step.bass) {
          this.playTone(step.bass, 0, 2.2, 0.02, "sine", false);
        }
      }, 540);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    playSelect() {
      if (this.muted) return;
      this.playTone(783.99, 0, 0.45, 0.055, "triangle", true);
      this.playTone(1046.5, 0.09, 0.6, 0.05, "sine", true);
    }

    playStep() {
      if (this.muted) return;
      const nowMs = performance.now();
      if (nowMs - this.lastStepSound < 290) return;
      this.lastStepSound = nowMs;

      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== "running") return;

      const bufferSize = Math.floor(ctx.sampleRate * 0.065);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100 + Math.random() * 350;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.value = 0.018;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    }

    playInteract(landmarkId) {
      if (this.muted) return;
      this.unlock();

      switch (landmarkId) {
        case "bell":
          this.playTone(587.33, 0, 2.2, 0.075, "sine", true);
          this.playTone(880.0, 0.01, 1.9, 0.04, "sine", false);
          this.playTone(1174.66, 0.02, 1.5, 0.032, "triangle", false);
          break;
        case "tree":
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
            this.playTone(f, idx * 0.075, 0.9, 0.045, "triangle", true);
          });
          break;
        case "pond":
          [659.25, 987.77, 1318.5, 1567.98].forEach((f, idx) => {
            this.playTone(f, idx * 0.085, 1.0, 0.038, "sine", true);
          });
          break;
        case "workshop":
        case "cocoa":
          [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
            this.playTone(f, idx * 0.07, 0.65, 0.052, "triangle", false);
          });
          break;
        default:
          [587.33, 739.99, 880.0, 1174.66].forEach((f, idx) => {
            this.playTone(f, idx * 0.07, 0.75, 0.044, "triangle", true);
          });
          break;
      }
    }

    playFinale() {
      if (this.muted) return;
      this.unlock();
      const chords = [
        [261.63, 329.63, 392.0, 523.25],
        [349.23, 440.0, 523.25, 698.46],
        [392.0, 493.88, 587.33, 783.99],
        [523.25, 659.25, 783.99, 1046.5, 1318.5],
      ];
      chords.forEach((chord, cIdx) => {
        const base = cIdx * 0.34;
        chord.forEach((freq, nIdx) => {
          this.playTone(freq, base + nIdx * 0.045, 1.6, 0.04, "triangle", true);
        });
      });
    }
  }

  window.NorthPole.Audio = new NorthPoleAudio();
})();
