export class Engine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.lastTime = performance.now();
        this.camera = { x: 0, y: 0, width: 0, height: 0 };
        this.shake = 0;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        // Integer Scaling Logic
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.camera.width = this.canvas.width;
        this.camera.height = this.canvas.height;
        
        // Ensure pixelated rendering via context
        this.ctx.imageSmoothingEnabled = false;
    }

    addShake(amount) {
        this.shake = Math.min(this.shake + amount, 20);
    }

    updateCamera(player, dt) {
        const targetX = player.x - this.canvas.width / 2;
        const targetY = player.y - this.canvas.height / 2;

        this.camera.x += (targetX - this.camera.x) * 4 * dt;
        this.camera.y += (targetY - this.camera.y) * 4 * dt;

        // Apply Screenshake
        if (this.shake > 0) {
            this.camera.x += (Math.random() - 0.5) * this.shake;
            this.camera.y += (Math.random() - 0.5) * this.shake;
            this.shake *= 0.9; // Decay
            if (this.shake < 0.1) this.shake = 0;
        }

        this.camera.x = Math.max(0, Math.min(3000 - this.camera.width, this.camera.x));
        this.camera.y = Math.max(0, Math.min(3000 - this.camera.height, this.camera.y));
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}
