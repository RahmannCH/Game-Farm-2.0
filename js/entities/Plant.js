import { GameData } from '../data/GameData.js';

export class Plant {
    constructor(plotId, cropType, x, y) {
        this.plotId = plotId;
        this.cropType = cropType;
        this.data = GameData.crops[cropType];
        this.x = x;
        this.y = y;
        this.progress = 0;
        this.stage = 0;
        this.isHarvestable = false;
        this.swayOffset = Math.random() * Math.PI * 2;
    }

    get sortY() { return this.y; }

    update(dt, plot) {
        if (this.isHarvestable) return;

        // Seasons logic: Grows 2x faster in its preferred season, 0.5x in others
        const currentSeason = GameData.seasons[GameData.currentSeasonIndex];
        const seasonMult = (this.data.season === currentSeason) ? 2.0 : 0.5;

        if (plot.wetness > 0) {
            this.progress += (dt / (this.data.growthTimeMs / 1000)) * seasonMult;
            plot.wetness -= dt * 0.08;
            if (plot.wetness < 0) plot.wetness = 0;
        }

        if (this.progress >= 1) { this.stage = 3; this.isHarvestable = true; }
        else if (this.progress >= 0.66) this.stage = 2;
        else if (this.progress >= 0.33) this.stage = 1;
    }

    draw(ctx, camera, time) {
        const sx = this.x - camera.x;
        const sy = this.y - camera.y;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath(); ctx.ellipse(sx, sy, 20, 6, 0, 0, Math.PI*2); ctx.fill();

        const sway = Math.sin(time / 500 + this.swayOffset) * 3;
        
        ctx.save();
        ctx.translate(sx, sy);

        if (this.stage === 0) {
            ctx.fillStyle = '#f1c40f';
            ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else if (this.stage === 1) {
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(-2 + sway, -15, 4, 15);
        } else if (this.stage === 2) {
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(-4 + sway, -30, 8, 30);
            ctx.beginPath(); ctx.arc(sway, -30, 15, 0, Math.PI * 2); ctx.fill();
        } else if (this.stage === 3) {
            ctx.fillStyle = '#1b5e20';
            ctx.fillRect(-6 + sway, -45, 12, 45);
            ctx.beginPath(); ctx.arc(sway, -45, 25, 0, Math.PI * 2); ctx.fill();
            
            // Fruit
            ctx.fillStyle = this.data.color;
            ctx.beginPath(); ctx.arc(-12 + sway, -50, 8, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(12 + sway, -40, 8, 0, Math.PI*2); ctx.fill();
            
            ctx.font = "24px Arial";
            ctx.textAlign = "center";
            ctx.fillText(this.data.icon, sway, -60);
        }
        ctx.restore();
    }
}
