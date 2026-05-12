/**
 * Procedural 8-Bit Audio Synthesizer (Pro Edition)
 * Includes BiquadFilterNode for Lo-Fi / Muffled retro feel.
 */
export class AudioSynth {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Lowpass Filter for that comfortable "Lo-Fi" retro sound
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 2500; // Cut off harsh highs
        this.filter.connect(this.ctx.destination);
        
        this.enabled = true;
    }

    playTone(freq, type, duration, vol = 0.1, slide = 0) {
        if (!this.enabled) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.connect(gain);
        gain.connect(this.filter); // Route through filter

        const now = this.ctx.currentTime;
        osc.frequency.setValueAtTime(freq, now);
        if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(freq + slide, now + duration);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.start(now);
        osc.stop(now + duration);
    }

    playNoise(duration, vol = 0.1) {
        if (!this.enabled) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.ctx.createGain();
        noise.connect(gain);
        gain.connect(this.filter);

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        noise.start(now);
    }

    uiClick() { this.playTone(800, 'square', 0.05, 0.03); }
    teleport() { this.playTone(200, 'sine', 0.4, 0.1, 1000); }
    plant() { this.playNoise(0.1, 0.1); this.playTone(150, 'triangle', 0.2, 0.1); }
    harvest() { this.playTone(523.25, 'square', 0.1, 0.05); setTimeout(() => this.playTone(659.25, 'square', 0.15, 0.05), 50); }
    sell() { this.playTone(880, 'sine', 0.1, 0.05); setTimeout(() => this.playTone(1046, 'sine', 0.2, 0.05), 80); }
    water() { this.playNoise(0.3, 0.05); this.playTone(400, 'sine', 0.3, 0.03, -200); }
    faint() { this.playTone(100, 'sawtooth', 1.0, 0.2, -80); }
}

export const synth = new AudioSynth();
