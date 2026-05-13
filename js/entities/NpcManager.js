class NpcManager {
    constructor(game) {
        this.game = game;
        this.npcs = [
            { t: 'capy', x: 400, y: 400, vx: 0, vy: 0, wt: 0, fsm: 'IDLE', stateTimer: 1 + Math.random() * 2 },
            { t: 'cat', x: 2250, y: 550, vx: 0, vy: 0, wt: 0, fsm: 'IDLE', stateTimer: 1 + Math.random() * 2 }
        ];
        this.traders = [{ x: 4000, y: 1510, vx: 0, t: 'rose', st: 0, wt: 0 }];
    }

    update(dt) {
        const g = this.game;
        const hr = (g.gt % 120000) / 120000 * 24;
        const tr = this.traders[0];

        if (tr.st === 0 && hr > 10 && hr < 14 && Math.random() < 0.01) {
            tr.st = 1; tr.x = 4000; tr.y = 1510; tr.vx = -100;
            tr.t = Object.keys(CROPS)[(Math.random() * 5) | 0];
        }
        if (tr.st === 1) { tr.x += tr.vx * dt; if (tr.x < 2400) { tr.x = 2400; tr.vx = 0; tr.st = 2; tr.wt = 120; } }
        if (tr.st === 2) { tr.wt -= dt; if (tr.wt <= 0) { tr.st = 3; tr.vx = 100; } }
        if (tr.st === 3) { tr.x += tr.vx * dt; if (tr.x > 4000) tr.st = 0; }

        const capy = this.npcs.find(n => n.t === 'capy');
        for (let i = g.dropsObj.length - 1; i >= 0; i--) {
            const d = g.dropsObj[i];
            if (Inv.petSt === 1) {
                const dx = d.x - capy.x, dy = d.y - capy.y, dist = Math.hypot(dx, dy);
                if (dist < 15) {
                    const agusMulti = 1.5 + (Inv.agusLvl - 1) * 0.1;
                    const val = (CROPS[d.t].bp * d.q * agusMulti) | 0;
                    Inv.m += val; Inv.sold += val; Inv.addExp(10);
                    Inv.agusExp++;
                    const newALvl = 1 + (Inv.agusExp / 5 | 0);
                    if (newALvl > Inv.agusLvl) {
                        Inv.agusLvl = newALvl;
                        g.txt(`AGUS LV${Inv.agusLvl}! 🎉`, capy.x, capy.y - 40, '#f1c40f');
                        synth.levelUp();
                    }
                    g.txt(`+${val}g`, capy.x, capy.y - 20, '#f1c40f');
                    synth.chime();
                    g.dropsObj.splice(i, 1);
                    g.hud();
                } else {
                    capy.x += (dx / dist) * 180 * dt;
                    capy.y += (dy / dist) * 180 * dt;
                }
            }
        }

        this.npcs.forEach(n => {
            if (n.t === 'capy' && Inv.petSt === 1 && g.dropsObj.length > 0) {
                n.fsm = 'CHASE_ITEM';
                return;
            }
            if (n.fsm === 'CHASE_ITEM') n.fsm = 'IDLE';

            n.stateTimer -= dt;

            if (n.fsm === 'IDLE') {
                n.vx = 0; n.vy = 0;
                if (n.stateTimer <= 0) {
                    n.fsm = 'WANDER';
                    n.stateTimer = 2 + Math.random() * 4;
                    n.vx = (Math.random() - 0.5) * 120;
                    n.vy = (Math.random() - 0.5) * 120;
                }
            } else if (n.fsm === 'WANDER') {
                n.x += n.vx * dt;
                n.y += n.vy * dt;
                if (n.stateTimer <= 0) {
                    n.fsm = 'IDLE';
                    n.stateTimer = 1 + Math.random() * 2;
                }
            }

            if (n.t === 'capy') {
                n.x = Math.max(250, Math.min(750, n.x));
                n.y = Math.max(250, Math.min(750, n.y));
            } else {
                n.x = Math.max(2320, Math.min(2650, n.x));
                n.y = Math.max(470, Math.min(550, n.y));
            }
        });
    }

    pushRenderables(r, ctx, cx, cy, t, shX) {
        const tr = this.traders[0];
        if (tr.st > 0) {
            r.push({
                y: tr.y, d: () => {
                    ctx.save();
                    ctx.translate((tr.x - cx) | 0, (tr.y - cy) | 0);
                    const sw = Math.sin(t / 150) * 2;
                    ctx.fillStyle = 'rgba(0,0,0,0.4)';
                    ctx.beginPath(); ctx.ellipse(shX, 0, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#2c3e50'; ctx.fillRect(-10, -35, 20, 35);
                    ctx.fillStyle = '#8e44ad'; ctx.fillRect(-12, -40, 24, 30);
                    ctx.fillStyle = '#9b59b6';
                    ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(0, -50); ctx.lineTo(15, -10); ctx.fill();
                    ctx.fillStyle = '#ecf0f1';
                    ctx.beginPath(); ctx.arc(0, -45, 10, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#000'; ctx.fillRect(tr.vx > 0 ? 4 : -6, -48, 2, 2);
                    if (tr.st === 1 || tr.st === 2) {
                        ctx.fillStyle = '#fff'; ctx.fillRect(-18, -75 + sw, 36, 22);
                        ctx.fillStyle = '#000';
                        ctx.beginPath(); ctx.moveTo(-5, -53 + sw); ctx.lineTo(0, -45 + sw); ctx.lineTo(5, -53 + sw); ctx.fill();
                        ctx.font = '12px Arial'; ctx.fillText(CROPS[tr.t].i, -10, -60 + sw);
                        ctx.fillStyle = '#fff'; ctx.font = '8px "Press Start 2P"'; ctx.textAlign = 'center'; ctx.fillText('Bang Toyib', 0, -35);
                    }
                    ctx.restore();
                }
            });
        }

        this.npcs.forEach(n => {
            r.push({
                y: n.y, d: () => {
                    ctx.save();
                    ctx.translate((n.x - cx) | 0, (n.y - cy) | 0);
                    ctx.fillStyle = 'rgba(0,0,0,0.3)';
                    ctx.beginPath(); ctx.ellipse(shX, 0, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
                    const bw = Math.sin(t / 200) * 2;
                    if (n.t === 'capy') {
                        ctx.fillStyle = '#6d4c41';
                        ctx.beginPath(); ctx.ellipse(0, -12 + bw, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = '#5d4037';
                        ctx.beginPath(); ctx.ellipse(n.vx > 0 ? 15 : -15, -18 + bw, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = '#3e2723'; ctx.fillRect(n.vx > 0 ? 22 : -26, -22 + bw, 4, 4);
                        ctx.fillStyle = '#000'; ctx.fillRect(n.vx > 0 ? 18 : -20, -20 + bw, 3, 3);
                        ctx.fillStyle = '#4e342e'; ctx.fillRect(-15, -5, 6, 10); ctx.fillRect(10, -5, 6, 10);
                        ctx.fillStyle = '#fff'; ctx.font = '10px "Press Start 2P"'; ctx.textAlign = 'center'; ctx.fillText('Agus', 0, -35 + bw);
                        if (Inv.petSt === 1) { ctx.fillStyle = '#f1c40f'; ctx.font = '10px Arial'; ctx.fillText('✨', 0, -50 + bw); }
                    } else {
                        ctx.fillStyle = '#d35400';
                        ctx.beginPath(); ctx.ellipse(0, -10 + bw, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = '#e67e22';
                        ctx.beginPath(); ctx.arc(n.vx > 0 ? 12 : -12, -18 + bw, 9, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = '#d35400';
                        ctx.beginPath(); ctx.moveTo(n.vx > 0 ? 8 : -8, -25 + bw); ctx.lineTo(n.vx > 0 ? 5 : -5, -32 + bw); ctx.lineTo(n.vx > 0 ? 14 : -14, -22 + bw); ctx.fill();
                        ctx.beginPath(); ctx.moveTo(n.vx > 0 ? 15 : -15, -22 + bw); ctx.lineTo(n.vx > 0 ? 18 : -18, -30 + bw); ctx.lineTo(n.vx > 0 ? 20 : -20, -20 + bw); ctx.fill();
                        ctx.fillStyle = '#fff'; ctx.fillRect(n.vx > 0 ? 14 : -16, -20 + bw, 4, 4);
                        ctx.fillStyle = '#000'; ctx.fillRect(n.vx > 0 ? 16 : -14, -18 + bw, 2, 2);
                        ctx.strokeStyle = '#d35400'; ctx.lineWidth = 4;
                        ctx.beginPath(); ctx.moveTo(n.vx > 0 ? -14 : 14, -10 + bw); ctx.quadraticCurveTo(n.vx > 0 ? -25 : 25, -20 + bw, n.vx > 0 ? -20 : 20, -30 + bw); ctx.stroke();
                        ctx.fillStyle = '#d35400'; ctx.fillRect(-10, -2, 4, 8); ctx.fillRect(6, -2, 4, 8);
                        ctx.fillStyle = '#fff'; ctx.font = '10px "Press Start 2P"'; ctx.textAlign = 'center'; ctx.fillText('Ujang', 0, -40 + bw);
                    }
                    ctx.restore();
                }
            });
        });
    }
}
