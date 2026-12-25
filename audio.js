/* =========================================================================
   audio.js — Warm "Happy Birthday to You" Music-Box & Rhodes Arrangement
   Original Web Audio API synthesis — zero external MP3 dependencies.
   Plays gently only after visitor interaction, with full pause/resume.
   ========================================================================= */

class BirthdayAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bus = null;
    this.isPlaying = false;
    this.isMutedByUser = false;
    this.stepTimer = null;
    this.eventIndex = 0;

    // Gentle waltz tempo (quarter note = ~0.58s => ~103 BPM)
    this.beatSec = 0.56;

    // Classic "Happy Birthday to You" arranged in F Major (warm, sparkling octave)
    // Each event: { t: beat offset, d: duration in beats, f: melody freq, chord?: [], bass?: freq }
    this.events = [
      // Phrase 1: "Hap-py Birth-day to you"
      { t: 0.0,  d: 0.68, f: 523.25 }, // C5 (Hap-)
      { t: 0.72, d: 0.28, f: 523.25 }, // C5 (-py)
      { t: 1.0,  d: 1.0,  f: 587.33, chord: [174.61, 220.0, 261.63, 329.63], bass: 87.31 }, // D5 (Birth-) Fmaj7
      { t: 2.0,  d: 1.0,  f: 523.25 }, // C5 (-day)
      { t: 3.0,  d: 1.0,  f: 698.46, chord: [174.61, 220.0, 261.63, 329.63], bass: 87.31 }, // F5 (to)
      { t: 4.0,  d: 1.9,  f: 659.25, chord: [130.81, 196.0, 233.08, 293.66], bass: 65.41 }, // E5 (you!) C9

      // Phrase 2: "Hap-py Birth-day to you"
      { t: 6.0,  d: 0.68, f: 523.25 }, // C5
      { t: 6.72, d: 0.28, f: 523.25 }, // C5
      { t: 7.0,  d: 1.0,  f: 587.33, chord: [130.81, 196.0, 233.08, 329.63], bass: 65.41 }, // D5 C7
      { t: 8.0,  d: 1.0,  f: 523.25 }, // C5
      { t: 9.0,  d: 1.0,  f: 783.99, chord: [130.81, 196.0, 233.08, 329.63], bass: 65.41 }, // G5
      { t: 10.0, d: 1.9,  f: 698.46, chord: [174.61, 220.0, 261.63, 329.63], bass: 87.31 }, // F5 Fmaj7

      // Phrase 3: "Hap-py Birth-day dear Ange"
      { t: 12.0, d: 0.68, f: 523.25 }, // C5
      { t: 12.72,d: 0.28, f: 523.25 }, // C5
      { t: 13.0, d: 1.0,  f: 1046.5, chord: [174.61, 220.0, 261.63, 311.13], bass: 87.31 }, // C6 F7
      { t: 14.0, d: 1.0,  f: 880.0 },  // A5
      { t: 15.0, d: 1.0,  f: 698.46, chord: [116.54, 174.61, 220.0, 293.66], bass: 116.54 }, // F5 Bbmaj7
      { t: 16.0, d: 1.0,  f: 659.25 }, // E5
      { t: 17.0, d: 1.4,  f: 587.33, chord: [196.0, 233.08, 293.66, 349.23], bass: 98.0 }, // D5 Gm7

      // Phrase 4: "Hap-py Birth-day to you!"
      { t: 18.5, d: 0.68, f: 932.33 }, // Bb5
      { t: 19.22,d: 0.28, f: 932.33 }, // Bb5
      { t: 19.5, d: 1.0,  f: 880.0,  chord: [174.61, 220.0, 261.63, 349.23], bass: 87.31 }, // A5 F/C
      { t: 20.5, d: 1.0,  f: 698.46 }, // F5
      { t: 21.5, d: 1.0,  f: 783.99, chord: [130.81, 196.0, 233.08, 293.66], bass: 65.41 }, // G5 C9
      { t: 22.5, d: 2.6,  f: 698.46, chord: [174.61, 220.0, 261.63, 329.63], bass: 87.31 }, // F5 Fmaj7 warm resolve

      // Soft twinkling turnaround shimmer before loop
      { t: 24.4, d: 0.8,  f: 880.0,  soft: true },
      { t: 24.9, d: 0.9,  f: 1046.5, soft: true },
    ];

    this.loopBeats = 26.8;
    this.nextCycleAt = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(3.2, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.26, this.ctx.currentTime);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.bus = compressor;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  start() {
    if (!this.ensureContext()) return false;
    if (this.isPlaying) return true;

    this.isPlaying = true;
    this.isMutedByUser = false;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.26, now + 0.25);

    this.nextCycleAt = now + 0.08;
    this.scheduleLoopCycle();

    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx) return;
      if (this.ctx.currentTime >= this.nextCycleAt - 0.6) {
        this.scheduleLoopCycle();
      }
    }, 300);

    return true;
  }

  scheduleLoopCycle() {
    if (!this.ctx || !this.isPlaying) return;
    const base = this.nextCycleAt;

    this.events.forEach((ev) => {
      const time = base + ev.t * this.beatSec;
      const dur = ev.d * this.beatSec;

      if (ev.f) {
        if (ev.soft) {
          this.playBell(ev.f, time, dur * 1.4, 0.055);
        } else {
          this.playMarimba(ev.f, time, Math.max(0.45, dur * 1.15), 0.21);
          this.playBell(ev.f * 2, time, Math.max(0.32, dur * 0.8), 0.032);
        }
      }

      if (ev.chord) {
        this.playChord(ev.chord, time, this.beatSec * 2.8);
      }

      if (ev.bass) {
        this.playBass(ev.bass, time, this.beatSec * 2.5, 0.17);
      }
    });

    this.nextCycleAt = base + this.loopBeats * this.beatSec;
  }

  pause() {
    this.isPlaying = false;
    this.isMutedByUser = true;

    if (this.stepTimer) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.start();
    return true;
  }

  playChord(freqs, time, duration) {
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time + i * 0.02);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1050, time);
      filter.frequency.exponentialRampToValueAtTime(440, time + duration);

      gain.gain.setValueAtTime(0.0001, time + i * 0.02);
      gain.gain.linearRampToValueAtTime(0.062, time + i * 0.02 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bus);

      osc.start(time + i * 0.02);
      osc.stop(time + duration + 0.06);
    });
  }

  playBass(freq, time, duration, volume = 0.16) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.bus);

    osc.start(time);
    osc.stop(time + duration + 0.06);
  }

  playMarimba(freq, time, duration, volume = 0.2) {
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    overGain.gain.setValueAtTime(0.0001, time);
    overGain.gain.linearRampToValueAtTime(volume * 0.2, time + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.35);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.bus);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.05);
    overtone.stop(time + duration + 0.05);
  }

  playBell(freq, time, duration, volume = 0.04) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.bus);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  /* -----------------------------------------------------------------------
     Gentle Interactive Foley (respects mute toggle!)
     ----------------------------------------------------------------------- */

  playRevealShimmer() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + 0.03;
    const arp = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
    arp.forEach((f, idx) => {
      this.playBell(f, now + idx * 0.055, 0.85, 0.09);
    });
  }

  playPop(pitchShift = 1) {
    if (this.isMutedByUser || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 * pitchShift, now);
    osc.frequency.exponentialRampToValueAtTime(680 * pitchShift, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playBlowWhoosh() {
    if (this.isMutedByUser || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.42);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);

    noise.start(now);
    noise.stop(now + 0.46);
  }

  playWishChime() {
    if (this.isMutedByUser || !this.ensureContext()) return;
    const now = this.ctx.currentTime + 0.18;
    const dreamArp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    dreamArp.forEach((f, idx) => {
      this.playBell(f, now + idx * 0.075, 1.4, 0.085);
    });
  }

  playGiftFanfare() {
    if (this.isMutedByUser || !this.ensureContext()) return;
    const now = this.ctx.currentTime + 0.02;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.playMarimba(f, now + i * 0.075, 1.15, 0.18);
      this.playBell(f * 1.5, now + i * 0.075 + 0.03, 0.8, 0.04);
    });
  }
}

window.birthdayAudio = new BirthdayAudio();
