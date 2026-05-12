import { input } from '../core/Input.js';

export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 40;
        this.speed = 350;
        this.color = '#3498db';
        this.facing = 0;
        this.walkTimer = 0;
        this.isMoving = false;
        
        // Pivot is bottom center
        this.pivotX = 0.5;
        this.pivotY = 1.0;
    }

    // Get sorting Y (the feet)
    get sortY() { return this.y; }

    update(dt) {
        let dx = 0, dy = 0;
        this.isMoving = false;
        
        if (input.isDown('w') || input.isDown('arrowup')) { dy -= 1; this.facing = 3; this.isMoving = true; }
        if (input.isDown('s') || input.isDown('arrowdown')) { dy += 1; this.facing = 0; this.isMoving = true; }
        if (input.isDown('a') || input.isDown('arrowleft')) { dx -= 1; this.facing = 1; this.isMoving = true; }
        if (input.isDown('d') || input.isDown('arrowright')) { dx += 1; this.facing = 2; this.isMoving = true; }

        if (this.isMoving) {
            this.walkTimer += dt * 12;
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length; dy /= length;
            this.x += dx * this.speed * dt;
            this.y += dy * this.speed * dt;
        } else {
            this.walkTimer += dt * 3; // Breathing idle
        }

        this.x = Math.max(20, Math.min(2980, this.x));
        this.y = Math.max(20, Math.min(2980, this.y));
    }

    draw(ctx, camera) {
        const sx = this.x - camera.x;
        const sy = this.y - camera.y;

        // 1. Drop Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 25, 8, 0, 0, Math.PI*2);
        ctx.fill();

        // 2. Squash & Stretch Animation
        // Moving: horizontal squash, vertical stretch. Idle: breathing stretch.
        let stretchX = 1.0, stretchY = 1.0;
        if (this.isMoving) {
            stretchX = 1.0 + Math.sin(this.walkTimer) * 0.1;
            stretchY = 1.0 - Math.sin(this.walkTimer) * 0.1;
        } else {
            stretchY = 1.0 + Math.sin(this.walkTimer) * 0.05;
        }

        ctx.save();
        ctx.translate(sx, sy); // Translate to feet (pivot)
        ctx.scale(stretchX, stretchY);

        // Body (centered on horizontal, bottom at 0)
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size/2, -this.size, this.size, this.size);
        
        // Hat
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(-this.size/2 - 5, -this.size - 5, this.size + 10, 8);
        ctx.fillRect(-this.size/4, -this.size - 12, this.size/2, 8);

        // Face
        ctx.fillStyle = '#ffccaa';
        if (this.facing === 0) { // Down
            ctx.fillRect(-12, -30, 24, 18);
            ctx.fillStyle = '#000';
            ctx.fillRect(-8, -25, 4, 4); ctx.fillRect(4, -25, 4, 4);
        } else if (this.facing === 1) { // Left
            ctx.fillRect(-16, -30, 16, 18);
            ctx.fillStyle = '#000'; ctx.fillRect(-12, -25, 4, 4);
        } else if (this.facing === 2) { // Right
            ctx.fillRect(0, -30, 16, 18);
            ctx.fillStyle = '#000'; ctx.fillRect(8, -25, 4, 4);
        } else { // Up
            ctx.fillStyle = '#2980b9';
            ctx.fillRect(-12, -30, 24, 18);
        }

        ctx.restore();
    }
}
