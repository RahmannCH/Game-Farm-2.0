class AudioSynth {
    constructor() { this.ctx = null; this.f = null; this.r = false; this.bgm = null; this.sfxGain = null; this.reverbNode = null; this.reverbGain = null; }
    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.f = this.ctx.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 3000; this.f.connect(this.ctx.destination);
        this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 1.0; this.sfxGain.connect(this.f);
        this.bgmGain = this.ctx.createGain(); this.bgmGain.gain.value = 0; this.bgmGain.connect(this.f);
        this._buildReverb();
        this.r = true; this.amb();
    }
    _buildReverb() {
        const len = this.ctx.sampleRate * 2.5;
        const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const d = buf.getChannelData(ch);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
        }
        this.reverbNode = this.ctx.createConvolver(); this.reverbNode.buffer = buf;
        this.reverbGain = this.ctx.createGain(); this.reverbGain.gain.value = 0;
        this.reverbNode.connect(this.reverbGain); this.reverbGain.connect(this.f);
    }
    setBgmVol(v) { if (this.r) this.bgmGain.gain.setTargetAtTime(v * 0.04, this.ctx.currentTime, 0.3); }
    setSfxVol(v) { if (this.r) this.sfxGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3); }
    amb() {
        if (!this.r) return;
        const o1 = this.ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 261.63; o1.connect(this.bgmGain);
        const o2 = this.ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 329.63; o2.connect(this.bgmGain);
        o1.start(); o2.start(); this.bgm = { o1, o2 }; this.bgmGain.gain.setTargetAtTime(0.04, this.ctx.currentTime, 2);
    }
    setAmb(hr, wea) {
        if (!this.r || !this.bgm) return;
        const night = (hr > 18 || hr < 6);
        this.bgm.o1.frequency.setTargetAtTime(261.63, this.ctx.currentTime, 2);
        this.bgm.o2.frequency.setTargetAtTime(night || wea === 'storm' ? 311.13 : 329.63, this.ctx.currentTime, 2);
        this.bgmGain.gain.setTargetAtTime(night ? 0.02 : 0.04, this.ctx.currentTime, 2);
        if (wea === 'storm') {
            this.f.frequency.setTargetAtTime(350, this.ctx.currentTime, 1.5);
            this.reverbGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 1.5);
        } else if (wea === 'rain') {
            this.f.frequency.setTargetAtTime(800, this.ctx.currentTime, 2);
            this.reverbGain.gain.setTargetAtTime(0, this.ctx.currentTime, 2);
        } else {
            this.f.frequency.setTargetAtTime(3000, this.ctx.currentTime, 2);
            this.reverbGain.gain.setTargetAtTime(0, this.ctx.currentTime, 2);
        }
    }
    stopAmb() { if (this.r && this.bgmGain) this.bgmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 2); }
    p(f, t, d, v, s = 0) {
        if (!this.r) return; const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = t; o.connect(g); g.connect(this.sfxGain);
        const n = this.ctx.currentTime; o.frequency.setValueAtTime(f, n); if (s) o.frequency.exponentialRampToValueAtTime(f + s, n + d);
        g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + 0.02); g.gain.exponentialRampToValueAtTime(0.001, n + d); o.start(n); o.stop(n + d);
        if (this.reverbGain && this.reverbGain.gain.value > 0.1) { const ro = this.ctx.createOscillator(), rg = this.ctx.createGain(); ro.type = t; ro.frequency.setValueAtTime(f, n); rg.gain.setValueAtTime(0, n); rg.gain.linearRampToValueAtTime(v * 0.3, n + 0.02); rg.gain.exponentialRampToValueAtTime(0.001, n + d); ro.connect(rg); rg.connect(this.reverbNode); ro.start(n); ro.stop(n + d); }
    }
    noise(d, v, ft = 1000) {
        if (!this.r) return; const b = (this.ctx.sampleRate * d) | 0, buf = this.ctx.createBuffer(1, b, this.ctx.sampleRate), dat = buf.getChannelData(0);
        for (let i = 0; i < b; i++) dat[i] = Math.random() * 2 - 1; const src = this.ctx.createBufferSource(), g = this.ctx.createGain(), flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass'; flt.frequency.value = ft; src.buffer = buf; src.connect(g); g.connect(flt); flt.connect(this.sfxGain);
        const n = this.ctx.currentTime; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.01, n + d); src.start(n);
    }
    step(type) {
        if (!this.r) return; const n = this.ctx.currentTime;
        if (type === 'asphalt') {
            const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(600, n); o.frequency.exponentialRampToValueAtTime(100, n + 0.05);
            o.connect(g); g.connect(this.sfxGain); g.gain.setValueAtTime(0.01, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.05); o.start(n); o.stop(n + 0.05);
        } else if (type === 'snow') { this.noise(0.1, 0.02, 800); } else {
            const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(100, n); o.frequency.exponentialRampToValueAtTime(40, n + 0.08);
            o.connect(g); g.connect(this.sfxGain); g.gain.setValueAtTime(0.05, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.08); o.start(n); o.stop(n + 0.08);
        }
    }
    btn()       { this.p(800, 'square', 0.05, 0.03); }
    tp()        { this.p(200, 'sine', 0.4, 0.08, 1000); }
    rain()      { this.noise(0.2, 0.008); }
    plant()     { this.noise(0.1, 0.08, 800); this.p(140, 'triangle', 0.2, 0.1); }
    water(vol = 0.02) { this.noise(0.4, vol * 2); this.p(400, 'sine', 0.3, vol, -200); }
    harvest()   { this.p(523, 'square', 0.1, 0.05); setTimeout(() => this.p(659, 'square', 0.12, 0.05), 50); }
    chime()     { this.p(1046, 'sine', 0.4, 0.08, 500); setTimeout(() => this.p(1318, 'sine', 0.4, 0.08, 500), 100); }
    sell()      { this.p(880, 'sine', 0.1, 0.05); setTimeout(() => this.p(1100, 'sine', 0.2, 0.05), 80); }
    err()       { this.p(150, 'sawtooth', 0.3, 0.1, -50); }
    heartbeat() { this.p(60, 'sine', 0.2, 0.1); setTimeout(() => this.p(50, 'sine', 0.2, 0.1), 150); }
    breath()    { this.noise(0.5, 0.01, 500); }
    rooster()   { this.p(600, 'sawtooth', 0.8, 0.05, 400); }
    pop()       { this.p(900, 'sine', 0.1, 0.04, 200); }
    swoosh()    { this.noise(0.3, 0.06, 1000); this.p(100, 'sawtooth', 0.3, 0.1, -50); }
    thunder()   {
        this.noise(1.5, 0.05, 200);
        if (this.reverbNode) {
            const n = this.ctx.currentTime; const bLen = (this.ctx.sampleRate * 1.5) | 0;
            const buf = this.ctx.createBuffer(1, bLen, this.ctx.sampleRate); const dat = buf.getChannelData(0);
            for (let i = 0; i < bLen; i++) dat[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bLen, 1.5);
            const src = this.ctx.createBufferSource(); src.buffer = buf;
            const g = this.ctx.createGain(); g.gain.setValueAtTime(0.12, n); g.gain.exponentialRampToValueAtTime(0.001, n + 1.5);
            src.connect(g); g.connect(this.reverbNode); src.start(n);
        }
    }
    mktAmb(vol = 0.01) { if (Math.random() < 0.1) this.p(300 + Math.random() * 200, 'sine', 0.2, vol); }
    drink()     { this.noise(0.3, 0.04, 600); this.p(300, 'sine', 0.4, 0.06, 200); setTimeout(() => this.p(500, 'sine', 0.3, 0.04), 200); }
    levelUp()   { [0,100,200,300].forEach(ms => setTimeout(() => this.p(523 + ms * 3, 'sine', 0.3, 0.1, 300), ms)); }
    giant()     { this.p(200, 'sine', 1.0, 0.15, 800); this.noise(0.5, 0.08, 400); setTimeout(() => this.chime(), 300); }
    treeshake() { this.noise(0.15, 0.03, 900); this.p(180, 'triangle', 0.2, 0.05); }
}
const synth = new AudioSynth();