export class Input {
    constructor() {
        this.keys = {};
        this.keysJustPressed = {};
        this.mouse = { x: 0, y: 0, clicked: false, worldX: 0, worldY: 0 };

        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (!this.keys[key]) {
                this.keysJustPressed[key] = true;
            }
            this.keys[key] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.target.tagName !== 'CANVAS') return;
            this.mouse.clicked = true;
        });

        window.addEventListener('mouseup', () => this.mouse.clicked = false);
    }

    isDown(key) {
        return this.keys[key] || false;
    }

    isJustPressed(key) {
        if (this.keysJustPressed[key]) {
            this.keysJustPressed[key] = false; // Consume the press
            return true;
        }
        return false;
    }

    updateWorldMouse(camera) {
        this.mouse.worldX = this.mouse.x + camera.x;
        this.mouse.worldY = this.mouse.y + camera.y;
    }

    clearJustPressed() {
        // Fallback to clear stale presses if needed, but consumption usually handles it.
        this.keysJustPressed = {};
    }
}

export const input = new Input();
