/**
 * Procedural Web Audio Christmas Music & Ambient Winter City Soundscape.
 * Never forces autoplay — starts cleanly only when the player toggles Music On.
 * Cycles softly between "We Wish You a Merry Christmas" and "Jingle Bells"
 * on a delicate celesta layered with gentle snowy wind & subtle sleigh bells.
 */

const MELODY = [
  // "We Wish You a Merry Christmas"
  [62, 1], [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5],
  [64, 1], [64, 1], [64, 1],
  [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5],
  [66, 1], [62, 1], [62, 1],
  [71, 1], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5],
  [67, 1], [64, 1], [62, 0.5], [62, 0.5],
  [64, 1], [69, 1], [66, 1],
  [67, 2], [0, 1],

  // "Jingle Bells" chorus
  [64, 1], [64, 1], [64, 2],
  [64, 1], [64, 1], [64, 2],
  [64, 1], [67, 1], [60, 1.5], [62, 0.5],
  [64, 3], [0, 1],
  [65, 1], [65, 1], [65, 1.5], [65, 0.5],
  [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
  [64, 1], [62, 1], [62, 1], [64, 1],
  [62, 2], [67, 2], [0, 1],
];

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createHolidayAudio() {
  let ctx = null;
  let masterGain = null;
  let ambientNode = null;
  let melodyTimer = null;
  let isPlaying = false;
  let stepIndex = 0;

  let musicVolume = 0.85;
  let sfxVolume = 0.85;

  const ensureContext = () => {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);
    return true;
  };

  const startAmbience = () => {
    if (ambientNode || !ctx) return;
    // Soft winter wind + distant market hush
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.8;

    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.16;

    noise.connect(filter);
    filter.connect(ambGain);
    ambGain.connect(masterGain);
    noise.start();
    ambientNode = noise;
  };

  const playSleighChime = (now) => {
    if (!ctx || !isPlaying) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3520, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.016, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  };

  const playCelestaNote = (freq, durationSec) => {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Subtle lower warmth harmonic for music-box richness
    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.45, durationSec * 1.9));

    const shimGain = ctx.createGain();
    shimGain.gain.value = 0.2;

    osc.connect(env);
    shimmer.connect(shimGain);
    shimGain.connect(env);
    env.connect(masterGain);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + durationSec * 2.0 + 0.1);
    shimmer.stop(now + durationSec * 2.0 + 0.1);

    // Soft sleigh-bell pulse every few notes
    if (stepIndex % 4 === 0) {
      playSleighChime(now);
    }
  };

  const scheduleNextNote = () => {
    if (!isPlaying || !ctx) return;
    const [midi, beats] = MELODY[stepIndex];
    const beatMs = 450;
    const durationMs = beats * beatMs;

    if (midi > 0) {
      playCelestaNote(midiToFreq(midi), durationMs / 1000);
    }

    stepIndex = (stepIndex + 1) % MELODY.length;
    melodyTimer = window.setTimeout(scheduleNextNote, durationMs);
  };

  const ensureSfxContext = () => {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);
    return true;
  };

  const tone = (freq, start, dur, type = 'sine', vol = 0.08, endFreq = null) => {
    if (!ctx) return;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      }
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(vol * sfxVolume, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(env);
      // Route SFX straight to destination so they work cleanly even when music is Off!
      env.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    };

  return {
    get playing() {
      return isPlaying;
    },

    setMusicVolume(v) {
      musicVolume = Math.max(0, Math.min(1, v));
      if (masterGain && ctx && isPlaying) {
        masterGain.gain.setTargetAtTime(musicVolume, ctx.currentTime, 0.08);
      }
    },

    setSfxVolume(v) {
      sfxVolume = Math.max(0, Math.min(1, v));
    },

    playSfx(name) {
      if (!ensureSfxContext() || sfxVolume <= 0.01) return;
      const now = ctx.currentTime;
      if (name === 'present') {
        tone(523.25, now, 0.22, 'triangle', 0.1);
        tone(659.25, now + 0.08, 0.24, 'triangle', 0.1);
        tone(783.99, now + 0.16, 0.34, 'sine', 0.11);
        tone(1046.5, now + 0.24, 0.45, 'sine', 0.1);
      } else if (name === 'purchase') {
        tone(880, now, 0.14, 'triangle', 0.09);
        tone(1318.5, now + 0.07, 0.28, 'sine', 0.1);
      } else if (name === 'throw') {
        tone(320, now, 0.14, 'sine', 0.06, 130);
      } else if (name === 'scoop') {
        tone(220, now, 0.09, 'triangle', 0.05, 360);
      } else if (name === 'hit') {
        tone(440, now, 0.1, 'triangle', 0.08, 660);
        tone(660, now + 0.07, 0.18, 'sine', 0.08, 880);
      } else if (name === 'sleigh') {
        tone(1760, now, 0.2, 'sine', 0.05);
        tone(2217.5, now + 0.05, 0.22, 'sine', 0.05);
        tone(2637, now + 0.1, 0.28, 'sine', 0.05);
      } else if (name === 'fireworkLaunch') {
        tone(420, now, 0.45, 'sine', 0.05, 1180);
      } else if (name === 'fireworkBoom') {
        tone(95, now, 0.55, 'triangle', 0.22, 34);
        tone(180, now + 0.02, 0.28, 'sawtooth', 0.06, 55);
      } else if (name === 'chime') {
        tone(329.63, now, 0.7, 'sine', 0.14);
        tone(659.25, now, 0.5, 'triangle', 0.05);
      }
    },

    async toggle() {
      if (!ensureContext()) return false;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (!isPlaying) {
        isPlaying = true;
        startAmbience();
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(musicVolume, ctx.currentTime + 0.6);
        scheduleNextNote();
      } else {
        isPlaying = false;
        if (melodyTimer !== null) {
          clearTimeout(melodyTimer);
          melodyTimer = null;
        }
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.35);
      }

      return isPlaying;
    },

    dispose() {
      isPlaying = false;
      if (melodyTimer !== null) clearTimeout(melodyTimer);
      if (ambientNode) {
        try {
          ambientNode.stop();
        } catch {
          // ignore
        }
      }
      if (ctx) {
        ctx.close().catch(() => {});
      }
    },
  };
}
