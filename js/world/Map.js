import { GameData } from '../data/GameData.js';

export class GameMap {
    constructor() {
        this.tileSize = 64;
        this.gardenBounds = { x: 200, y: 200, w: 600, h: 600 };
        this.shopBounds = { x: 1800, y: 300, w: 400, h: 400 };
        this.marketBounds = { x: 1800, y: 1300, w: 400, h: 400 };
        
        this.plots = [];
        for (let x = 250; x <= 650; x += this.tileSize + 16) {
            for (let y = 250; y <= 650; y += this.tileSize + 16) {
                this.plots.push({ x, y, size: this.tileSize, planted: false, wetness: 0 });
            }
        }
        
        this.textures = {};
        try {
            this.textures = {
                grass: this.generateTexture('#27ae60', '#2ecc71', 0.1),
                stone: this.generateTexture('#7f8c8d', '#95a5a6', 0.3),
                wood: this.generateWoodTexture('#c0392b', '#d35400')
            };
        } catch (e) {
            console.error("Texture generation failed, using fallback colors:", e);
            this.textures = { grass: '#27ae60', stone: '#7f8c8d', wood: '#c0392b' };
        }
    }

    generateTexture(baseColor, accentColor, density) {
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseColor; ctx.fillRect(0,0,64,64);
        ctx.fillStyle = accentColor;
        for(let i=0; i<64*64*density; i++) {
            ctx.fillRect(Math.random()*64, Math.random()*64, 2, 2);
        }
        const pattern = ctx.createPattern(c, 'repeat');
        return pattern || baseColor;
    }

    generateWoodTexture(baseColor, accentColor) {
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseColor; ctx.fillRect(0,0,64,64);
        ctx.fillStyle = accentColor;
        for(let y=0; y<64; y+=8) {
            ctx.fillRect(0, y, 64, 2);
            for(let x=0; x<64; x+=16) {
                if(Math.random()>0.5) ctx.fillRect(x, y-2, 2, 6);
            }
        }
        const pattern = ctx.createPattern(c, 'repeat');
        return pattern || baseColor;
    }

    draw(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);

        // 1. Base Layer (Safe Color)
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(camera.x, camera.y, camera.width, camera.height);

        // 2. Tiled Grass
        ctx.fillStyle = this.textures.grass;
        ctx.fillRect(0, 0, 3000, 3000);

        // 3. Roads
        ctx.fillStyle = this.textures.stone;
        ctx.fillRect(800, 450, 1000, 100);
        ctx.fillRect(800, 1450, 1000, 100);
        ctx.fillRect(800, 450, 100, 1100);

        // 4. Garden
        ctx.fillStyle = '#8d6e63';
        ctx.fillRect(this.gardenBounds.x, this.gardenBounds.y, this.gardenBounds.w, this.gardenBounds.h);

        // 5. Plots
        this.plots.forEach(plot => {
            ctx.fillStyle = '#4e342e'; 
            ctx.fillRect(plot.x+2, plot.y+2, plot.size, plot.size);
            ctx.fillStyle = plot.wetness > 0 ? '#3e2723' : '#6d4c41';
            ctx.fillRect(plot.x, plot.y, plot.size, plot.size);
        });

        // 6. Buildings
        this.drawBuilding(ctx, this.shopBounds, this.textures.wood, '#c0392b', '🏪 SHOP');
        this.drawBuilding(ctx, this.marketBounds, this.textures.stone, '#34495e', '⚖️ MARKET');

        ctx.restore();
    }

    drawBuilding(ctx, bounds, wallTex, roofColor, title) {
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(bounds.x, bounds.y + bounds.h - 20, bounds.w, 60);
        ctx.fillStyle = wallTex;
        ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
        ctx.fillStyle = roofColor;
        ctx.beginPath();
        ctx.moveTo(bounds.x - 20, bounds.y + 100);
        ctx.lineTo(bounds.x + bounds.w/2, bounds.y - 50);
        ctx.lineTo(bounds.x + bounds.w + 20, bounds.y + 100);
        ctx.fill();
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(bounds.x + bounds.w/2 - 100, bounds.y + bounds.h - 150, 200, 40);
        ctx.fillStyle = '#000';
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(title, bounds.x + bounds.w/2, bounds.y + bounds.h - 122);
    }
}
