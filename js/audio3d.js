// Next-Gen Procedural 3D Audio Engine — V10 Supercar / V8 Muscle / Bike / Helicopter Engines, Turbo BOV, Radio, C4, Sniper, Rain/Thunder, Surf & Police Scanner

export class AudioEngine3D {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.radioGain = null;
    this.sfxGain = null;
    this.initialized = false;
    this.muted = false;

    this.stations = [
      { id: 0, name: 'FLASHBACK 86.5 FM', genre: 'synthwave', bpm: 118 },
      { id: 1, name: '305 HEAT FM', genre: 'hiphop', bpm: 94 },
      { id: 2, name: 'LEONIDA SUNSET', genre: 'tropical', bpm: 106 },
      { id: 3, name: 'RADIO OFF', genre: 'off', bpm: 0 }
    ];
    this.currentStation = 0;
    this.radioActive = false;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.56;
    this.master.connect(this.ctx.destination);

    this.radioGain = this.ctx.createGain();
    this.radioGain.gain.value = 0.0;
    this.radioGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.72;
    this.sfxGain.connect(this.master);

    // Dual-oscillator rich engine (fundamental + harmonic for V8/V10 feel)
    this.engOsc1 = this.ctx.createOscillator();
    this.engOsc2 = this.ctx.createOscillator();
    this.engOsc1.type = 'sawtooth';
    this.engOsc2.type = 'triangle';
    this.engFilter = this.ctx.createBiquadFilter();
    this.engFilter.type = 'lowpass';
    this.engFilter.frequency.value = 260;
    this.engGain = this.ctx.createGain();
    this.engGain.gain.value = 0;
    this.engOsc1.connect(this.engFilter);
    this.engOsc2.connect(this.engFilter);
    this.engFilter.connect(this.engGain);
    this.engGain.connect(this.sfxGain);
    this.engOsc1.start();
    this.engOsc2.start();

    // Helicopter rotor chop
    this.heliOsc = this.ctx.createOscillator();
    this.heliOsc.type = 'triangle';
    this.heliFilter = this.ctx.createBiquadFilter();
    this.heliFilter.type = 'lowpass';
    this.heliFilter.frequency.value = 95;
    this.heliGain = this.ctx.createGain();
    this.heliGain.gain.value = 0;
    this.heliOsc.connect(this.heliFilter);
    this.heliFilter.connect(this.heliGain);
    this.heliGain.connect(this.sfxGain);
    this.heliOsc.start();

    // Police siren
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'triangle';
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;
    this.sirenOsc.connect(this.sirenGain);
    this.sirenGain.connect(this.sfxGain);
    this.sirenOsc.start();

    // Ambient looping noise buses
    this.screechGain = this._loopNoise('bandpass', 2400, 7.5);
    this.rainGain = this._loopNoise('bandpass', 1650, 0.8);
    this.surfGain = this._loopNoise('lowpass', 360, 0.7);

