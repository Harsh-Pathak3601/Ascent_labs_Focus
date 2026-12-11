/**
 * Multi-layered Web Audio API generative music & ambient soundscape engine.
 * Zero external audio dependencies — instant, gapless playback in any browser.
 */

export const SOUNDSCAPES = [
  { id: 'lofi', label: 'Midnight Lo-Fi', mood: 'Chill Beats' },
  { id: 'piano', label: 'Velvet Piano', mood: 'Warm Keys' },
  { id: 'synth', label: 'Ambient Drift', mood: 'Space Pad' },
  { id: 'rain', label: 'Monsoon Rain', mood: 'Storm & Drops' },
  { id: 'forest', label: 'Night Breeze', mood: 'Nature & Chimes' },
  { id: 'binaural', label: 'Alpha Focus', mood: '10Hz Waves' },
];

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.cleanupFns = [];
    this.activeId = null;
    this.volume = 0.5;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API is not supported in this browser.');
      }
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  stop() {
    const cleanups = this.cleanupFns;
    const prevGain = this.masterGain;
    const ctx = this.ctx;

    this.cleanupFns = [];
    this.masterGain = null;
    this.activeId = null;

    if (prevGain && ctx) {
      try {
        prevGain.gain.cancelScheduledValues(ctx.currentTime);
        prevGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      } catch {
        // ignore fade errors
      }
      setTimeout(() => {
        cleanups.forEach((fn) => {
          try {
            fn();
          } catch {
            // ignore
          }
        });
        try {
          prevGain.disconnect();
        } catch {
          // ignore
        }
      }, 160);
    } else {
      cleanups.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore
        }
      });
    }
  }

  setVolume(nextVolume) {
    this.volume = Math.min(1, Math.max(0, nextVolume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.45,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  play(soundscapeId) {
    this.stop();
    this.ensureContext();

    const ctx = this.ctx;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.002, this.volume * 0.45),
      ctx.currentTime + 0.65
    );
    masterGain.connect(ctx.destination);

    this.masterGain = masterGain;
    this.activeId = soundscapeId;

    if (soundscapeId === 'lofi') {
      this.startMidnightLofi(ctx, masterGain);
    } else if (soundscapeId === 'piano') {
      this.startVelvetPiano(ctx, masterGain);
    } else if (soundscapeId === 'synth') {
      this.startAmbientDrift(ctx, masterGain);
    } else if (soundscapeId === 'rain') {
      this.startRain(ctx, masterGain);
    } else if (soundscapeId === 'forest') {
      this.startNightBreeze(ctx, masterGain);
    } else if (soundscapeId === 'binaural') {
      this.startAlphaShimmer(ctx, masterGain);
    }
  }

  createNoiseBuffer(ctx, type = 'pink', seconds = 4) {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.2;
      }
    } else if (type === 'crackle') {
      for (let i = 0; i < bufferSize; i += 1) {
        const r = Math.random();
        output[i] =
          r > 0.9985 ? (Math.random() * 2 - 1) * 0.7 : (Math.random() * 2 - 1) * 0.015;
      }
    } else {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.153852;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  startMidnightLofi(ctx, master) {
    const chords = [
      { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] },
      { bass: 82.41, notes: [164.81, 196.0, 246.94, 293.66, 392.0] },
      { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63] },
      { bass: 65.41, notes: [130.81, 164.81, 196.0, 246.94, 293.66] },
    ];

    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.value = 780;

    const chordGain = ctx.createGain();
    chordGain.gain.value = 0.24;
    chordFilter.connect(chordGain);
    chordGain.connect(master);

    const wobbleLfo = ctx.createOscillator();
    const wobbleGain = ctx.createGain();
    wobbleLfo.frequency.value = 0.35;
    wobbleGain.gain.value = 6;
    wobbleLfo.connect(wobbleGain);
    wobbleLfo.start();

    const padOscs = chords[0].notes.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      wobbleGain.connect(osc.detune);
      osc.connect(chordFilter);
      osc.start();
      return osc;
    });

    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.value = chords[0].bass;
    bassGain.gain.value = 0.17;
    bassOsc.connect(bassGain);
    bassGain.connect(master);
    bassOsc.start();

    const vinylSource = ctx.createBufferSource();
    vinylSource.buffer = this.createNoiseBuffer(ctx, 'crackle', 4);
    vinylSource.loop = true;
    const vinylFilter = ctx.createBiquadFilter();
    vinylFilter.type = 'bandpass';
    vinylFilter.frequency.value = 2400;
    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.08;
    vinylSource.connect(vinylFilter);
    vinylFilter.connect(vinylGain);
    vinylGain.connect(master);
    vinylSource.start();

    const hatBuffer = this.createNoiseBuffer(ctx, 'pink', 0.2);
    let step = 0;
    let chordIdx = 0;

    const triggerKick = (time) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.16);
      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
      osc.connect(gain);
      gain.connect(master);
      osc.start(time);
      osc.stop(time + 0.24);
    };

    const triggerHat = (time, accent = false) => {
      const src = ctx.createBufferSource();
      src.buffer = hatBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(accent ? 0.055 : 0.025, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(master);
      src.start(time);
      src.stop(time + 0.07);
    };

    const triggerSnare = (time) => {
      const src = ctx.createBufferSource();
      src.buffer = hatBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(master);
      src.start(time);
      src.stop(time + 0.13);
    };

    const stepInterval = setInterval(() => {
      const t = ctx.currentTime + 0.02;
      const barStep = step % 8;

      if (barStep === 0 || barStep === 3) triggerKick(t);
      if (barStep === 2 || barStep === 6) triggerSnare(t);
      triggerHat(t, barStep % 2 === 1);

      if (step > 0 && step % 16 === 0) {
        chordIdx = (chordIdx + 1) % chords.length;
        const next = chords[chordIdx];
        padOscs.forEach((osc, i) => {
          osc.frequency.setTargetAtTime(next.notes[i], t, 0.28);
        });
        bassOsc.frequency.setTargetAtTime(next.bass, t, 0.22);
      }
      step += 1;
    }, 416);

    this.cleanupFns.push(() => {
      clearInterval(stepInterval);
      wobbleLfo.stop();
      padOscs.forEach((o) => o.stop());
      bassOsc.stop();
      vinylSource.stop();
      chordFilter.disconnect();
      chordGain.disconnect();
    });
  }

  startVelvetPiano(ctx, master) {
    // Soft felt-piano arpeggios: Am9 -> Fmaj7 -> Cmaj7 -> G6
    const progressions = [
      [220.0, 261.63, 329.63, 493.88, 329.63, 261.63],
      [174.61, 220.0, 261.63, 329.63, 261.63, 220.0],
      [130.81, 196.0, 246.94, 329.63, 246.94, 196.0],
      [196.0, 246.94, 293.66, 329.63, 293.66, 246.94],
    ];

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 1150;
    warmthFilter.connect(master);

    const playFeltNote = (freq, time, duration = 2.4, amp = 0.24) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2, time);

      noteGain.gain.setValueAtTime(0.001, time);
      noteGain.gain.linearRampToValueAtTime(amp, time + 0.035);
      noteGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc1.connect(noteGain);
      osc2.connect(noteGain);
      noteGain.connect(warmthFilter);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration + 0.05);
      osc2.stop(time + duration + 0.05);
    };

    let barIdx = 0;
    let noteIdx = 0;

    // Immediate first warm note
    playFeltNote(progressions[0][0] / 2, ctx.currentTime + 0.03, 3.6, 0.22);

    const intervalId = setInterval(() => {
      const t = ctx.currentTime + 0.03;
      const bar = progressions[barIdx];
      const freq = bar[noteIdx];

      if (noteIdx === 0) {
        playFeltNote(freq / 2, t, 3.8, 0.2);
      }
      playFeltNote(freq, t, 2.2, 0.22);

      noteIdx += 1;
      if (noteIdx >= bar.length) {
        noteIdx = 0;
        barIdx = (barIdx + 1) % progressions.length;
      }
    }, 680);

    this.cleanupFns.push(() => {
      clearInterval(intervalId);
      warmthFilter.disconnect();
    });
  }

  startAmbientDrift(ctx, master) {
    // Lush wide-stereo detuned warm synth pad: Dmaj9 -> Bm7 -> Gmaj9 -> A6
    const chords = [
      [146.83, 220.0, 277.18, 329.63, 369.99],
      [123.47, 185.0, 220.0, 293.66, 369.99],
      [98.0, 146.83, 220.0, 246.94, 369.99],
      [110.0, 164.81, 220.0, 277.18, 329.63],
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.frequency.value = 0.08;
    filterLfoGain.gain.value = 220;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);
    filterLfo.start();

    const padGain = ctx.createGain();
    padGain.gain.value = 0.22;
    filter.connect(padGain);
    padGain.connect(master);

    const oscs = [];
    chords[0].forEach((freq) => {
      [-7, 7].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start();
        oscs.push({ osc });
      });
    });

    let chordIdx = 0;
    const intervalId = setInterval(() => {
      chordIdx = (chordIdx + 1) % chords.length;
      const next = chords[chordIdx];
      oscs.forEach((item, idx) => {
        const noteFreq = next[Math.floor(idx / 2)];
        item.osc.frequency.setTargetAtTime(noteFreq, ctx.currentTime, 0.9);
      });
    }, 6000);

    this.cleanupFns.push(() => {
      clearInterval(intervalId);
      filterLfo.stop();
      oscs.forEach((item) => item.osc.stop());
      filter.disconnect();
      padGain.disconnect();
    });
  }

  startRain(ctx, master) {
    const bodySrc = ctx.createBufferSource();
    bodySrc.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
    bodySrc.loop = true;

    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.value = 950;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(bodyFilter.frequency);

    bodySrc.connect(bodyFilter);
    bodyFilter.connect(master);
    bodySrc.start();
    lfo.start();

    const patterSrc = ctx.createBufferSource();
    patterSrc.buffer = this.createNoiseBuffer(ctx, 'crackle', 4);
    patterSrc.loop = true;
    const patterBp = ctx.createBiquadFilter();
    patterBp.type = 'bandpass';
    patterBp.frequency.value = 2800;
    const patterGain = ctx.createGain();
    patterGain.gain.value = 0.14;
    patterSrc.connect(patterBp);
    patterBp.connect(patterGain);
    patterGain.connect(master);
    patterSrc.start();

    const dropInterval = setInterval(() => {
      if (Math.random() > 0.55) return;
      const t = ctx.currentTime + 0.02;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 900 + Math.random() * 900;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.06);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.09);
    }, 650);

    this.cleanupFns.push(() => {
      clearInterval(dropInterval);
      bodySrc.stop();
      patterSrc.stop();
      lfo.stop();
      bodyFilter.disconnect();
      patterBp.disconnect();
    });
  }

  startNightBreeze(ctx, master) {
    // Gentle breeze + soft pentatonic wooden wind-chime tones
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 380;
    windFilter.Q.value = 0.8;

    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.frequency.value = 0.07;
    windLfoGain.gain.value = 150;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    windSrc.connect(windFilter);
    windFilter.connect(master);
    windSrc.start();
    windLfo.start();

    const chimeNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const chimeInterval = setInterval(() => {
      if (Math.random() > 0.65) return;
      const t = ctx.currentTime + 0.03;
      const freq = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.6);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 2.7);
    }, 1600);

    this.cleanupFns.push(() => {
      clearInterval(chimeInterval);
      windSrc.stop();
      windLfo.stop();
      windFilter.disconnect();
    });
  }

  startAlphaShimmer(ctx, master) {
    const merger = ctx.createChannelMerger(2);
    const leftOsc = ctx.createOscillator();
    const rightOsc = ctx.createOscillator();
    const fifthOsc = ctx.createOscillator();
    const octaveOsc = ctx.createOscillator();
    const padGain = ctx.createGain();

    leftOsc.type = 'sine';
    rightOsc.type = 'sine';
    fifthOsc.type = 'sine';
    octaveOsc.type = 'triangle';

    leftOsc.frequency.value = 196.0;
    rightOsc.frequency.value = 206.0;
    fifthOsc.frequency.value = 293.66;
    octaveOsc.frequency.value = 392.0;

    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = 'lowpass';
    shimmerFilter.frequency.value = 620;

    const breathLfo = ctx.createOscillator();
    const breathGain = ctx.createGain();
    breathLfo.frequency.value = 0.125;
    breathGain.gain.value = 0.08;
    breathLfo.connect(breathGain);
    breathGain.connect(padGain.gain);
    breathLfo.start();

    padGain.gain.value = 0.24;

    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(padGain);

    fifthOsc.connect(shimmerFilter);
    octaveOsc.connect(shimmerFilter);
    shimmerFilter.connect(padGain);

    padGain.connect(master);

    leftOsc.start();
    rightOsc.start();
    fifthOsc.start();
    octaveOsc.start();

    this.cleanupFns.push(() => {
      breathLfo.stop();
      leftOsc.stop();
      rightOsc.stop();
      fifthOsc.stop();
      octaveOsc.stop();
      padGain.disconnect();
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
