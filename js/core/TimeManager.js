import { signalBus } from './SignalBus.js';

/**
 * TimeManager: Mengelola waktu dalam game dan men-trigger tick simulasi.
 * Konversi dari TimeManager.cs.
 */
export class TimeManager {
    constructor() {
        this.timeScale = 1.0;
        this.hoursPerRealSecond = 0.5; // Dipercepat untuk testing
        this.elapsedHours = 0.0;
        this.accumulatedHours = 0.0;
        this.lastTimestamp = 0;
    }

    get currentDay() { return Math.floor(this.elapsedHours / 24) + 1; }
    get hourOfDay() { return this.elapsedHours % 24; }
    
    start() {
        this.lastTimestamp = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    loop(timestamp) {
        const delta = (timestamp - this.lastTimestamp) / 1000; // detik
        this.lastTimestamp = timestamp;

        const deltaHours = delta * this.hoursPerRealSecond * this.timeScale;
        this.elapsedHours += deltaHours;
        this.accumulatedHours += deltaHours;

        // Emit tick setiap 1 jam game
        while (this.accumulatedHours >= 1.0) {
            this.accumulatedHours -= 1.0;
            signalBus.emit('SimulationTick', 1.0);
        }

        signalBus.emit('TimeUpdated', {
            day: this.currentDay,
            hour: this.hourOfDay,
            totalHours: this.elapsedHours
        });

        requestAnimationFrame(this.loop.bind(this));
    }

    formatTime() {
        const hours = Math.floor(this.hourOfDay);
        const minutes = Math.floor((this.hourOfDay % 1) * 60);
        return `Hari ${this.currentDay}, ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
}