    this.initialized = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    setInterval(() => this._scheduleRadio(), 60);
  }

  _loopNoise(type, freq, q) {
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const flt = this.ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = freq;
    flt.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start();
    return g;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.56, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  setRadioActive(active) {
    this.radioActive = active;
    if (this.radioGain && this.ctx) {
      const target = active && this.stations[this.currentStation].genre !== 'off' ? 0.24 : 0;
      this.radioGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  cycleStation() {
    this.currentStation = (this.currentStation + 1) % this.stations.length;
    this.stepIndex = 0;
    this.setRadioActive(this.radioActive);
    this.playClick();
    return this.stations[this.currentStation];
  }

  getStation() { return this.stations[this.currentStation]; }

  _scheduleRadio() {
    if (!this.initialized || !this.ctx || this.muted || !this.radioActive) return;
    const st = this.stations[this.currentStation];
    if (st.genre === 'off') return;
    const sec16 = (60 / st.bpm) / 4;
    while (this.nextNoteTime < this.ctx.currentTime + 0.18) {
      this._playRadioStep(st.genre, this.stepIndex, this.nextNoteTime);
      this.nextNoteTime += sec16;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _playRadioStep(genre, step, t) {
    if (genre === 'synthwave') {
      const bass = [55, 55, 65.41, 55, 73.42, 73.42, 65.41, 49];
      if (step % 2 === 0) this._tone(bass[Math.floor(step / 4) % 8], t, 0.11, 'sawtooth', 0.25, this.radioGain, 380);
      const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
      this._tone(arp[step % 8] * (step >= 16 ? 1.122 : 1), t, 0.09, 'triangle', 0.12, this.radioGain, 1800);
      if (step % 4 === 0) this._kick(t, 0.32, this.radioGain);
      if (step % 8 === 4) this._noise(t, 0.12, 0.18, this.radioGain, 1400, 'bandpass');
    } else if (genre === 'hiphop') {
      const sub = [46.25, 46.25, 55, 41.2][Math.floor(step / 8) % 4];
      if (step % 8 === 0 || step % 8 === 3) {
        this._kick(t, 0.35, this.radioGain);
        this._tone(sub, t, 0.32, 'sine', 0.34, this.radioGain, 220);
      }
      if (step % 8 === 4) this._noise(t, 0.12, 0.22, this.radioGain, 1400, 'bandpass');
      if (step % 2 === 0 || step % 16 === 15) this._noise(t, 0.04, 0.07, this.radioGain, 6500, 'highpass');
    } else if (genre === 'tropical') {
      const chords = [[261.63, 329.63, 392], [293.66, 349.23, 440], [246.94, 293.66, 392], [220, 261.63, 329.63]];
      const c = chords[Math.floor(step / 8) % 4];
      if (step % 4 === 2) c.forEach(f => this._tone(f, t, 0.16, 'sine', 0.11, this.radioGain, 1600));
      if (step % 8 === 0 || step % 8 === 6) this._tone(c[0] / 2, t, 0.22, 'triangle', 0.22, this.radioGain, 320);
      if (step % 4 === 0) this._kick(t, 0.24, this.radioGain);
    }
  }

  _tone(freq, t, dur, type, vol, dest, cutoff) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    if (cutoff) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff;
      osc.connect(f); f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(dest);
    osc.start(t); osc.stop(t + dur + 0.01);
  }

  _kick(t, vol, dest) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + 0.15);
  }

  _noise(t, dur, vol, dest, freq, type) {
    const size = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = type || 'highpass';
    f.frequency.value = freq || 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t);
  }

  updateContinuous({ rpm = 0.2, engineStyle = 'v10', inVehicle = false, inHeli = false, siren = 0, drift = 0, rain = 0, surf = 0, timeSec = 0 }) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (inVehicle && !inHeli && !this.muted) {
      const base = engineStyle === 'v8' ? 42 : engineStyle === 'bike' ? 74 : 56;
      const mult = engineStyle === 'v8' ? 1.5 : engineStyle === 'bike' ? 2.0 : 1.8;
      const f1 = base + rpm * (engineStyle === 'bike' ? 175 : 135);
      this.engOsc1.frequency.setTargetAtTime(f1, now, 0.045);
      this.engOsc2.frequency.setTargetAtTime(f1 * mult, now, 0.045);
      this.engFilter.frequency.setTargetAtTime(220 + rpm * 720, now, 0.05);
      this.engGain.gain.setTargetAtTime(0.08 + rpm * 0.11, now, 0.06);
    } else {
      this.engGain.gain.setTargetAtTime(0, now, 0.08);
    }

    if (inHeli && !this.muted) {
      const chop = 17 + Math.sin(timeSec * 36) * 4.5 + rpm * 9;
      this.heliOsc.frequency.setTargetAtTime(chop, now, 0.04);
      this.heliGain.gain.setTargetAtTime(0.2, now, 0.1);
    } else {
      this.heliGain.gain.setTargetAtTime(0, now, 0.1);
    }

    if (siren > 0.05 && !this.muted) {
      this.sirenOsc.frequency.setTargetAtTime(620 + Math.sin(timeSec * 5.4) * 235, now, 0.05);
      this.sirenGain.gain.setTargetAtTime(Math.min(0.11, siren * 0.11), now, 0.08);
    } else {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
    }

    this.screechGain.gain.setTargetAtTime(!this.muted && drift > 0.05 ? Math.min(0.13, drift * 0.13) : 0, now, 0.05);
    this.rainGain.gain.setTargetAtTime(!this.muted ? rain * 0.085 : 0, now, 0.25);
    const wave = 0.55 + Math.sin(timeSec * 0.75) * 0.45;
    this.surfGain.gain.setTargetAtTime(!this.muted ? surf * wave * 0.11 : 0, now, 0.2);
  }

  playTurboShift() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Audible turbo blow-off valve flutter (pssshh!)
    this._noise(t, 0.16, 0.16, this.sfxGain, 3200, 'bandpass');
  }

  playShot(weaponId) {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (weaponId === 0) this._noise(t, 0.08, 0.16, this.sfxGain, 500, 'bandpass');
    else if (weaponId === 1) { this._noise(t, 0.11, 0.28, this.sfxGain, 900, 'bandpass'); this._kick(t, 0.24, this.sfxGain); }
    else if (weaponId === 2) { this._noise(t, 0.07, 0.22, this.sfxGain, 1500, 'bandpass'); this._tone(190, t, 0.05, 'square', 0.12, this.sfxGain, 900); }
    else if (weaponId === 3) { this._noise(t, 0.22, 0.42, this.sfxGain, 620, 'lowpass'); this._kick(t, 0.4, this.sfxGain); }
    else if (weaponId === 4) { // Heavy Sniper crack!
      this._noise(t, 0.28, 0.48, this.sfxGain, 1900, 'bandpass');
      this._kick(t, 0.46, this.sfxGain);
    } else if (weaponId === 5) { // C4 plant beep
      this._tone(1680, t, 0.07, 'sine', 0.18, this.sfxGain);
      this._tone(2100, t + 0.09, 0.07, 'sine', 0.18, this.sfxGain);
    } else { // RPG launch
      this._noise(t, 0.35, 0.34, this.sfxGain, 450, 'bandpass');
      this._tone(120, t, 0.3, 'sawtooth', 0.2, this.sfxGain, 400);
    }
  }

  playExplosion() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.68, 0.56, this.sfxGain, 320, 'lowpass');
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, t);
    osc.frequency.exponentialRampToValueAtTime(22, t + 0.58);
    g.gain.setValueAtTime(0.56, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(t); osc.stop(t + 0.64);
  }

  playThunder() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._noise(t, 1.4, 0.35, this.sfxGain, 180, 'lowpass');
    this._tone(52, t, 1.1, 'sawtooth', 0.18, this.sfxGain, 110);
  }

  playPoliceScanner() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.08, 0.16, this.sfxGain, 2600, 'bandpass');
    this._tone(1180, t + 0.06, 0.09, 'sine', 0.14, this.sfxGain);
    this._tone(880, t + 0.16, 0.11, 'sine', 0.14, this.sfxGain);
    this._noise(t + 0.3, 0.12, 0.12, this.sfxGain, 2200, 'bandpass');
  }

  playTirePop() {
    if (!this.initialized || !this.ctx || this.muted) return;
    this._noise(this.ctx.currentTime, 0.18, 0.45, this.sfxGain, 1400, 'bandpass');
    this._kick(this.ctx.currentTime, 0.32, this.sfxGain);
  }

  playHorn() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone(330, t, 0.24, 'sawtooth', 0.14, this.sfxGain, 1200);
    this._tone(415, t, 0.24, 'sawtooth', 0.14, this.sfxGain, 1200);
  }

  playCrash(intensity) {
    if (!this.initialized || !this.ctx || this.muted) return;
    this._noise(this.ctx.currentTime, 0.16, Math.min(0.42, 0.12 + intensity * 0.26), this.sfxGain, 550, 'lowpass');
  }

  playCash() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone(660, t, 0.1, 'triangle', 0.2, this.sfxGain);
    this._tone(990, t + 0.08, 0.16, 'triangle', 0.22, this.sfxGain);
  }

  playClick() {
    if (!this.initialized || !this.ctx || this.muted) return;
    this._tone(520, this.ctx.currentTime, 0.04, 'sine', 0.12, this.sfxGain);
  }

  playMissionPassed() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => this._tone(f, t + i * 0.11, 0.42, 'triangle', 0.22, this.sfxGain, 2400));
  }

  playWasted() {
    if (!this.initialized || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 1.1);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 260;
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
    osc.connect(f); f.connect(g); g.connect(this.sfxGain);
    osc.start(t); osc.stop(t + 1.2);
  }
}
