import { signalBus } from '../core/SignalBus.js';

/**
 * AudioManager: Menangani pemuatan dan pemutaran suara.
 */
export class AudioManager {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        
        // Daftar file suara dari Game 1.0
        this.manifest = {
            'harvest': 'harvest.wav',
            'plant': 'digging-up-the-soil-and-paus6qav.wav',
            'ui_click': 'se_5g4kq4lb7fojfqzk.wav'
        };

        this.loadSounds();
        this.setupListeners();
    }

    async loadSounds() {
        for (const [key, filename] of Object.entries(this.manifest)) {
            const audio = new Audio();
            // Mencoba memuat dari root Game 2.0 karena file ada di sana berdasarkan list_directory sebelumnya
            audio.src = `./${filename}`; 
            audio.preload = 'auto';
            this.sounds[key] = audio;
        }
    }

    play(key, volume = 0.5) {
        if (!this.enabled || !this.sounds[key]) return;
        
        // Clone node agar bisa diputar tumpang tindih (polyphony)
        const sound = this.sounds[key].cloneNode();
        sound.volume = volume;
        sound.play().catch(e => console.warn("Audio play blocked by browser policy:", e));
    }

    setupListeners() {
        signalBus.on('TreeHarvested', () => this.play('harvest'));
        signalBus.on('SeedCountChanged', (val) => {
            // Jika bibit berkurang, berarti menanam
            if (window.game && val < window.game.economy.seedCount + 1) {
                this.play('plant');
            }
        });
        
        // UI Sounds via click listener global
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') {
                this.play('ui_click', 0.2);
            }
        });
    }
}
