// Procedural Web Audio Engine — Radio, Engine, Sirens, Tire Screech, Rain/Thunder, Ocean Surf, Police Scanner & SFX
window.GTA6 = window.GTA6 || {};

GTA6.Audio = (function () {
  let ctx = null;
  let masterGain = null;
  let radioGain = null;
  let sfxGain = null;
  let engineOsc = null;
  let engineGain = null;
  let heliOsc = null;
  let heliGain = null;
  let sirenOsc = null;
  let sirenGain = null;
  let screechGain = null;
  let rainGain = null;
  let surfGain = null;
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

  function createLoopingNoise(filterType, freq, q) {
    const bufLen = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    if (q) filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = 0.0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start();
    return { src, filter, gain };
  }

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

    // Engine hum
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

    // Helicopter rotor chop
    heliOsc = ctx.createOscillator();
    heliOsc.type = 'triangle';
    heliOsc.frequency.value = 24;
    const heliFilter = ctx.createBiquadFilter();
    heliFilter.type = 'lowpass';
    heliFilter.frequency.value = 95;
    heliGain = ctx.createGain();
    heliGain.gain.value = 0.0;
    heliOsc.connect(heliFilter);
    heliFilter.connect(heliGain);
    heliGain.connect(sfxGain);
    heliOsc.start();

    // Police siren
    sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'triangle';
    sirenOsc.frequency.value = 640;
    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0.0;
    sirenOsc.connect(sirenGain);
    sirenGain.connect(sfxGain);
    sirenOsc.start();

    // Continuous Ambient Channels: Tire Screech, Tropical Rain, Ocean Surf
    screechGain = createLoopingNoise('bandpass', 2400, 7.5).gain;
    rainGain = createLoopingNoise('bandpass', 1650, 0.8).gain;
    surfGain = createLoopingNoise('lowpass', 360, 0.7).gain;

    initialized = true;
    nextNoteTime = ctx.currentTime + 0.05;
    setInterval(scheduleRadio, 60);
  }

  function setMuted(m) {
    muted = m;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.04);
    }
    return muted;
  }

  function toggleMute() { return setMuted(!muted); }
  function isMuted() { return muted; }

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

  function getStation() { return STATIONS[currentStation]; }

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
      const bassNotes = [55, 55, 65.41, 55, 73.42, 73.42, 65.41, 49];
      const bassFreq = bassNotes[Math.floor(step / 4) % bassNotes.length];
      if (step % 2 === 0) tone(bassFreq, t, 0.11, 'sawtooth', 0.26, radioGain, 380);
      const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
      tone(arp[step % arp.length] * (step >= 16 ? 1.122 : 1), t, 0.09, 'triangle', 0.12, radioGain, 1800);
      if (step % 4 === 0) kick(t, 0.32, radioGain);
      if (step % 8 === 4) snare(t, 0.18, radioGain);
    } else if (genre === 'hiphop') {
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
      const chords = [
        [261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0],
        [246.94, 293.66, 392.0],
        [220.0, 261.63, 329.63]
      ];
      const c = chords[Math.floor(step / 8) % chords.length];
      if (step % 4 === 2) c.forEach(f => tone(f, t, 0.16, 'sine', 0.11, radioGain, 1600));
      if (step % 8 === 0 || step % 8 === 6) tone(c[0] / 2, t, 0.22, 'triangle', 0.22, radioGain, 320);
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

  function snare(t, vol, dest) { noiseBurst(t, 0.12, vol, dest, 1400, 'bandpass'); }
  function hat(t, vol, dest) { noiseBurst(t, 0.04, vol, dest, 6500, 'highpass'); }

  function updateContinuous(opts) {
    if (!initialized || !ctx) return;
    const now = ctx.currentTime;
    const {
      speedRatio = 0,
      inVehicle = false,
      inHeli = false,
      sirenIntensity = 0,
      driftIntensity = 0,
      rainIntensity = 0,
      surfIntensity = 0,
      timeSec = 0
    } = opts || {};

    if (inVehicle && !inHeli && !muted) {
      const targetFreq = 48 + Math.min(1.5, speedRatio) * 130;
      engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      engineGain.gain.setTargetAtTime(0.08 + Math.min(1, speedRatio) * 0.09, now, 0.08);
    } else {
      engineGain.gain.setTargetAtTime(0.0, now, 0.08);
    }

    if (inHeli && !muted) {
      const chop = 18 + Math.sin(timeSec * 36) * 4 + speedRatio * 8;
      heliOsc.frequency.setTargetAtTime(chop, now, 0.04);
      heliGain.gain.setTargetAtTime(0.18, now, 0.1);
    } else {
      heliGain.gain.setTargetAtTime(0.0, now, 0.1);
    }

    if (sirenIntensity > 0.05 && !muted) {
      const wail = 620 + Math.sin(timeSec * 5.2) * 230;
      sirenOsc.frequency.setTargetAtTime(wail, now, 0.05);
      sirenGain.gain.setTargetAtTime(Math.min(0.11, sirenIntensity * 0.11), now, 0.08);
    } else {
      sirenGain.gain.setTargetAtTime(0.0, now, 0.08);
    }

    // Tire screech during drifts
    const targetScreech = !muted && driftIntensity > 0.05 ? Math.min(0.13, driftIntensity * 0.13) : 0;
    screechGain.gain.setTargetAtTime(targetScreech, now, 0.05);

    // Tropical Rain Ambience
    const targetRain = !muted ? rainIntensity * 0.085 : 0;
    rainGain.gain.setTargetAtTime(targetRain, now, 0.25);

    // Ocean Surf Swell along Vice Beach
    const surfWave = 0.55 + Math.sin(timeSec * 0.75) * 0.45;
    const targetSurf = !muted ? surfIntensity * surfWave * 0.11 : 0;
    surfGain.gain.setTargetAtTime(targetSurf, now, 0.2);
  }

  function playShot(weaponId) {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    if (weaponId === 0) {
      noiseBurst(t, 0.08, 0.16, sfxGain, 500, 'bandpass');
    } else if (weaponId === 1) {
      noiseBurst(t, 0.11, 0.28, sfxGain, 900, 'bandpass');
      kick(t, 0.25, sfxGain);
    } else if (weaponId === 2) {
      noiseBurst(t, 0.07, 0.22, sfxGain, 1500, 'bandpass');
      tone(190, t, 0.05, 'square', 0.12, sfxGain, 900);
    } else if (weaponId === 3) {
      noiseBurst(t, 0.22, 0.42, sfxGain, 620, 'lowpass');
      kick(t, 0.4, sfxGain);
    } else {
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

  function playThunder() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    noiseBurst(t, 1.4, 0.35, sfxGain, 180, 'lowpass');
    tone(52, t, 1.1, 'sawtooth', 0.18, sfxGain, 110);
  }

  function playPoliceScanner() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    // Classic VCPD radio squelch + 2 dispatch tones + static chirp
    noiseBurst(t, 0.08, 0.16, sfxGain, 2600, 'bandpass');
    tone(1180, t + 0.06, 0.09, 'sine', 0.14, sfxGain);
    tone(880, t + 0.16, 0.11, 'sine', 0.14, sfxGain);
    noiseBurst(t + 0.3, 0.12, 0.12, sfxGain, 2200, 'bandpass');
  }

  function playTirePop() {
    if (!initialized || !ctx || muted) return;
    const t = ctx.currentTime;
    noiseBurst(t, 0.18, 0.45, sfxGain, 1400, 'bandpass');
    kick(t, 0.32, sfxGain);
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
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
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
    playThunder,
    playPoliceScanner,
    playTirePop,
    playHorn,
    playCrash,
    playCash,
    playClick,
    playMissionPassed,
    playWasted
  };
})();
