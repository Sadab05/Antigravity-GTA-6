// Procedural Web Audio Engine — Radio Stations, Engine, Sirens, Weapons, Explosions
window.GTA6 = window.GTA6 || {};

GTA6.Audio = (function () {
  let ctx = null;
  let masterGain = null;
  let radioGain = null;
  let sfxGain = null;
  let engineOsc = null;
  let engineGain = null;
  let sirenOsc = null;
  let sirenGain = null;
  let muted = false;
  let initialized = false;

  const STATIONS = [
    { id: 0, name: 'FLASHBACK 86.5 FM', genre: 'synthwave', bpm: 118 },
    { id: 1, name: '305 HEAT FM', genre: 'hiphop', bpm: 94 },
    { id: 2, name: 'LEONIDA SUNSET', genre: 'tropical', bpm: 106 },
    { id: 3, name: 'RADIO OFF', genre: 'off', bpm: 0 }
  ];

  let currentStation = 0;
  let radioActive = false;
  let stepIndex = 0;
  let nextNoteTime = 0;
  let radioTimer = null;

  function init() {
    if (initialized) {
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.55;
    masterGain.connect(ctx.destination);

    radioGain = ctx.createGain();
    radioGain.gain.value = 0.24;
    radioGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.72;
    sfxGain.connect(masterGain);

    // Continuous Engine Hum
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 55;
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 210;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0.0;
    engineOsc.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(sfxGain);
    engineOsc.start();

    // Continuous Police Siren
    sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'triangle';
    sirenOsc.frequency.value = 640;
    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0.0;
    sirenOsc.connect(sirenGain);
    sirenGain.connect(sfxGain);
    sirenOsc.start();

    initialized = true;
    nextNoteTime = ctx.currentTime + 0.05;
    radioTimer = setInterval(scheduleRadio, 60);
  }

  function setMuted(m) {
    muted = m;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.04);
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  function setRadioActive(active) {
    radioActive = active;
    if (radioGain && ctx) {
      const target = active && STATIONS[currentStation].genre !== 'off' ? 0.24 : 0.0;
      radioGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
    }
  }

  function cycleStation() {
    currentStation = (currentStation + 1) % STATIONS.length;
    stepIndex = 0;
    setRadioActive(radioActive);
    playClick();
    return STATIONS[currentStation];
  }

  function getStation() {
    return STATIONS[currentStation];
  }

  function scheduleRadio() {
    if (!initialized || !ctx || muted || !radioActive) return;
    const st = STATIONS[currentStation];
    if (st.genre === 'off') return;

    const secondsPer16th = (60 / st.bpm) / 4;
    while (nextNoteTime < ctx.currentTime + 0.18) {
      playRadioStep(st.genre, stepIndex, nextNoteTime);
      nextNoteTime += secondsPer16th;
      stepIndex = (stepIndex + 1) % 32;
    }
  }

  function playRadioStep(genre, step, t) {
    if (genre === 'synthwave') {
      // Driving 80s Miami Vice synth bass + neon arp + gated snare
      const bassNotes = [55, 55, 65.41, 55, 73.42, 73.42, 65.41, 49];
      const bassFreq = bassNotes[Math.floor(step / 4) % bassNotes.length];
      if (step % 2 === 0) {
        tone(bassFreq, t, 0.11, 'sawtooth', 0.26, radioGain, 380);
      }
      const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
      tone(arp[step % arp.length] * (step >= 16 ? 1.122 : 1), t, 0.09, 'triangle', 0.12, radioGain, 1800);
      if (step % 4 === 0) kick(t, 0.32, radioGain);
      if (step % 8 === 4) snare(t, 0.18, radioGain);
    } else if (genre === 'hiphop') {
      // 305 Miami trap 808 groove
      const subNotes = [46.25, 46.25, 55, 41.2];
      const sub = subNotes[Math.floor(step / 8) % subNotes.length];
      if (step % 8 === 0 || step % 8 === 3) {
        kick(t, 0.36, radioGain);
        tone(sub, t, 0.32, 'sine', 0.34, radioGain, 220);
      }
      if (step % 8 === 4) snare(t, 0.22, radioGain);
      if (step % 2 === 0 || step % 16 === 15) hat(t, 0.08, radioGain);
      if (step % 8 === 0 || step % 8 === 6) {
        const chord = step < 16 ? [277.18, 329.63] : [246.94, 311.13];
        chord.forEach(f => tone(f, t, 0.25, 'triangle', 0.09, radioGain, 1100));
      }
    } else if (genre === 'tropical') {
      // Leonida sunset beach vibes
      const chords = [
        [261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0],
        [246.94, 293.66, 392.0],
        [220.0, 261.63, 329.63]
      ];
      const c = chords[Math.floor(step / 8) % chords.length];
      if (step % 4 === 2) {
        c.forEach(f => tone(f, t, 0.16, 'sine', 0.11, radioGain, 1600));
      }
      if (step % 8 === 0 || step % 8 === 6) {
        tone(c[0] / 2, t, 0.22, 'triangle', 0.22, radioGain, 320);
      }
      if (step % 4 === 0) kick(t, 0.24, radioGain);
      if (step % 2 === 1) hat(t, 0.05, radioGain);
    }
  }

  function tone(freq, t, dur, type, vol, dest, cutoff) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    if (cutoff) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff;
      osc.connect(f);
      f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  function kick(t, vol, dest) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  function noiseBurst(t, dur, vol, dest, filterFreq, filterType) {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const f = ctx.createBiquadFilter();
    f.type = filterType || 'highpass';
    f.frequency.value = filterFreq || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function snare(t, vol, dest) {
    noiseBurst(t, 0.12, vol, dest, 1400, 'bandpass');
  }

  function hat(t, vol, dest) {
    noiseBurst(t, 0.04, vol, dest, 6500, 'highpass');
  }

  function updateContinuous(speedRatio, inVehicle, sirenIntensity, timeSec) {
    if (!initialized || !ctx) return;
    const now = ctx.currentTime;
    if (inVehicle && !muted) {
      const targetFreq = 48 + Math.min(1.4, speedRatio) * 125;
      engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      engineGain.gain.setTargetAtTime(0.08 + Math.min(1, speedRatio) * 0.09, now, 0.08);
    } else {
      engineGain.gain.setTargetAtTime(0.0, now, 0.08);
    }

    if (sirenIntensity > 0.05 && !muted) {
      const wail = 620 + Math.sin(timeSec * 5.2) * 230;
      sirenOsc.frequency.setTargetAtTime(wail, now, 0.05);
      sirenGain.gain.setTargetAtTime(Math.min(0.11, sirenIntensity * 0.11), now, 0.08);
    } else {
      sirenGain.gain.setTargetAtTime(0.0, now, 0.08);
    }
  }

  function playShot(weaponId) {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    if (weaponId === 0) {
      // Melee swoosh
      noiseBurst(t, 0.08, 0.16, sfxGain, 500, 'bandpass');
    } else if (weaponId === 1) {
      // Pistol
      noiseBurst(t, 0.11, 0.28, sfxGain, 900, 'bandpass');
      kick(t, 0.25, sfxGain);
    } else if (weaponId === 2) {
      // SMG
      noiseBurst(t, 0.07, 0.22, sfxGain, 1500, 'bandpass');
      tone(190, t, 0.05, 'square', 0.12, sfxGain, 900);
    } else if (weaponId === 3) {
      // Shotgun
      noiseBurst(t, 0.22, 0.42, sfxGain, 620, 'lowpass');
      kick(t, 0.4, sfxGain);
    } else {
      // RPG launch
      noiseBurst(t, 0.35, 0.32, sfxGain, 450, 'bandpass');
      tone(120, t, 0.3, 'sawtooth', 0.2, sfxGain, 400);
    }
  }

  function playExplosion() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    noiseBurst(t, 0.65, 0.55, sfxGain, 320, 'lowpass');
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.exponentialRampToValueAtTime(22, t + 0.55);
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.62);
  }

  function playHorn() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    tone(330, t, 0.24, 'sawtooth', 0.14, sfxGain, 1200);
    tone(415, t, 0.24, 'sawtooth', 0.14, sfxGain, 1200);
  }

  function playCrash(intensity) {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    const vol = Math.min(0.4, 0.12 + intensity * 0.25);
    noiseBurst(t, 0.16, vol, sfxGain, 550, 'lowpass');
  }

  function playCash() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    tone(660, t, 0.1, 'triangle', 0.2, sfxGain);
    tone(990, t + 0.08, 0.16, 'triangle', 0.22, sfxGain);
  }

  function playClick() {
    if (!initialized || !ctx || muted) return;
    tone(520, ctx.currentTime, 0.04, 'sine', 0.12, sfxGain);
  }

  function playMissionPassed() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
    notes.forEach((f, i) => {
      tone(f, t + i * 0.11, 0.42, 'triangle', 0.22, sfxGain, 2400);
    });
  }

  function playWasted() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 1.1);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 260;
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
    osc.connect(f);
    f.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 1.2);
  }

  return {
    init,
    toggleMute,
    setMuted,
    isMuted,
    setRadioActive,
    cycleStation,
    getStation,
    updateContinuous,
    playShot,
    playExplosion,
    playHorn,
    playCrash,
    playCash,
    playClick,
    playMissionPassed,
    playWasted
  };
})();
