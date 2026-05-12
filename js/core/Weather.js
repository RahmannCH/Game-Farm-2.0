import { synth } from './AudioSynth.js';

export class WeatherSystem {
    constructor() {
        this.isRaining = false;
        this.rainTimer = 0;
        this.raindrops = [];
        this.rainIntensity = 0; // 0 to 1
    }

    update(dt, mapPlots) {
        this.rainTimer -= dt;

        if (this.rainTimer <= 0) {
            // Toggle weather every 60-120 seconds randomly
            this.isRaining = !this.isRaining;
            this.rainTimer = 60 + Math.random() * 60;
            
            if (this.isRaining) {
                // Pre-spawn drops
                for(let i = 0; i < 200; i++) {
                    this.raindrops.push({
                        x: Math.random() * 3000,
                        y: Math.random() * 3000,
                        vx: -50 - Math.random() * 50,
                        vy: 400 + Math.random() * 200
                    });
                }
            } else {
                this.raindrops = [];
            }
        }

        if (this.isRaining) {
            this.rainIntensity = Math.min(1, this.rainIntensity + dt * 0.5);
            
            // Rain automatically waters all plots slowly
            mapPlots.forEach(plot => {
                plot.wetness = Math.min(1.0, plot.wetness + dt * 0.05);
            });

            // Update raindrop physics
            this.raindrops.forEach(drop => {
                drop.x += drop.vx * dt;
                drop.y += drop.vy * dt;
                
                // Reset drop if it hits ground
                if (drop.y > 3000 || drop.x < 0) {
                    drop.y = Math.random() * -100;
                    drop.x = Math.random() * 3000 + 500;
                }
            });

            // Play rain ambient noise randomly
            if (Math.random() < 0.05) {
                synth.playNoise(0.1, 0.02 * this.rainIntensity);
            }
        } else {
            this.rainIntensity = Math.max(0, this.rainIntensity - dt * 0.5);
        }
    }

    draw(ctx, camera) {
        if (this.rainIntensity <= 0) return;

        ctx.save();
        ctx.strokeStyle = `rgba(150, 200, 255, ${0.4 * this.rainIntensity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();

        this.raindrops.forEach(drop => {
            const sx = drop.x - camera.x;
            const sy = drop.y - camera.y;

            if (sx > -100 && sx < camera.width + 100 && sy > -100 && sy < camera.height + 100) {
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx - 5, sy + 20); // Trail length
            }
        });
        
        ctx.stroke();
        
        // Rain overlay tint
        ctx.fillStyle = `rgba(10, 20, 40, ${0.2 * this.rainIntensity})`;
        ctx.fillRect(0, 0, camera.width, camera.height);
        
        ctx.restore();
    }
}
