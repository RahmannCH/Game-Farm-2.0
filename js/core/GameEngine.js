class Game {
    constructor() {
        this.cvs = document.getElementById('game-canvas'); this.ctx = this.cvs.getContext('2d'); this.resize(); window.addEventListener('resize', () => this.resize());
        this.cam = { x: 0, y: 0, sh: 0 }; this.px = 500; this.py = 500; this.f = 0; this.wt = 0; this.mv = false; this.sel = 'water';
        this.plots = []; for (let x = 250; x <= 650; x += 80) for (let y = 250; y <= 650; y += 80) this.plots.push({ x, y, w: 0, sn: 0, p: null, wh: 0, hl: 1, lc: null, rotPen: false });
        this.pts = []; this.ftx = []; this.drops = []; this.dropsObj = []; for (let i = 0; i < 200; i++)this.drops.push({ x: Math.random() * 4000, y: Math.random() * 4000, v: 500 + Math.random() * 300 });
        this.rt = 45; this.ri = 0; this.lt = performance.now(); this.gt = 60000; this.go = true; this.sum = null; this.charge = 0; this.chargeDir = 1; this.chargePerf = false; this.day = 1; this.sprDone = false; this.wea = 'clear'; this.flash = 0;
        this.machines = []; this.trails = []; this.ftt = 0; this.fireflies = []; this.giants = []; this.tooltipWx = 500; this.tooltipWy = 400;
        this.AM = {
            imgs: {},
            load(id, src) { const im = new Image(); im.src = src; this.imgs[id] = im; return im; },
            get(id) { const im = this.imgs[id]; return im && im.complete && im.naturalWidth > 0 ? im : null; }
        };
        this.AM.load('player', 'assets/images/player.png');
        this.AM.load('tileset', 'assets/images/tileset.png');
        this.AM.load('crops', 'assets/images/crops.png');
        this.AM.load('props', 'assets/images/props.png');
        this.orn = []; for (let i = 0; i < 200; i++) {
            let x = Math.random() * 4000, y = Math.random() * 4000;
            const inRoad = (x > 780 && x < 2320 && y > 430 && y < 590) || (x > 780 && x < 2320 && y > 1430 && y < 1590) || (x > 780 && x < 940 && y > 430 && y < 1590);
            const inGarden = (x > 150 && x < 850 && y > 150 && y < 850), inShop = (x > 2250 && x < 2750 && y > 300 && y < 750), inMarket = (x > 2250 && x < 2750 && y > 1300 && y < 1750);
            if (inRoad || inGarden || inShop || inMarket) continue;
            const t = Math.random() > 0.8 ? 'rock' : (Math.random() > 0.4 ? 'tree' : 'flower');
            this.orn.push({ t, x, y, c: Math.random() > 0.5 ? '#f1c40f' : '#e74c3c', w: t === 'tree' ? 40 : 20, h: t === 'tree' ? 20 : 15 });
        }
        this.orn.push({ t: 'well', x: 180, y: 400, w: 80, h: 50 }, { t: 'board', x: 2200, y: 480, w: 40, h: 40 });
        for (let lx = 860; lx <= 2280; lx += 560) { this.orn.push({ t: 'street_lamp', x: lx, y: 430, w: 20, h: 10 }); this.orn.push({ t: 'street_lamp', x: lx, y: 590, w: 20, h: 10 }); }
        for (let ly = 600; ly <= 1350; ly += 450) { this.orn.push({ t: 'street_lamp', x: 800, y: ly, w: 20, h: 10 }); }
        [
            { t: 'bench', x: 1100, y: 615, w: 30, h: 15 }, { t: 'bench', x: 1700, y: 615, w: 30, h: 15 },
            { t: 'bench', x: 1300, y: 428, w: 30, h: 15 }, { t: 'bench', x: 820, y: 900, w: 30, h: 15 },
            { t: 'crate', x: 2265, y: 758, w: 25, h: 20 }, { t: 'crate', x: 2265, y: 1758, w: 25, h: 20 },
            { t: 'barrel', x: 2695, y: 745, w: 22, h: 20 }, { t: 'barrel', x: 2695, y: 1745, w: 22, h: 20 },
        ].forEach(o => this.orn.push(o));
        this.orn.push({ t: 'campfire', x: 680, y: 760, w: 40, h: 30 });
        this.npcMgr = new NpcManager(this);
        this.hitstop = 0; this.irisActive = false; this.isEndDay = false;
        this.colliders = [
            { x: 2300, y: 350, w: 400, h: 400, id: 'shop' }, { x: 2300, y: 1350, w: 400, h: 400, id: 'market' },
            { x: 200, y: 180, w: 600, h: 20 }, { x: 200, y: 780, w: 600, h: 20 }, { x: 180, y: 200, w: 20, h: 600 }, { x: 780, y: 180, w: 20, h: 250 }, { x: 780, y: 530, w: 20, h: 250 }, { x: 2180, y: 460, w: 40, h: 40 }
        ];
        this.keys = {};
        window.addEventListener('keydown', e => {
            const isModalOpen = document.querySelector('.modal.active') || document.getElementById('summary-overlay');
            if (isModalOpen) {
                if (e.code === 'Escape') {
                    this.cls();
                    const so = document.getElementById('summary-overlay');
                    if (so) so.querySelector('#btn-next') && so.querySelector('#btn-next').click();
                }
                return;
            }
            if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
            if (!this.keys[e.code]) {
                this.keys[e.code] = true;
                if (e.code === 'Space' && !(this.sel === 'hoe' && Inv.hoeL > 1) && !(this.sel === 'water' && Inv.waterL >= 2)) this.act();
                if (e.code === 'Escape') this.oSet();
                if (e.code === 'KeyQ') this.dropItem();
                if (e.code === 'KeyP') this.oSk();
                if (e.code === 'KeyJ') this.oJ();
                if (e.code === 'KeyG') this.tp(500, 500);
                if (e.code === 'KeyF') this.tp(2200, 510);
                if (e.code === 'KeyH') this.tp(2200, 1510);
                if (e.key >= '1' && e.key <= '9') { const hb = this.getHB(); if (hb[e.key - 1]) { this.sel = hb[e.key - 1]; synth.btn(); this.hud(); } }
            }
        });
        window.addEventListener('keyup', e => {
            this.keys[e.code] = false;
            const isModalOpen = document.querySelector('.modal.active') || document.getElementById('summary-overlay');
            if (isModalOpen) return;
            if (e.code === 'Space' && this.sel === 'hoe' && Inv.hoeL > 1) { this.chargePerf = (this.charge >= 0.7 && this.charge <= 0.9); this.act(); this.charge = 0; this.chargePerf = false; this.chargeDir = 1; }
            if (e.code === 'Space' && this.sel === 'water' && Inv.waterL >= 2) { this.actWaterAoE(); }
        });
        window.addEventListener('wheel', e => {
            const isModalOpen = document.querySelector('.modal.active') || document.getElementById('summary-overlay');
            if (isModalOpen) return;
            const hb = this.getHB(); let i = hb.indexOf(this.sel);
            if (e.deltaY > 0) i = (i + 1) % hb.length; else i = (i - 1 + hb.length) % hb.length;
            this.sel = hb[i]; synth.btn(); this.hud();
        }, { passive: false });
        window.addEventListener('mousedown', e => {
            const isModalOpen = document.querySelector('.modal.active') || document.getElementById('summary-overlay');
            if (isModalOpen) return;
            if (e.target === this.cvs) window.focus();
        });
        document.getElementById('btn-g').onclick = () => this.tp(500, 500); document.getElementById('btn-f').onclick = () => this.tp(2200, 510); document.getElementById('btn-h').onclick = () => this.tp(2200, 1510);
        document.getElementById('btn-p').onclick = () => this.oSk();
        document.getElementById('btn-j').onclick = () => this.oJ();
        document.getElementById('close-shop').onclick = () => this.cls(); document.getElementById('close-sell').onclick = () => this.cls(); document.getElementById('close-skill').onclick = () => this.cls(); document.getElementById('close-journal').onclick = () => this.cls();
        document.getElementById('close-cooking').onclick = () => this.cls();
        document.getElementById('close-settings').onclick = () => this.cls();
        document.getElementById('btn-victory-close').onclick = () => { document.getElementById('victory-screen').classList.add('hidden'); };
        this._initSettingsSliders();
        this.tt = document.getElementById('interaction-tooltip'); this.started = true;
    }
    resize() { this.cw = window.innerWidth; this.ch = window.innerHeight; this.cvs.width = this.cw; this.cvs.height = this.ch; this.ctx.imageSmoothingEnabled = false; if (!this.lCvs) { this.lCvs = document.createElement('canvas'); this.lCtx = this.lCvs.getContext('2d'); } this.lCvs.width = this.cw; this.lCvs.height = this.ch; }
    getHB() {
        const a = ['water', 'hoe', 'light'];
        ['fert', 'spr', 'jar', 'cmp'].forEach(k => { if (Inv.s[k] > 0) a.push(k); });
        Object.keys(CROPS).forEach(k => {
            if (Inv.s[k] > 0) a.push('seed_' + k);
            if (Inv.f[k][1] + Inv.f[k][2] + Inv.f[k][3] > 0) a.push('fruit_' + k);
        });
        Object.keys(RECIPES).forEach(k => { if ((Inv.cooked[k] || 0) > 0) a.push('cooked_' + k); });
        return a;
    }
    cls() { synth.btn(); document.querySelectorAll('.modal').forEach(m => m.classList.remove('active')); }
    tp(x, y) { window.focus(); synth.tp(); this.px = x; this.py = y; this.cls(); this.keys = {}; }
    txt(t, x, y, c) { this.ftx.push({ t, x, y, c, l: 1, oy: y }); }
    prt(x, y, c, type = 'norm') { for (let i = 0; i < 15; i++) { let vx = (Math.random() - .5) * 200, vy = (Math.random() - .5) * 200, s = 2 + Math.random() * 4; if (type === 'dust') { vx = (Math.random() - .5) * 50; vy = (Math.random() - .5) * 50; s = 1 + Math.random() * 2; } else if (type === 'water') { vy = -50 - Math.random() * 100; vx = (Math.random() - .5) * 100; } else if (type === 'leaf') { vy = -100 - Math.random() * 150; vx = (Math.random() - .5) * 150; s = 3 + Math.random() * 5; } this.pts.push({ x, y, vx, vy, c, l: 1, s, type }); } }
    dropItem() {
        const ck = this.sel.startsWith('fruit_') ? this.sel.slice(6) : (CROPS[this.sel] ? this.sel : null);
        if (!ck || !CROPS[ck]) return;
        let q = 0;
        if (Inv.f[ck][1] > 0) { Inv.f[ck][1]--; q = 1; } else if (Inv.f[ck][2] > 0) { Inv.f[ck][2]--; q = 2; } else if (Inv.f[ck][3] > 0) { Inv.f[ck][3]--; q = 3; }
        if (q > 0) { this.dropsObj.push({ x: this.px, y: this.py, t: ck, q }); synth.pop(); this.hud(); }
    }
    act() {
        if (this.sum) { if (this.sum.rd) { this.sum = null; document.getElementById('summary-overlay').classList.remove('active'); setTimeout(() => document.getElementById('summary-overlay').remove(), 2000); synth.rooster(); synth.amb(); } return; }
        if (Inv.st <= 0) { synth.err(); return; }
        if (Math.hypot(this.px - 220, this.py - 450) < 80) {
            if (!Inv.wellUsed) { Inv.st = Math.min(100, Inv.st + 15); Inv.wellUsed = true; synth.drink(); this.txt('+15⚡ REFRESHED', this.px, this.py - 60, '#3498db'); this.hud(); Inv.save(); }
            else { this.txt('COME BACK TOMORROW', this.px, this.py - 60, '#7f8c8d'); synth.err(); } return;
        }
        for (let o of this.orn) {
            if (o.t === 'tree' && Math.hypot(this.px - o.x, this.py - o.y) < 65) { o.shk = 1.0; synth.treeshake(); if (Math.random() < 0.1) { const dr = Math.random() < 0.5 ? 'branch' : 'wildFruit'; Inv.items[dr]++; Inv.save(); this.txt(`+1 ${ITEMS[dr].i} ${ITEMS[dr].n}`, o.x, o.y - 80, '#a0d468'); this.prt(o.x, o.y - 40, '#8BC34A', 'leaf'); this.hud(); } else { this.txt('🌿 Nothing...', o.x, o.y - 60, '#a0d468'); } return; }
            if (o.t === 'campfire' && Math.hypot(this.px - o.x, this.py - o.y) < 70) { this.oC(); return; }
        }
        if (this.px > 2200 && this.px < 2350 && this.py > 450 && this.py < 570) { this.oS(); return; }
        if (this.px > 2200 && this.px < 2350 && this.py > 1450 && this.py < 1570) { this.oM(); return; }
        if (Math.hypot(this.px - 780, this.py - 480) < 80) { this.go = !this.go; synth.btn(); this.txt(this.go ? "OPEN" : "LOCKED", 780, 450, "#f1c40f"); return; }
        if (Math.hypot(this.px - 2200, this.py - 480) < 80) {
            if (Inv.qst.d) { this.txt("NO QUESTS", 2200, 420, '#bdc3c7'); synth.err(); }
            else {
                const q = Inv.qst;
                if (Inv.f[q.t][q.ql] >= q.qt) { Inv.f[q.t][q.ql] -= q.qt; const p = (q.r * (Inv.sk.hg ? 1.1 : 1)) | 0; Inv.m += p; Inv.addExp(50); Inv.qst.d = 1; synth.chime(); this.txt("COMPLETED!", 2200, 420, '#2ecc71'); this.txt(`+${p}g`, 2200, 400, '#f1c40f'); this.hud(); }
                else { this.txt(`NEED ${q.qt} ${q.ql === 3 ? 'GOLD' : (q.ql === 2 ? 'SILVER' : '')} ${CROPS[q.t].n}`, 2200, 420, '#e74c3c'); synth.err(); }
            } return;
        }
        const capy = this.npcMgr.npcs.find(n => n.t === 'capy'); if (Math.hypot(this.px - capy.x, this.py - capy.y) < 60) {
            if (Inv.petSt === 0 && Object.keys(CROPS).some(k => Inv.f[k][1] > 0)) {
                const k = Object.keys(CROPS).find(k => Inv.f[k][1] > 0); Inv.f[k][1]--; Inv.petSt = 1; synth.pop(); this.txt("HELPER ACTIVE!", this.px, this.py - 50, '#f1c40f'); this.hud(); return;
            } return;
        }
        const cat = this.npcMgr.npcs.find(n => n.t === 'cat');
        if (Math.hypot(this.px - cat.x, this.py - cat.y) < 60) {
            if (!Inv.luckyDay) { Inv.luckyDay = true; synth.chime(); this.txt('🍀 LUCKY DAY!', cat.x, cat.y - 50, '#f1c40f'); this.txt('+10% GOLD CHANCE', cat.x, cat.y - 72, '#2ecc71'); this.hud(); Inv.save(); }
            else { this.txt('ALREADY BLESSED!', cat.x, cat.y - 50, '#bdc3c7'); synth.err(); } return;
        }
        const tr = this.npcMgr.traders[0]; if (tr.st === 1 && Math.hypot(this.px - tr.x, this.py - tr.y) < 80) {
            const q = Inv.f[tr.t][1] + Inv.f[tr.t][2] + Inv.f[tr.t][3]; if (q > 0) { const p = (CROPS[tr.t].sp * 1.5 * (Inv.sk.hg ? 1.1 : 1)) | 0; Inv.m += p * q; Inv.lifetimeMoney += p * q; Inv.sold += p * q; Inv.f[tr.t] = { 1: 0, 2: 0, 3: 0, a: Inv.f[tr.t].a }; Inv.addExp(20); Inv.toyibTrust++; if (Inv.toyibTrust === 5) { this.txt('TRUST LV2! DISCOUNT!', this.px, this.py - 90, '#f1c40f'); synth.chime(); } synth.sell(); this.txt(`+${p * q}g`, this.px, this.py - 60, '#f1c40f'); this.hud(); } else synth.err(); return;
        }
        for (let m of this.machines) {
            if (Math.hypot(this.px - (m.x + 30), this.py - (m.y + 30)) < 60) {
                if (m.t === 'jar' && !m.item) {
                    const fk = this.sel.startsWith('fruit_') ? this.sel.slice(6) : null;
                    let k = fk && Inv.f[fk][3] > 0 ? fk : Object.keys(CROPS).find(k => Inv.f[k][3] > 0); let ql = 3;
                    if (!k) { k = fk && Inv.f[fk][2] > 0 ? fk : Object.keys(CROPS).find(k => Inv.f[k][2] > 0); ql = 2; }
                    if (!k) { k = fk && Inv.f[fk][1] > 0 ? fk : Object.keys(CROPS).find(k => Inv.f[k][1] > 0); ql = 1; }
                    if (k) { Inv.f[k][ql]--; m.item = k; m.rd = 0; synth.btn(); this.hud(); this.txt('PROCESSING', m.x, m.y - 20, '#bdc3c7'); return; }
                }
                else if (m.t === 'jar' && m.rd >= 1) { Inv.f[m.item].a++; Inv.addExp(15); synth.chime(); this.txt('+1 Artisan', m.x, m.y - 20, '#f1c40f'); m.item = null; m.rd = 0; this.hud(); return; }
                else if (m.t === 'cmp') {
                    if (m.count >= 3 && m.rd >= 1) { Inv.s.fert++; m.count = 0; m.rd = 0; synth.chime(); this.hud(); this.txt('+1 🧪 FERTILIZER!', m.x, m.y - 20, '#9b59b6'); return; }
                    const ck = Object.keys(CROPS).find(k => (this.sel === 'fruit_' + k || this.sel === k) && Inv.f[k][1] > 0);
                    if (ck && m.count < 3) { Inv.f[ck][1]--; m.count = (m.count || 0) + 1; m.rd = 0; synth.btn(); this.hud(); this.txt(`${m.count}/3 CROPS`, m.x, m.y - 20, '#9b59b6'); if (m.count === 3) this.txt('COMPOSTING! ♻️', m.x, m.y - 40, '#8e44ad'); return; }
                }
            }
        }
        const targets = []; if (this.sel === 'hoe' && Inv.hoeL > 1 && this.charge > 0) { for (let i = -1; i <= 1; i++) { targets.push({ x: this.px, y: this.py + (i * 80) }); } } else { targets.push({ x: this.px, y: this.py }); }
        let actDone = false;
        targets.forEach(t => {
            let hit = false;
            for (let p of this.plots) {
                if (Math.hypot(t.x - (p.x + 30), t.y - (p.y + 30)) < 70) {
                    hit = true;
                    if (this.sel === 'water') {
                        const isOver = p.w >= 1;
                        if (p.w < 2) {
                            p.w = Math.min(2, p.w + 1); Inv.st -= 2; Inv.addExp(2); synth.water(0.04);
                            if (p.p && p.p.s < 3) { p.p.g += 0.34; p.wh++; if (p.p.g > 1) p.p.g = 1; }
                            this.prt(p.x + 30, p.y + 30, '#3498db', 'water');
                            this.txt(isOver ? '⚠️ OVERWATER!' : '-2⚡', t.x, t.y - 60, isOver ? '#e67e22' : '#3498db');
                            this.txt('+2 EXP', t.x, t.y - 80, '#9b59b6');
                            if (isOver && p.p && Math.random() < 0.1) { p.p = null; p.wh = 0; p.w = 0; this.txt('CROP ROTTED! 💀', t.x, t.y - 100, '#e74c3c'); synth.err(); this.cam.sh = 8; }
                            actDone = true;
                        }
                    }
                    else if (this.sel === 'hoe') {
                        const pi = this.plots.indexOf(p);
                        const giant = this.giants.find(g => g.indices.includes(pi));
                        if (giant && giant.indices.every(i => this.plots[i].p && this.plots[i].p.s >= 3)) {
                            const type = giant.type; let total = 0;
                            giant.indices.forEach(i => { Inv.f[type][3] += 10; total += 10; const pl = this.plots[i]; pl.hl = Math.max(0, pl.hl - 0.3); pl.p = null; pl.wh = 0; });
                            Inv.st -= 8; Inv.addExp(100); synth.giant(); this.cam.sh = 20;
                            this.prt(p.x + 30, p.y + 30, '#f1c40f', 'leaf'); this.txt(`🌟 GIANT! +${total}`, t.x, t.y - 80, '#f1c40f'); this.hud(); actDone = true; return;
                        }
                        if (p.p && p.p.s >= 3) {
                            const goldChance = (Inv.sk.gt ? 0.45 : 0.3) + (Inv.luckyDay ? 0.1 : 0);
                            let q = 1; if (p.wh >= 3 && p.hl > 0.5 && Math.random() < goldChance) q = 3; else if (p.wh >= 1 && p.hl > 0.2 && Math.random() < 0.5) q = 2;
                            let amt = 1; if (this.chargePerf) { amt = 2; synth.pop(); this.txt('PERFECT!', t.x, t.y - 80, '#f1c40f'); Inv.addExp(20); this.hitstop = 0.05; }
                            Inv.f[p.p.t][q] += amt; Inv.st -= 4; Inv.addExp(10); Inv.lifetimeCrops += amt;
                            Inv.hoeUses++; const np = Math.min(5, (Inv.hoeUses / 50) | 0); if (np > Inv.hoeProficiency) { Inv.hoeProficiency = np; this.txt('HOE MASTERY UP! ⛒️', t.x, t.y - 100, '#f39c12'); synth.levelUp(); }
                            synth.harvest(); if (q > 1) synth.chime(); this.cam.sh = 10;
                            this.prt(p.x + 30, p.y + 30, q === 3 ? '#f1c40f' : (q === 2 ? '#bdc3c7' : CROPS[p.p.t].c), 'leaf');
                            this.txt(`+${amt} ${CROPS[p.p.t].n}`, t.x, t.y - 60, q === 3 ? '#f1c40f' : (q === 2 ? '#bdc3c7' : CROPS[p.p.t].c));
                            const hlLoss = p.rotPen ? 0.5 : 0.25; p.p = null; p.wh = 0; p.hl = Math.max(0, p.hl - hlLoss);
                            if (p.rotPen) this.txt('ROTATION PENALTY!', t.x, t.y - 100, '#e67e22');
                            this.hud(); actDone = true;
                        }
                    }
                    else if (!p.p && this.sel.startsWith('seed_') && Inv.s[this.sel.slice(5)] > 0) {
                        const cropK = this.sel.slice(5);
                        const same = p.lc === cropK; p.rotPen = same; p.lc = cropK;
                        Inv.s[cropK]--; Inv.st -= 3; Inv.addExp(5); Inv.lifetimeCrops++;
                        synth.plant(); p.p = { t: cropK, g: 0, s: 0 }; p.wh = 0;
                        this.prt(p.x + 30, p.y + 30, '#8d6e63', 'dust'); this.txt('+5 EXP', t.x, t.y - 60, '#9b59b6');
                        if (same) this.txt('SAME CROP! 🔄', t.x, t.y - 80, '#e67e22');
                        this.hud(); actDone = true;
                    }
                    else if (!p.p && this.sel === 'fert' && Inv.s.fert > 0) { Inv.s.fert--; Inv.st -= 2; p.hl = 1; p.rotPen = false; synth.step('snow'); this.prt(p.x + 30, p.y + 30, '#9b59b6', 'dust'); this.txt('FERTILIZED', t.x, t.y - 60, '#9b59b6'); this.hud(); actDone = true; }
                    break;
                }
            }
            if (!hit && !actDone && (this.sel.startsWith('fruit_') || this.sel.startsWith('cooked_'))) {
                if (this.sel.startsWith('cooked_')) {
                    const rk = this.sel.slice(7);
                    if (RECIPES[rk] && Inv.cooked[rk] > 0) {
                        Inv.cooked[rk]--;
                        Inv.st = Math.min(100, Inv.st + RECIPES[rk].stamina);
                        if (RECIPES[rk].buff) { Inv.activeBuff = RECIPES[rk].buff; Inv.buffTimer = RECIPES[rk].buffDur; }
                        synth.drink(); synth.chime();
                        this.txt(`+${RECIPES[rk].stamina}⚡ ${RECIPES[rk].n}`, this.px, this.py - 60, '#2ecc71');
                        this.prt(this.px, this.py - 20, '#f1c40f', 'leaf'); this.hud(); actDone = true;
                    }
                } else {
                    const ck = this.sel.slice(6);
                    if (CROPS[ck] && (Inv.f[ck][1] + Inv.f[ck][2] + Inv.f[ck][3]) > 0) {
                        let q = 0; if (Inv.f[ck][1] > 0) { Inv.f[ck][1]--; q = 1; } else if (Inv.f[ck][2] > 0) { Inv.f[ck][2]--; q = 2; } else { Inv.f[ck][3]--; q = 3; }
                        Inv.st = Math.min(100, Inv.st + 5 + q); Inv.addExp(3); synth.drink();
                        this.txt(`+${5 + q}⚡ EATEN`, this.px, this.py - 60, '#2ecc71'); this.prt(this.px, this.py - 20, CROPS[ck].c, 'leaf'); this.hud(); actDone = true;
                    }
                }
            }
            if (!hit && !actDone) {
                if (this.sel === 'spr' && Inv.s.spr > 0 && t.x > 200 && t.x < 800 && t.y > 200 && t.y < 800) {
                    let valid = true; for (let m of this.machines) if (Math.hypot(t.x - (m.x + 30), t.y - (m.y + 30)) < 40) valid = false;
                    if (valid) { Inv.s.spr--; Inv.st -= 5; synth.btn(); this.machines.push({ t: 'spr', x: (t.x - 30) | 0, y: (t.y - 30) | 0 }); this.hud(); actDone = true; }
                } else if (this.sel === 'jar' && Inv.s.jar > 0 && t.x > 200 && t.x < 800 && t.y > 200 && t.y < 800) {
                    let valid = true; for (let m of this.machines) if (Math.hypot(t.x - (m.x + 30), this.py - (m.y + 30)) < 40) valid = false;
                    if (valid) { Inv.s.jar--; Inv.st -= 5; synth.btn(); this.machines.push({ t: 'jar', x: (t.x - 30) | 0, y: (t.y - 30) | 0, item: null, rd: 0 }); this.hud(); actDone = true; }
                } else if (this.sel === 'cmp' && Inv.s.cmp > 0 && t.x > 200 && t.x < 800 && t.y > 200 && t.y < 800) {
                    let valid = true; for (let m of this.machines) if (Math.hypot(t.x - (m.x + 30), t.y - (m.y + 30)) < 40) valid = false;
                    if (valid) { Inv.s.cmp--; Inv.st -= 5; synth.btn(); this.machines.push({ t: 'cmp', x: (t.x - 30) | 0, y: (t.y - 30) | 0, count: 0, rd: 0 }); this.hud(); actDone = true; }
                }
            }
        });
        if (actDone && Inv.st <= 0) { this.txt("EXHAUSTED", this.px, this.py - 80, '#e74c3c'); }
    }
    renderShop() {
        const c = document.getElementById('shop-items');
        c.innerHTML = '';
        const self = window.game;

        const mkCard = (name, priceLabel, btnLabel, onBuy) => {
            const card = document.createElement('div'); card.className = 'item-card';
            const info = document.createElement('div'); info.className = 'item-info';
            const strong = document.createElement('strong'); strong.textContent = name;
            const span = document.createElement('span'); span.textContent = priceLabel;
            info.appendChild(strong); info.appendChild(span);
            const btn = document.createElement('button'); btn.className = 'action-btn'; btn.textContent = btnLabel;
            card.appendChild(info); card.appendChild(btn);
            btn.addEventListener('click', (e) => { e.stopPropagation(); try { onBuy(); } catch(err) { console.error('BUY ERROR:', err); } });
            return card;
        };

        if (Inv.hoeL < 2) {
            c.appendChild(mkCard('⚒️ IRON HOE UPGRADE', `💰500 | AoE 3x3 Harvest | Have: 💰${Inv.m}`, 'UPGRADE', () => {
                if (parseInt(Inv.m) >= 500) { Inv.m = parseInt(Inv.m) - 500; Inv.hoeL = 2; synth.chime(); Inv.save(); self.hud(); self.renderShop(); self.txt('+IRON HOE!', self.px, self.py - 70, '#f1c40f'); }
                else { synth.err(); self.txt('NOT ENOUGH GOLD!', self.px, self.py - 70, '#e74c3c'); }
            }));
        }

        if (Inv.waterL < 2) {
            c.appendChild(mkCard('🪣 COPPER WATERING CAN', `💰800 | AoE 3-Plot Water | Have: 💰${Inv.m}`, 'UPGRADE', () => {
                if (parseInt(Inv.m) >= 800) { Inv.m = parseInt(Inv.m) - 800; Inv.waterL = 2; synth.chime(); Inv.save(); self.hud(); self.renderShop(); self.txt('+COPPER CAN!', self.px, self.py - 70, '#3498db'); }
                else { synth.err(); self.txt('NOT ENOUGH GOLD!', self.px, self.py - 70, '#e74c3c'); }
            }));
        }

        if (!Inv.villaPurchased) {
            c.appendChild(mkCard('🏡 VILLA DEED', `💰100,000 | END-GAME GOAL | Have: 💰${Inv.m}`, 'PURCHASE', () => {
                if (parseInt(Inv.m) >= 100000) {
                    Inv.m = parseInt(Inv.m) - 100000; Inv.villaPurchased = true; synth.levelUp(); Inv.save(); self.hud(); self.renderShop();
                    self.cls(); document.getElementById('victory-screen').classList.remove('hidden');
                } else { synth.err(); self.txt(`NEED 100,000g! (${Inv.m}g)`, self.px, self.py - 70, '#e74c3c'); }
            }));
        }

        const tools = [
            { id: 'fert', name: 'Fertilizer',  icon: '🧪', bp: 5   },
            { id: 'spr',  name: 'Sprinkler',    icon: '🚿', bp: 200 },
            { id: 'jar',  name: 'Preserve Jar', icon: '🏺', bp: 300 },
            { id: 'cmp',  name: 'Composter',    icon: '♻️', bp: 400 },
        ];
        tools.forEach(item => {
            const disc  = parseInt(Inv.toyibTrust) >= 5 ? 0.8 : 1;
            const price = Math.round(item.bp * disc);
            const stock = parseInt(Inv.s[item.id]) || 0;
            c.appendChild(mkCard(`${item.icon} ${item.name}`, `💰${price}${parseInt(Inv.toyibTrust) >= 5 ? ' (-20%)' : ''} | Stock:${stock} | Have:💰${Inv.m}`, 'BUY', () => {
                if (parseInt(Inv.m) >= price) {
                    Inv.m = parseInt(Inv.m) - price;
                    Inv.s[item.id] = (parseInt(Inv.s[item.id]) || 0) + 1;
                    synth.chime(); Inv.save(); self.hud(); self.renderShop();
                    self.txt(`+1 ${item.name}!`, self.px, self.py - 70, '#2ecc71');
                } else { synth.err(); self.txt('NOT ENOUGH GOLD!', self.px, self.py - 70, '#e74c3c'); }
            }));
        });

        Object.keys(CROPS).forEach(cropKey => {
            const crop  = CROPS[cropKey];
            const stock = parseInt(Inv.s[cropKey]) || 0;
            c.appendChild(mkCard(`${crop.i} ${crop.n} SEED`, `💰${crop.bp} | ${crop.s} ${S_ICONS[crop.s]} | Stock:${stock} | Have:💰${Inv.m}`, 'BUY', () => {
                if (parseInt(Inv.m) >= crop.bp) {
                    Inv.m = parseInt(Inv.m) - crop.bp;
                    Inv.s[cropKey] = (parseInt(Inv.s[cropKey]) || 0) + 1;
                    synth.chime(); Inv.save(); self.hud(); self.renderShop();
                    self.txt(`+1 ${crop.i} ${crop.n} Seed!`, self.px, self.py - 70, '#2ecc71');
                } else { synth.err(); self.txt('NOT ENOUGH GOLD!', self.px, self.py - 70, '#e74c3c'); }
            }));
        });
    }
    oS() { synth.pop(); document.getElementById('shop-menu').classList.add('active'); this.renderShop(); }

    actWaterAoE() {
        if (this.sum || Inv.st <= 0) return;
        const targets = [{ x: this.px, y: this.py }, { x: this.px, y: this.py - 80 }, { x: this.px, y: this.py + 80 }];
        let watered = 0;
        targets.forEach(t => {
            for (let p of this.plots) {
                if (Math.hypot(t.x - (p.x + 30), t.y - (p.y + 30)) < 70) {
                    if (p.w < 2) { p.w = Math.min(2, p.w + 1); if (p.p && p.p.s < 3) { p.p.g += 0.34; p.wh++; if (p.p.g > 1) p.p.g = 1; } this.prt(p.x + 30, p.y + 30, '#3498db', 'water'); watered++; }
                    break;
                }
            }
        });
        if (watered > 0) { Inv.st -= watered * 2; Inv.addExp(watered * 2); synth.water(0.04); this.txt(`🪣 ${watered} PLOTS WATERED`, this.px, this.py - 70, '#3498db'); this.hud(); }
        else { synth.err(); }
    }

    renderCooking() {
        const c = document.getElementById('cooking-items');
        c.innerHTML = '';
        const self = window.game;
        const mkCard = (name, desc, btnLabel, canCook, onCook) => {
            const card = document.createElement('div'); card.className = 'item-card';
            const info = document.createElement('div'); info.className = 'item-info';
            const strong = document.createElement('strong'); strong.textContent = name;
            const span = document.createElement('span'); span.textContent = desc;
            info.appendChild(strong); info.appendChild(span);
            const btn = document.createElement('button'); btn.className = 'action-btn'; btn.textContent = btnLabel;
            btn.disabled = !canCook;
            btn.style.opacity = canCook ? '1' : '0.4';
            card.appendChild(info); card.appendChild(btn);
            btn.addEventListener('click', (e) => { e.stopPropagation(); if (canCook) onCook(); });
            return card;
        };
        Object.keys(RECIPES).forEach(rk => {
            const r = RECIPES[rk];
            const cropKey = Object.keys(r.req)[0];
            const qNeeded = r.req.quality || 1;
            const amtNeeded = r.req[cropKey] || 1;
            const available = (Inv.f[cropKey] && Inv.f[cropKey][qNeeded] >= amtNeeded) || false;
            const have = Inv.cooked[rk] || 0;
            const desc = `Needs: ${amtNeeded}x ${CROPS[cropKey] ? CROPS[cropKey].i : '?'} Q${qNeeded} | +${r.stamina}⚡${r.buff ? ' | BUFF: ' + r.buff.toUpperCase() : ''} | Have: ${have}`;
            c.appendChild(mkCard(`${r.i} ${r.n}`, desc, available ? 'COOK' : 'MISSING INGR.', available, () => {
                Inv.f[cropKey][qNeeded] -= amtNeeded;
                Inv.cooked[rk] = (Inv.cooked[rk] || 0) + 1;
                synth.chime(); Inv.save(); self.hud(); self.renderCooking();
                self.txt(`${r.i} COOKED!`, self.px, self.py - 70, '#f1c40f');
            }));
        });
    }
    oC() { synth.pop(); document.getElementById('cooking-menu').classList.add('active'); this.renderCooking(); }

    oSet() {
        synth.btn();
        const prefs = JSON.parse(localStorage.getItem('ufs_vol_prefs') || '{"bgm":1,"sfx":1}');
        document.getElementById('bgm-slider').value = prefs.bgm;
        document.getElementById('sfx-slider').value = prefs.sfx;
        document.getElementById('bgm-val').textContent = Math.round(prefs.bgm * 100) + '%';
        document.getElementById('sfx-val').textContent = Math.round(prefs.sfx * 100) + '%';
        document.getElementById('settings-menu').classList.add('active');
    }

    _initSettingsSliders() {
        const bgmSl = document.getElementById('bgm-slider');
        const sfxSl = document.getElementById('sfx-slider');
        const bgmVal = document.getElementById('bgm-val');
        const sfxVal = document.getElementById('sfx-val');
        const save = () => {
            const prefs = { bgm: parseFloat(bgmSl.value), sfx: parseFloat(sfxSl.value) };
            localStorage.setItem('ufs_vol_prefs', JSON.stringify(prefs));
        };
        bgmSl.oninput = () => { bgmVal.textContent = Math.round(bgmSl.value * 100) + '%'; synth.setBgmVol(parseFloat(bgmSl.value)); save(); };
        sfxSl.oninput = () => { sfxVal.textContent = Math.round(sfxSl.value * 100) + '%'; synth.setSfxVol(parseFloat(sfxSl.value)); save(); };
    }

    renderMarket() {
        const c = document.getElementById('sell-items');
        c.innerHTML = '';
        const self = window.game;

        const mkSell = (name, label, btnLabel, onSell) => {
            const card = document.createElement('div'); card.className = 'item-card';
            const info = document.createElement('div'); info.className = 'item-info';
            const strong = document.createElement('strong'); strong.textContent = name;
            const span = document.createElement('span'); span.textContent = label;
            info.appendChild(strong); info.appendChild(span);
            const btn = document.createElement('button'); btn.className = 'action-btn'; btn.textContent = btnLabel;
            card.appendChild(info); card.appendChild(btn);
            btn.addEventListener('click', (e) => { e.stopPropagation(); try { onSell(); } catch(err) { console.error('SELL ERROR:', err); } });
            return card;
        };

        Object.keys(CROPS).forEach(cropKey => {
            const crop    = CROPS[cropKey];
            const q1      = parseInt(Inv.f[cropKey][1]) || 0;
            const q2      = parseInt(Inv.f[cropKey][2]) || 0;
            const q3      = parseInt(Inv.f[cropKey][3]) || 0;
            const total   = q1 + q2 + q3;
            const priceEa = (parseInt(Inv.mp[cropKey]) * (Inv.sk.hg ? 1.1 : 1)) | 0;
            c.appendChild(mkSell(`${crop.i} ${crop.n}`, `📦 Stock:${total} | 💰${priceEa}/ea`, total > 0 ? 'SELL ALL' : 'NO STOCK', () => {
                const cq1 = parseInt(Inv.f[cropKey][1]) || 0;
                const cq2 = parseInt(Inv.f[cropKey][2]) || 0;
                const cq3 = parseInt(Inv.f[cropKey][3]) || 0;
                const cur = cq1 + cq2 + cq3;
                if (cur > 0) {
                    const ea = (parseInt(Inv.mp[cropKey]) * (Inv.sk.hg ? 1.1 : 1)) | 0;
                    const tot = cq1 * ea + cq2 * ea * 2 + cq3 * ea * 3;
                    Inv.f[cropKey][1] = 0; Inv.f[cropKey][2] = 0; Inv.f[cropKey][3] = 0;
                    Inv.m = (parseInt(Inv.m) || 0) + tot;
                    Inv.lifetimeMoney = (parseInt(Inv.lifetimeMoney) || 0) + tot;
                    Inv.sold = (parseInt(Inv.sold) || 0) + tot;
                    Inv.addExp(20); synth.sell(); Inv.save(); self.hud(); self.renderMarket();
                    self.txt(`+${tot}g`, self.px, self.py - 60, '#f1c40f');
                } else { synth.err(); }
            }));
        });

        Object.keys(ARTISAN).forEach(artKey => {
            const aq = parseInt(Inv.f[artKey] && Inv.f[artKey].a) || 0;
            if (aq <= 0) return;
            const ea = (parseInt(Inv.mp[artKey]) * ARTISAN[artKey].m * (Inv.sk.hg ? 1.1 : 1)) | 0;
            c.appendChild(mkSell(`${ARTISAN[artKey].i} ${ARTISAN[artKey].n}`, `📦 Stock:${aq} | 💰${ea}/ea`, 'SELL ALL', () => {
                const curQ = parseInt(Inv.f[artKey].a) || 0;
                if (curQ > 0) {
                    const ea2 = (parseInt(Inv.mp[artKey]) * ARTISAN[artKey].m * (Inv.sk.hg ? 1.1 : 1)) | 0;
                    const tot = curQ * ea2;
                    Inv.m = (parseInt(Inv.m) || 0) + tot; Inv.sold = (parseInt(Inv.sold) || 0) + tot;
                    Inv.f[artKey].a = 0; Inv.addExp(30);
                    synth.sell(); Inv.save(); self.hud(); self.renderMarket();
                    self.txt(`+${tot}g`, self.px, self.py - 60, '#f1c40f');
                } else { synth.err(); }
            }));
        });

        Object.keys(ITEMS).forEach(itemKey => {
            const iq = parseInt(Inv.items[itemKey]) || 0;
            if (iq <= 0) return;
            const ea = (ITEMS[itemKey].sp * (Inv.sk.hg ? 1.1 : 1)) | 0;
            c.appendChild(mkSell(`${ITEMS[itemKey].i} ${ITEMS[itemKey].n}`, `📦 Stock:${iq} | 💰${ea}/ea`, 'SELL ALL', () => {
                const curQ = parseInt(Inv.items[itemKey]) || 0;
                if (curQ > 0) {
                    const tot = curQ * ((ITEMS[itemKey].sp * (Inv.sk.hg ? 1.1 : 1)) | 0);
                    Inv.m = (parseInt(Inv.m) || 0) + tot;
                    Inv.lifetimeMoney = (parseInt(Inv.lifetimeMoney) || 0) + tot;
                    Inv.sold = (parseInt(Inv.sold) || 0) + tot;
                    Inv.items[itemKey] = 0;
                    synth.sell(); Inv.save(); self.hud(); self.renderMarket();
                    self.txt(`+${tot}g`, self.px, self.py - 60, '#f1c40f');
                } else { synth.err(); }
            }));
        });
    }
    oM() { synth.pop(); document.getElementById('sell-menu').classList.add('active'); this.renderMarket(); }
    renderSkills() {
        document.getElementById('sk-lvl').innerText = Inv.lvl; document.getElementById('sk-sp').innerText = Inv.sp;
        const c = document.getElementById('skill-items'); c.innerHTML = '';
        [{ id: 'gt', n: 'Green Thumb', d: '+15% Gold Crop chance' }, { id: 'sp', n: 'Sprinter', d: '+10% SPD, -20% Stamina cost' }, { id: 'hg', n: 'Haggler', d: '+10% Sell Price on all goods' }].forEach(s => {
            const isUnlocked = !!Inv.sk[s.id]; const canUnlock = Inv.sp >= 1 && !isUnlocked;
            const d = document.createElement('div'); d.className = 'item-card';
            d.style.borderColor = isUnlocked ? '#d4a017' : '';
            d.innerHTML = `<div class="item-info"><strong style="color:${isUnlocked ? '#f1c40f' : '#e8d5a0'}">${isUnlocked ? '\u2705 ' : ''}${s.n}</strong><span>${s.d}</span>${isUnlocked ? '' : `<span style="color:#a09070">Cost: 1 Skill Point | Have: ${Inv.sp} SP</span>`}</div><button class="action-btn" ${isUnlocked || !canUnlock ? 'disabled' : ''}>${isUnlocked ? 'UNLOCKED' : 'UNLOCK (1 SP)'}</button>`;
            d.querySelector('button').onclick = () => { if (Inv.sp > 0 && !Inv.sk[s.id]) { Inv.sp--; Inv.sk[s.id] = 1; synth.chime(); Inv.save(); this.hud(); this.renderSkills(); } };
            c.appendChild(d);
        });
    }
    oSk() { synth.pop(); document.getElementById('skill-menu').classList.add('active'); this.renderSkills(); }
    hud() {
        document.getElementById('ui-money').innerText = Inv.m; document.getElementById('stamina-fill').style.width = `${Math.max(0, Inv.st)}%`;
        document.getElementById('stamina-fill').style.background = Inv.st < 20 ? '#e74c3c' : '#2ecc71';
        document.getElementById('ui-lvl').innerText = Inv.lvl;
        const bd = document.getElementById('buff-display'); if (bd) { bd.innerHTML = ''; if (Inv.luckyDay) { const b = document.createElement('div'); b.className = 'buff-icon'; b.textContent = '🍀 LUCKY DAY'; bd.appendChild(b); } if (Inv.petSt === 1) { const b = document.createElement('div'); b.className = 'buff-icon'; b.textContent = `🦛 AGUS LV${Inv.agusLvl}`; b.style.background = 'linear-gradient(135deg,#8e44ad,#2980b9)'; bd.appendChild(b); } if (Inv.activeBuff && Inv.buffTimer > 0) { const b = document.createElement('div'); b.className = 'buff-icon'; b.textContent = `⚡ ${Inv.activeBuff.toUpperCase()} ${Math.ceil(Inv.buffTimer)}s`; b.style.background = 'linear-gradient(135deg,#e67e22,#d35400)'; bd.appendChild(b); } }
        const c = document.getElementById('hotbar-slots'); c.innerHTML = '';
        const a = this.getHB(); if (!a.includes(this.sel)) this.sel = 'water';
        a.forEach(k => {
            const s = document.createElement('div');
        const isSeed = k.startsWith('seed_'), isFruit = k.startsWith('fruit_'), isCooked = k.startsWith('cooked_');
            const ck = isSeed ? k.slice(5) : (isFruit ? k.slice(6) : (isCooked ? k.slice(7) : null));
            let cls = `slot ${this.sel === k ? 'selected' : ''}`;
            if (isFruit && ck && Inv.f[ck][3] > 0) cls += ' gold';
            else if (isFruit && ck && Inv.f[ck][2] > 0) cls += ' silver';
            s.className = cls;
            let ico, q;
            if (k === 'water') { ico = Inv.waterL >= 2 ? '🪣' : '💧'; q = '∞'; }
            else if (k === 'hoe') { ico = Inv.hoeL > 1 ? '⚒️' : '⛏️'; q = '∞'; }
            else if (k === 'light') { ico = '🔦'; q = '∞'; }
            else if (k === 'fert') { ico = '🧪'; q = Inv.s.fert; }
            else if (k === 'spr') { ico = '🚿'; q = Inv.s.spr; }
            else if (k === 'jar') { ico = '🏺'; q = Inv.s.jar; }
            else if (k === 'cmp') { ico = '♻️'; q = Inv.s.cmp; }
            else if (isSeed && ck) { ico = `📦${CROPS[ck].i}`; q = Inv.s[ck]; }
            else if (isFruit && ck) { ico = CROPS[ck].i; q = Inv.f[ck][1] + Inv.f[ck][2] + Inv.f[ck][3]; }
            else if (isCooked && ck && RECIPES[ck]) { ico = RECIPES[ck].i; q = Inv.cooked[ck] || 0; }
            else { ico = '❓'; q = 0; }
            s.innerHTML = `<div class="icon">${ico}</div><div class="qty">${q}</div>`;
            s.onclick = () => { this.sel = k; synth.btn(); this.hud(); };
            c.appendChild(s);
        }); Inv.save();
    }

    oJ() {
        synth.pop(); document.getElementById('journal-menu').classList.add('active');
        const c = document.getElementById('journal-content'); c.innerHTML = '';
        const rows = [
            { label: '💰 Total Money Earned', value: `${Inv.lifetimeMoney}g` },
            { label: '🌾 Total Crops Harvested', value: Inv.lifetimeCrops },
            { label: '🦛 Agus (Capybara) Level', value: `LV${Inv.agusLvl} (${Inv.agusExp} EXP)` },
            { label: '⛒️ Hoe Proficiency', value: `LV${Inv.hoeProficiency}/5 (${Inv.hoeUses} uses)` },
            { label: '🤝 Bang Toyib Trust', value: `${Inv.toyibTrust} trades${Inv.toyibTrust >= 5 ? ' — DISCOUNT ACTIVE!' : ''}` },
            { label: '🍀 Lucky Day', value: Inv.luckyDay ? 'ACTIVE TODAY' : 'Inactive' },
            { label: '📊 Player Level', value: `LV${Inv.lvl} (${Inv.exp} EXP)` },
            { label: '🌱 Skills Unlocked', value: Object.entries(Inv.sk).filter(([,v])=>v).map(([k])=>k.toUpperCase()).join(', ') || 'None' },
            { label: '📾 Well Used Today', value: Inv.wellUsed ? 'YES' : 'NO' },
            { label: '🌍 Season', value: SEASONS[Inv.si] },
        ];
        rows.forEach(r => { const d = document.createElement('div'); d.className = 'item-card'; d.innerHTML = `<div class="item-info"><strong>${r.label}</strong><span style="color:#2ecc71;font-size:12px">${r.value}</span></div>`; c.appendChild(d); });
    }
    detectGiants() {
        this.giants = [];
        const step = 80, grid = {}, checked = new Set();
        this.plots.forEach((p, i) => grid[`${p.x},${p.y}`] = i);
        this.plots.forEach((p, i) => {
            if (!p.p || p.p.s !== 3) return;
            const key = `${p.x},${p.y}`; if (checked.has(key)) return;
            const type = p.p.t; const group = []; let valid = true;
            for (let dy = 0; dy < 3 && valid; dy++) for (let dx = 0; dx < 3 && valid; dx++) {
                const ni = grid[`${p.x + dx * step},${p.y + dy * step}`];
                if (ni === undefined || !this.plots[ni].p || this.plots[ni].p.s !== 3 || this.plots[ni].p.t !== type) valid = false;
                else group.push(ni);
            }
            if (valid && group.length === 9) { this.giants.push({ type, cx: p.x + step, cy: p.y + step, indices: group }); group.forEach(gi => checked.add(`${this.plots[gi].x},${this.plots[gi].y}`)); }
        });
    }
    checkCol(nx, ny) {
        if (!this.go && nx > 770 && nx < 810 && ny > 430 && ny < 530) return true;
        for (let c of this.colliders) if (nx > c.x && nx < c.x + c.w && ny > c.y && ny < c.y + c.h) return true;
        for (let o of this.orn) if (nx > o.x - o.w / 2 && nx < o.x + o.w / 2 && ny > o.y - o.h / 2 && ny < o.y + o.h / 2) return true;
        for (let m of this.machines) if (nx > m.x && nx < m.x + 60 && ny > m.y && ny < m.y + 60) return true;
        return false;
    }
    update(dt, t) {
        if (this.sum) return;
        let dx = 0, dy = 0; this.mv = false; const spd = (Inv.st < 15 ? 150 : 380) * (Inv.sk.sp ? 1.1 : 1);
        if (this.keys['KeyW'] || this.keys['ArrowUp']) { dy -= 1; this.f = 3; this.mv = true; } if (this.keys['KeyS'] || this.keys['ArrowDown']) { dy += 1; this.f = 0; this.mv = true; }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) { dx -= 1; this.f = 1; this.mv = true; } if (this.keys['KeyD'] || this.keys['ArrowRight']) { dx += 1; this.f = 2; this.mv = true; }
        if (this.mv) {
            const l = Math.sqrt(dx * dx + dy * dy); if (l > 0) {
                let nx = this.px + (dx / l) * spd * dt, ny = this.py + (dy / l) * spd * dt;
                if (!this.checkCol(nx, ny)) { this.px = nx; this.py = ny; } else if (!this.checkCol(nx, this.py)) { this.px = nx; } else if (!this.checkCol(this.px, ny)) { this.py = ny; }
                this.wt += dt * 15; if (this.wt % 4 < 0.2) {
                    synth.step((this.px > 780 && this.px < 2320) ? 'asphalt' : (SEASONS[Inv.si] === 'Winter' ? 'snow' : 'grass')); this.prt(this.px, this.py + 20, 'rgba(0,0,0,0.1)', 'dust');
                    if (!(this.px > 780 && this.px < 2320)) { this.ftt += dt; if (this.ftt > 0.2) { this.trails.push({ x: this.px, y: this.py + 15, a: 0.6 }); this.ftt = 0; } }
                }
            }
            Inv.st -= dt * 1.5 * (Inv.sk.sp ? 0.8 : 1);
            if (Inv.st < 15) { this.cam.sh = 2; if (t % 1000 < 20) synth.heartbeat(); if (t % 2000 < 20) synth.breath(); }
        } else this.wt += dt * 3;
        this.trails.forEach(f => f.a -= dt * 0.3); this.trails = this.trails.filter(f => f.a > 0);
        if (this.keys['Space'] && this.sel === 'hoe' && Inv.hoeL > 1) { const chargeSpd = 1.5 * (1 + Inv.hoeProficiency * 0.1); this.charge += dt * chargeSpd * this.chargeDir; if (this.charge > 1) { this.charge = 1; this.chargeDir = -1; } if (this.charge < 0) { this.charge = 0; this.chargeDir = 1; } } else { this.charge = 0; }
        if (Inv.buffTimer > 0) { Inv.buffTimer -= dt; if (Inv.buffTimer <= 0) { Inv.buffTimer = 0; Inv.activeBuff = null; this.hud(); } }
        const dW = Math.hypot(this.px - 180, this.py - 400), dM = Math.hypot(this.px - 2500, this.py - 1650);
        if (dW < 400 && Math.random() < 0.05) synth.water(Math.max(0.001, 0.04 * (1 - dW / 400)));
        if (dM < 400) synth.mktAmb(Math.max(0.001, 0.03 * (1 - dM / 400)));
        this.px = Math.max(30, Math.min(3970, this.px)); this.py = Math.max(30, Math.min(3970, this.py));
        const cxT = (this.px - this.cw / 2) | 0, cyT = (this.py - this.ch / 2) | 0;
        this.cam.x += (cxT - this.cam.x) * 5 * dt; this.cam.y += (cyT - this.cam.y) * 5 * dt;
        if (this.cam.sh > 0) { this.cam.x += (Math.random() - .5) * this.cam.sh; this.cam.y += (Math.random() - .5) * this.cam.sh; this.cam.sh *= 0.9; if (this.cam.sh < 0.1) this.cam.sh = 0; }
        const s = SEASONS[Inv.si];
        if (this.wea === 'rain' || this.wea === 'storm') {
            this.ri = Math.min(1, this.ri + dt); const amt = this.wea === 'storm' ? 2 : 1; this.drops.forEach(d => { d.y += d.v * dt * amt; d.x -= (s === 'Winter' ? 20 : 80) * dt * amt; if (d.y > this.cam.y + this.ch + 50) { d.y = this.cam.y - 100; d.x = this.cam.x + Math.random() * this.cw + 300; } });
            if (Math.random() < (this.wea === 'storm' ? 0.1 : 0.04)) synth.rain();
            if (this.wea === 'storm') { this.plots.forEach(p => { if (p.w < 1) p.w += dt * 0.5; }); if (Math.random() < 0.005) { this.flash = 0.1; synth.thunder(); } }
        }
        else { this.ri = Math.max(0, this.ri - dt); }
        if (this.flash > 0) this.flash -= dt;
        if (Inv.st < 100) Inv.st += dt * 0.5;
        this.plots.forEach(p => {
            if (p.p && p.p.s < 3) {
                if (p.w > 0) { p.p.g += (dt / CROPS[p.p.t].gt) * (CROPS[p.p.t].s === s ? 2 : 0.5) * (this.ir ? 0.6 : 1); p.w -= dt * 0.07; }
                if (p.p.g >= 1) p.p.s = 3; else if (p.p.g >= 0.66) p.p.s = 2; else if (p.p.g >= 0.33) p.p.s = 1;
            }
        });
        const hr = (this.gt % 120000) / 120000 * 24; synth.setAmb(hr, this.wea);
        this.machines.forEach(m => {
            if (m.t === 'jar' && m.item && m.rd < 1) { m.rd += dt * 0.05; }
            else if (m.t === 'cmp' && m.count >= 3 && m.rd < 1) { m.rd += dt * 0.05; }
            else if (m.t === 'spr' && hr > 5.9 && hr < 6.1 && !this.sprDone) {
                for (let p of this.plots) if (Math.abs(p.x - m.x) <= 120 && Math.abs(p.y - m.y) <= 120) { if (p.w < 1) { p.w = 1; this.prt(p.x + 30, p.y + 30, '#3498db', 'water'); synth.water(0.01); } }
            }
        });
        if (hr >= 6.0 && hr < 6.1) this.sprDone = true; else if (hr >= 6.1) this.sprDone = false;
        this.pts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.type === 'water' || p.type === 'leaf') p.vy += 800 * dt; p.l -= dt * (p.type === 'dust' ? 3 : 1.5); }); this.pts = this.pts.filter(p => p.l > 0);
        this.ftx.forEach(f => { f.y -= 40 * dt; f.l -= dt; }); this.ftx = this.ftx.filter(f => f.l > 0);
        this.npcMgr.update(dt);
        this.gt += dt * 1000;
        this.detectGiants();
        const fHr = (this.gt % 120000) / 120000 * 24;
        if (SEASONS[Inv.si] === 'Summer' && (fHr > 19 || fHr < 5)) {
            if (this.fireflies.length < 18 && Math.random() < 0.15) {
                const a1 = 1 + Math.random() * 3, a2 = 1 + Math.random() * 3, b1 = 0.5 + Math.random() * 2, b2 = 0.5 + Math.random() * 2;
                this.fireflies.push({ x: Math.random() * 3800 + 100, y: Math.random() * 3800 + 100, a1, a2, b1, b2, ph: Math.random() * Math.PI * 2, A: 60 + Math.random() * 100, B: 40 + Math.random() * 80, ox: 0, oy: 0, l: 1 });
            }
        } else { this.fireflies.forEach(f => f.l -= dt * 0.3); }
        const fT = this.lt / 1000;
        this.fireflies.forEach(f => { f.ox = Math.sin(f.a1 * fT + f.ph) * f.A + Math.cos(f.b1 * fT) * (f.A * 0.4); f.oy = Math.sin(f.a2 * fT + f.ph * 1.3) * f.B + Math.cos(f.b2 * fT + 1) * (f.B * 0.3); f.l = Math.max(0, f.l); });
        this.fireflies = this.fireflies.filter(f => f.l > 0);
        // Ornament shake decay
        this.orn.forEach(o => { if (o.shk > 0) o.shk -= dt * 2; if (o.shk < 0) o.shk = 0; });
        let xt = '', shw = false, twx = this.cw / 2, twy = this.ch - 200;
        const tr = this.npcMgr.traders[0];
        if (tr.st === 1 || tr.st === 2) { if (Math.hypot(this.px - tr.x, this.py - tr.y) < 80) { xt = `[SPACE] SELL ${tr.t.toUpperCase()} (1.5x)`; shw = true; twx = tr.x - this.cam.x; twy = tr.y - this.cam.y - 80; } }
        if (!shw) {
            if (this.px > 2200 && this.px < 2350 && this.py > 450 && this.py < 570) { xt = '[SPACE] SHOP'; shw = true; twx = 2300 - this.cam.x; twy = 430 - this.cam.y; }
            else if (this.px > 2200 && this.px < 2350 && this.py > 1450 && this.py < 1570) { xt = '[SPACE] MARKET'; shw = true; twx = 2300 - this.cam.x; twy = 1430 - this.cam.y; }
            else if (Math.hypot(this.px - 780, this.py - 480) < 80) { xt = '[SPACE] GATE'; shw = true; twx = 780 - this.cam.x; twy = 420 - this.cam.y; }
            else if (Math.hypot(this.px - 2200, this.py - 480) < 80) { xt = '[SPACE] QUEST BOARD'; shw = true; twx = 2200 - this.cam.x; twy = 440 - this.cam.y; }
            else if (Math.hypot(this.px - 220, this.py - 450) < 80) { xt = '[SPACE] DRINK (Well)'; shw = true; twx = 220 - this.cam.x; twy = 370 - this.cam.y; }
            else {
                for (let m of this.machines) { if (Math.hypot(this.px - (m.x + 30), this.py - (m.y + 30)) < 60) { if (m.t === 'jar') { xt = m.item ? (m.rd >= 1 ? '[SPACE] HARVEST ARTISAN' : 'PROCESSING...') : '[SPACE] INSERT CROP'; } else if (m.t === 'cmp') { xt = m.count >= 3 && m.rd >= 1 ? '[SPACE] COLLECT FERTILIZER' : `[SPACE] ADD CROP (${m.count || 0}/3)`; } shw = true; twx = m.x + 30 - this.cam.x; twy = m.y - 10 - this.cam.y; break; } }
                if (!shw) { for (let o of this.orn) {
                    if (o.t === 'tree' && Math.hypot(this.px - o.x, this.py - o.y) < 65) { xt = '[SPACE] SHAKE TREE'; shw = true; twx = o.x - this.cam.x; twy = o.y - 100 - this.cam.y; break; }
                    if (o.t === 'campfire' && Math.hypot(this.px - o.x, this.py - o.y) < 70) { xt = '[SPACE] COOK FOOD 🔥'; shw = true; twx = o.x - this.cam.x; twy = o.y - 60 - this.cam.y; break; }
                } }
                if (!shw) { for (let p of this.plots) { if (Math.hypot(this.px - (p.x + 30), this.py - (p.y + 30)) < 70) { if (this.sel === 'water') { xt = Inv.waterL >= 2 ? '[HOLD SPACE] COPPER CAN (3-PLOT)' : (p.w >= 1 ? '[SPACE] WATER (RISKY!)' : '[SPACE] WATER'); } else if (p.p && p.p.s >= 3 && this.sel === 'hoe') { const inGiant = this.giants.some(g => g.indices.includes(this.plots.indexOf(p))); xt = inGiant ? '[SPACE] HARVEST GIANT CROP!' : '[SPACE] HARVEST'; } else if (!p.p && this.sel.startsWith('seed_') && Inv.s[this.sel.slice(5)] > 0) { xt = '[SPACE] PLANT SEED'; } else if (!p.p && this.sel === 'fert' && Inv.s.fert > 0) { xt = '[SPACE] FERTILIZE'; } shw = true; twx = p.x + 32 - this.cam.x; twy = p.y - 20 - this.cam.y; break; } } }
            }
        }
        if (!shw && this.keys['KeyQ']) { xt = '[Q] DROP ITEM'; shw = true; }
        this.tt.innerText = xt; this.tt.classList.toggle('hidden', !shw);
        if (shw) { this.tt.style.left = twx + 'px'; this.tt.style.top = twy + 'px'; }
        document.getElementById('ui-season-icon').innerText = S_ICONS[s];
    }
    drwO(ctx, o, cx, cy, shX) {
        ctx.save(); ctx.translate((o.x - cx) | 0, (o.y - cy) | 0);
        if (o.t === 'tree') {
            const s = SEASONS[Inv.si], c1 = s === 'Autumn' ? '#d35400' : (s === 'Winter' ? '#fff' : '#1b5e20'), c2 = s === 'Autumn' ? '#e67e22' : (s === 'Winter' ? '#ecf0f1' : '#2ecc71');
            const sw = o.shk > 0 ? Math.sin(this.lt / 30) * o.shk * 15 : 0;
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(shX, 0, 35, 12, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#4e342e'; ctx.fillRect(-12, -60, 24, 60); ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(sw, -75, 55, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(-15 + sw, -90, 40, 0, Math.PI * 2); ctx.fill();
        } else if (o.t === 'board') {
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(shX, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5d4037'; ctx.fillRect(-20, -20, 40, 40); ctx.fillStyle = '#f1c40f'; ctx.fillRect(-15, -15, 10, 15); ctx.fillStyle = '#fff'; ctx.fillRect(0, -10, 15, 20); if (!Inv.qst.d) { ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(0, -30, 5, 0, Math.PI * 2); ctx.fill(); }
        } else if (o.t === 'well') {
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(shX, 0, 45, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#535c68'; ctx.fillRect(-40, -30, 80, 30); ctx.fillStyle = '#130f40'; ctx.beginPath(); ctx.ellipse(0, -30, 35, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-50, -80); ctx.lineTo(0, -110); ctx.lineTo(50, -80); ctx.fill();
        } else if (o.t === 'street_lamp') {
            ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(shX, 0, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#2c3e50'; ctx.fillRect(-3, -90, 6, 90);
            ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(22, -90); ctx.lineTo(22, -95); ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = '#1a252f'; ctx.fillRect(-3, -90, 6, 12);
            ctx.fillStyle = '#f39c12'; ctx.fillRect(15, -100, 14, 10); ctx.fillRect(16, -99, 12, 8);
            ctx.fillStyle = 'rgba(255,220,80,0.9)'; ctx.fillRect(17, -98, 10, 6);
            ctx.fillStyle = '#c0392b'; ctx.fillRect(15, -102, 14, 3);
            ctx.strokeStyle = '#95a5a6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(3, -20); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-3, -50); ctx.lineTo(3, -50); ctx.stroke();
        } else if (o.t === 'bench') {
            ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(shX, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1a252f'; ctx.fillRect(-20, -6, 4, 15); ctx.fillRect(16, -6, 4, 15); ctx.fillRect(-10, -4, 3, 13); ctx.fillRect(7, -4, 3, 13);
            ctx.fillStyle = '#6d4c41'; ctx.fillRect(-22, -20, 44, 8); ctx.fillStyle = '#795548'; ctx.fillRect(-22, -20, 14, 8); ctx.fillRect(-4, -20, 14, 8);
            ctx.fillStyle = '#5d4037'; ctx.fillRect(-22, -21, 44, 2); ctx.fillRect(-22, -13, 44, 2);
            ctx.fillStyle = '#6d4c41'; ctx.fillRect(-20, -34, 40, 6); ctx.fillStyle = '#5d4037'; ctx.fillRect(-20, -35, 40, 2); ctx.fillRect(-20, -28, 40, 2);
            ctx.fillStyle = '#1a252f'; ctx.fillRect(-18, -34, 3, 15); ctx.fillRect(15, -34, 3, 15);
        } else if (o.t === 'crate') {
            ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(shX, 0, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#8d6e63'; ctx.fillRect(-16, -32, 32, 32);
            ctx.fillStyle = '#6d4c41'; ctx.fillRect(-16, -32, 32, 5); ctx.fillRect(-16, -10, 32, 5); ctx.fillRect(-16, -19, 32, 3);
            ctx.fillStyle = '#5d4037'; ctx.fillRect(-16, -32, 4, 32); ctx.fillRect(12, -32, 4, 32);
            ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 1; ctx.strokeRect(-16, -32, 32, 32);
            ctx.fillStyle = '#795548'; ctx.fillRect(-14, -27, 28, 2); ctx.fillRect(-14, -8, 28, 2);
        } else if (o.t === 'barrel') {
            ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(shX, 0, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#8d6e63';
            ctx.beginPath(); ctx.moveTo(-10, -5); ctx.bezierCurveTo(-13, -20, -13, -30, -10, -40); ctx.lineTo(10, -40); ctx.bezierCurveTo(13, -30, 13, -20, 10, -5); ctx.fill();
            ctx.fillStyle = '#795548'; ctx.beginPath(); ctx.ellipse(0, -5, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -40, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-11, -15); ctx.bezierCurveTo(-13, -20, -13, -25, -11, -30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(11, -15); ctx.bezierCurveTo(13, -20, 13, -25, 11, -30); ctx.stroke();
            ctx.fillStyle = '#a1887f'; ctx.beginPath(); ctx.arc(0, -22, 2, 0, Math.PI * 2); ctx.fill();
        } else if (o.t.startsWith('lamp')) {
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(shX, 0, 10, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#130f40'; ctx.fillRect(-4, -80, 8, 80); ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(0, -85, 8, 0, Math.PI * 2); ctx.fill();
            if (o.t === 'lamp_g') { ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -105, 20, 0, Math.PI * 2); ctx.stroke(); }
        } else if (o.t === 'campfire') {
            const flick = 0.6 + Math.sin(this.lt / 80 + o.x) * 0.4;
            const flick2 = 0.5 + Math.sin(this.lt / 60 + o.x * 0.5) * 0.5;
            ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(shX, 0, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#5d4037'; ctx.fillRect(-18, -8, 36, 8);
            ctx.fillStyle = '#4e342e'; ctx.save(); ctx.rotate(0.4); ctx.fillRect(-4, -25, 6, 22); ctx.restore();
            ctx.save(); ctx.rotate(-0.4); ctx.fillRect(-2, -25, 6, 22); ctx.restore();
            ctx.save(); ctx.globalAlpha = flick2 * 0.8;
            ctx.fillStyle = '#f39c12'; ctx.beginPath(); ctx.moveTo(-14, -5); ctx.quadraticCurveTo(-8, -30 * flick, 0, -5); ctx.fill();
            ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.moveTo(-10, -5); ctx.quadraticCurveTo(-6, -22 * flick, 0, -5); ctx.fill();
            ctx.fillStyle = '#f39c12'; ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(8, -28 * flick, 14, -5); ctx.fill();
            ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.moveTo(2, -5); ctx.quadraticCurveTo(7, -20 * flick, 12, -5); ctx.fill();
            ctx.globalAlpha = 1; ctx.restore();
            ctx.fillStyle = '#fff'; ctx.font = '10px "Press Start 2P"'; ctx.textAlign = 'center'; ctx.fillText('Campfire', 0, -42);
        }
        ctx.restore();
    }
    draw() {
        const ctx = this.ctx, cx = this.cam.x | 0, cy = this.cam.y | 0, t = this.lt, s = SEASONS[Inv.si];
        const cp = (this.gt % 120000) / 120000, hr = cp * 24, shX = (hr - 12) * 2;
        ctx.fillStyle = s === 'Winter' ? '#dff9fb' : '#27ae60'; ctx.fillRect(0, 0, this.cw, this.ch);
        this.trails.forEach(f => { ctx.globalAlpha = f.a; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(f.x - cx, f.y - cy, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; });
        ctx.fillStyle = '#535c68'; ctx.fillRect(800 - cx, 450 - cy, 1500, 120); ctx.fillRect(800 - cx, 1450 - cy, 1500, 120); ctx.fillRect(800 - cx, 450 - cy, 120, 1120);
        ctx.fillStyle = '#fff'; for (let i = 920; i < 2300; i += 80) { ctx.fillRect(i - cx, 505 - cy, 30, 10); ctx.fillRect(i - cx, 1505 - cy, 30, 10); }
        for (let i = 570; i < 1450; i += 80) { ctx.fillRect(855 - cx, i - cy, 10, 30); }
        ctx.fillStyle = '#8d6e63'; ctx.fillRect(2300 - cx, 350 - cy, 400, 400); ctx.fillStyle = '#5d4037'; ctx.fillRect(2320 - cx, 370 - cy, 360, 360);
        ctx.fillStyle = '#535c68'; ctx.fillRect(2300 - cx, 1350 - cy, 400, 400); ctx.fillStyle = '#34495e'; ctx.fillRect(2320 - cx, 1370 - cy, 360, 360);
        ctx.fillStyle = '#1e272e'; ctx.fillRect(2300 - cx, 500 - cy, 10, 40); ctx.fillRect(2300 - cx, 1500 - cy, 10, 40);
        ctx.fillStyle = '#f1c40f'; ctx.fillRect(2305 - cx, 515 - cy, 5, 10); ctx.fillRect(2305 - cx, 1515 - cy, 5, 10);
        ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(2250 - cx, 400 - cy); ctx.lineTo(2500 - cx, 250 - cy); ctx.lineTo(2750 - cx, 400 - cy); ctx.fill();
        ctx.fillStyle = '#8d6e63'; ctx.fillRect(200 - cx, 200 - cy, 600, 600); ctx.fillStyle = '#5d4037';
        for (let i = 200; i <= 800; i += 40) { ctx.fillRect(i - cx, 180 - cy, 12, 50); ctx.fillRect(i - cx, 770 - cy, 12, 50); ctx.fillRect(180 - cx, i - cy, 40, 12); if (i < 430 || i > 530) ctx.fillRect(780 - cx, i - cy, 40, 12); }
        ctx.fillStyle = '#a0522d'; ctx.fillRect(780 - cx, 430 - cy, 40, 100); if (!this.go) { ctx.fillStyle = '#3e2723'; ctx.fillRect(785 - cx, 435 - cy, 30, 90); }
        this.plots.forEach(p => {
            ctx.fillStyle = p.w > 0 ? '#2b1b17' : (p.hl < 0.5 ? '#8d6e63' : '#5d4037'); ctx.fillRect(p.x - cx, p.y - cy, 64, 64);
            if (this.sel === 'hoe' && Inv.hoeL > 1 && this.charge > 0 && Math.hypot(this.px - (p.x + 30), this.py - (p.y + 30)) < 120) { ctx.fillStyle = 'rgba(231,76,60,0.3)'; ctx.fillRect(p.x - cx, p.y - cy, 64, 64); }
        });
        const r = []; this.orn.forEach(o => r.push({ y: o.y, d: () => this.drwO(ctx, o, cx, cy, shX) }));
        this.machines.forEach(m => r.push({
            y: m.y + 60, d: () => {
                ctx.save(); ctx.translate(m.x - cx, m.y - cy);
                if (m.t === 'spr') { ctx.fillStyle = '#7f8c8d'; ctx.fillRect(25, 20, 10, 40); ctx.fillStyle = '#3498db'; ctx.fillRect(15, 10, 30, 10); }
                else if (m.t === 'jar') {
                    ctx.fillStyle = '#d35400'; ctx.beginPath(); ctx.ellipse(shX, 50, 25, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d35400'; ctx.fillRect(5, 20, 50, 30); ctx.fillStyle = '#f39c12'; ctx.fillRect(5, 10, 50, 10);
                    if (m.item) { ctx.fillStyle = m.rd >= 1 ? '#2ecc71' : '#e74c3c'; ctx.beginPath(); ctx.arc(30, 35, 5, 0, Math.PI * 2); ctx.fill(); }
                }
                else if (m.t === 'cmp') {
                    ctx.fillStyle = '#4a4a4a'; ctx.fillRect(5, 15, 50, 45); ctx.fillStyle = '#2ecc71'; ctx.fillRect(10, 10, 40, 10);
                    if (m.count > 0) { ctx.fillStyle = '#8BC34A'; ctx.fillRect(10, 25, (m.count / 3) * 35, 8); }
                    ctx.fillStyle = m.count >= 3 && m.rd >= 1 ? '#f1c40f' : '#555'; ctx.beginPath(); ctx.arc(30, 50, 6, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#fff'; ctx.font = '9px Press Start 2P'; ctx.textAlign = 'center'; ctx.fillText('CMP', 30, 65);
                } ctx.restore();
            }
        }));
        this.dropsObj.forEach(d => r.push({ y: d.y, d: () => { ctx.font = "20px Arial"; ctx.textAlign = "center"; ctx.fillText(CROPS[d.t].i, d.x - cx, d.y - cy); } }));
        this.plots.forEach(p => {
            if (p.p) {
                r.push({
                    y: p.y + 32, d: () => {
                        ctx.save(); ctx.translate(p.x + 32 - cx, p.y + 32 - cy); const sw = Math.sin(t / 400) * 4;
                        const cIdx = Object.keys(CROPS).indexOf(p.p.t);
                        const cImg = this.AM.get('crops');
                        if (p.p.s === 3) {
                            if (cImg) { ctx.drawImage(cImg, cIdx * 32, 32, 32, 32, sw - 16, -52, 32, 32); }
                            else { ctx.font = '32px Arial'; ctx.textAlign = 'center'; ctx.fillText(CROPS[p.p.t].i, sw, -40); if (t % 500 < 250) { ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(20, -50, 3, 0, Math.PI * 2); ctx.fill(); } }
                        } else {
                            if (cImg) { const growFrame = p.p.s < 1 ? 0 : (p.p.s < 2 ? 1 : 2); ctx.drawImage(cImg, cIdx * 32 + growFrame * 8, 0, 8, 32, sw - 4, -22, 8, 22); }
                            else { ctx.fillStyle = '#2ecc71'; ctx.fillRect(-4 + sw, -20, 8, 20); }
                        }
                        ctx.restore();
                    }
                });
            }
        });
        this.npcMgr.pushRenderables(r, ctx, cx, cy, t, shX);
        r.push({
            y: this.py, d: () => {
                const sx = (this.px - cx) | 0, sy = (this.py - cy) | 0;
                ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(shX, 0, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
                let sxS = 1, syS = Inv.st < 15 ? 0.8 : 1; if (this.mv) { sxS = 1 + Math.sin(this.wt) * 0.1; syS = 1 - Math.sin(this.wt) * 0.1; }
                ctx.save(); ctx.translate(sx, sy); ctx.scale(sxS, syS);
                const pImg = this.AM.get('player');
                if (pImg) {
                    const frame = this.mv ? ((this.wt * 4 | 0) % 4) : 0;
                    ctx.drawImage(pImg, frame * 64, this.f * 64, 64, 64, -32, -64, 64, 64);
                } else {
                    ctx.fillStyle = '#1abc9c'; ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-15, 0); ctx.lineTo(-5, 0); ctx.lineTo(-4, -20); ctx.fill();
                    ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(15, 0); ctx.lineTo(5, 0); ctx.lineTo(4, -20); ctx.fill();
                    ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.moveTo(-16, -45); ctx.lineTo(16, -45); ctx.lineTo(18, -20); ctx.lineTo(-18, -20); ctx.fill();
                    ctx.fillStyle = '#c0392b'; ctx.fillRect(-5, -45, 10, 25);
                    ctx.fillStyle = '#f1c40f'; ctx.fillRect(-12, -35, 24, 5); ctx.fillStyle = '#f39c12'; ctx.fillRect(-4, -37, 8, 9);
                    ctx.fillStyle = '#ffccaa'; ctx.beginPath(); ctx.arc(0, -55, 14, 0, Math.PI * 2); ctx.fill();
                    if (this.f === 0) { ctx.fillStyle = '#00d2d3'; ctx.beginPath(); ctx.arc(0, -60, 16, Math.PI, 0); ctx.fill(); ctx.fillRect(-16, -60, 32, 6); ctx.fillStyle = '#000'; ctx.fillRect(-6, -55, 3, 3); ctx.fillRect(3, -55, 3, 3); }
                    else if (this.f === 1) { ctx.fillStyle = '#00d2d3'; ctx.beginPath(); ctx.arc(-2, -60, 15, Math.PI, 0); ctx.fill(); ctx.fillRect(-17, -60, 30, 6); ctx.fillStyle = '#000'; ctx.fillRect(-8, -55, 3, 3); }
                    else if (this.f === 2) { ctx.fillStyle = '#00d2d3'; ctx.beginPath(); ctx.arc(2, -60, 15, Math.PI, 0); ctx.fill(); ctx.fillRect(-13, -60, 30, 6); ctx.fillStyle = '#000'; ctx.fillRect(5, -55, 3, 3); }
                    else { ctx.fillStyle = '#00d2d3'; ctx.beginPath(); ctx.arc(0, -55, 15, 0, Math.PI * 2); ctx.fill(); }
                }
                if (this.charge > 0) { ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(-25, -85, 50, 6); ctx.fillStyle = '#2ecc71'; ctx.fillRect(-25 + 35, -85, 10, 6); ctx.fillStyle = '#fff'; ctx.fillRect(-25 + 50 * this.charge - 1, -87, 2, 10); } ctx.restore();
            }
        });
        r.sort((a, b) => a.y - b.y).forEach(o => o.d());
        // Giant crop overlay
        const giantSet = new Set(this.giants.flatMap(g => g.indices));
        this.giants.forEach(g => {
            const allReady = g.indices.every(i => this.plots[i].p && this.plots[i].p.s >= 3);
            if (allReady) {
                ctx.save(); ctx.font = '80px Arial'; ctx.textAlign = 'center';
                const pulse = 1 + Math.sin(this.lt / 300) * 0.05;
                ctx.translate((g.cx - cx) | 0, (g.cy - cy - 60) | 0); ctx.scale(pulse, pulse);
                ctx.fillText(CROPS[g.type].i, 0, 0);
                ctx.font = 'bold 10px Press Start 2P'; ctx.fillStyle = '#f1c40f';
                ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText('GIANT', 0, 25); ctx.fillText('GIANT', 0, 25);
                ctx.restore();
            }
        });
        this.pts.forEach(p => { ctx.globalAlpha = p.l; ctx.fillStyle = p.c; ctx.fillRect((p.x - cx) | 0, (p.y - cy) | 0, p.s, p.s); ctx.globalAlpha = 1; });
        this.ftx.forEach(f => { ctx.globalAlpha = f.l; ctx.fillStyle = f.c; ctx.font = "bold 12px 'Press Start 2P'"; ctx.textAlign = "center"; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(f.t, (f.x - cx) | 0, (f.y - cy) | 0); ctx.fillText(f.t, (f.x - cx) | 0, (f.y - cy) | 0); ctx.globalAlpha = 1; });
        // Fireflies
        this.fireflies.forEach(f => { const pulse = 0.4 + Math.sin(this.lt / 200 * f.spd + f.ph) * 0.6; ctx.globalAlpha = f.l * pulse; ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc((f.x + f.ox - cx) | 0, (f.y + f.oy - cy) | 0, 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = f.l * pulse * 0.3; ctx.beginPath(); ctx.arc((f.x + f.ox - cx) | 0, (f.y + f.oy - cy) | 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; });
        let dk = 0; if (hr < 5 || hr > 19) dk = 0.85; else if (hr >= 5 && hr < 7) dk = 0.85 * (1 - (hr - 5) / 2); else if (hr >= 17 && hr <= 19) dk = 0.85 * ((hr - 17) / 2);
        if (this.wea === 'storm') dk = Math.max(dk, 0.6);
        if (this.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(0, 0, this.cw, this.ch); }
        else if (dk > 0.05) {
            this.lCtx.clearRect(0, 0, this.cw, this.ch); this.lCtx.fillStyle = `rgba(5,5,30,${dk})`; this.lCtx.fillRect(0, 0, this.cw, this.ch); this.lCtx.globalCompositeOperation = 'destination-out';
            const rad = this.sel === 'light' ? 600 : 200; const gr = this.lCtx.createRadialGradient(this.px - cx, this.py - cy - 35, 40, this.px - cx, this.py - cy - 35, rad); gr.addColorStop(0, `rgba(255,255,255,1)`); gr.addColorStop(1, 'rgba(255,255,255,0)');
            this.lCtx.fillStyle = gr; this.lCtx.beginPath(); this.lCtx.arc(this.px - cx, this.py - cy - 35, rad, 0, Math.PI * 2); this.lCtx.fill();
            this.orn.forEach(o => { if (o.t.startsWith('lamp') || o.t === 'street_lamp') { const lx = o.t === 'street_lamp' ? o.x + 22 - cx : o.x - cx; const ly = o.t === 'street_lamp' ? o.y - 97 - cy : o.y - cy - 105; const gl = this.lCtx.createRadialGradient(lx, ly, 6, lx, ly, 150); gl.addColorStop(0, 'rgba(255,220,80,1)'); gl.addColorStop(0.3, 'rgba(255,200,50,0.6)'); gl.addColorStop(1, 'rgba(255,180,0,0)'); this.lCtx.fillStyle = gl; this.lCtx.beginPath(); this.lCtx.arc(lx, ly, 150, 0, Math.PI * 2); this.lCtx.fill(); } });
            this.lCtx.globalCompositeOperation = 'source-over'; ctx.drawImage(this.lCvs, 0, 0);
        }
        const mS = 120, mX = 30, mY = this.ch - mS - 160, scale = mS / 4000;
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(mX, mY, mS, mS);
        ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 3; ctx.strokeRect(mX, mY, mS, mS);
        ctx.fillStyle = '#fff'; ctx.fillRect(mX + (this.px * scale) - 2, mY + (this.py * scale) - 2, 4, 4);
        this.plots.forEach(p => { if (p.p && p.p.s === 3) { ctx.fillStyle = '#2ecc71'; ctx.fillRect(mX + (p.x * scale), mY + (p.y * scale), 3, 3); } });
        if (this.npcMgr.traders[0].st > 0) { ctx.fillStyle = '#9b59b6'; ctx.fillRect(mX + (this.npcMgr.traders[0].x * scale) - 2, mY + (this.npcMgr.traders[0].y * scale) - 2, 4, 4); }
        this.npcMgr.npcs.forEach(n => { ctx.fillStyle = '#e74c3c'; ctx.fillRect(mX + (n.x * scale) - 1.5, mY + (n.y * scale) - 1.5, 3, 3); });
    }
    dDay() {
        if (this.isEndDay) return;
        this.isEndDay = true;
        this.sum = { rd: false };
        document.getElementById('ui-layer').style.filter = 'blur(5px)';
        synth.stopAmb();
        Inv.sold = 0;
        Inv.tick();
        this.wea = Inv.tomWea;
        this.irisActive = true;
        let irisR = Math.hypot(this.cw, this.ch);
        const irisCx = this.cw / 2, irisCy = this.ch / 2;
        const irisStep = () => {
            irisR -= Math.hypot(this.cw, this.ch) / 36;
            const ic = this.ctx;
            ic.save();
            ic.fillStyle = '#000';
            ic.fillRect(0, 0, this.cw, this.ch);
            if (irisR > 0) {
                ic.globalCompositeOperation = 'destination-out';
                ic.beginPath();
                ic.arc(irisCx, irisCy, irisR, 0, Math.PI * 2);
                ic.fill();
                ic.globalCompositeOperation = 'source-over';
            }
            ic.restore();
            if (irisR > 0) { requestAnimationFrame(irisStep); }
            else { this.irisActive = false; this._showDaySummary(); }
        };
        requestAnimationFrame(irisStep);
    }
    _showDaySummary() {
        Inv.tomWea = Math.random() < 0.1 ? 'storm' : (Math.random() < 0.4 ? 'rain' : 'clear');
        const ks = Object.keys(CROPS); const tk = ks[(Math.random() * ks.length) | 0];
        Inv.qst = { t: tk, qt: 2 + ((Math.random() * 4) | 0), ql: 1 + ((Math.random() * 3) | 0), r: (CROPS[tk].sp * 5) | 0, d: 0 };
        let ov = document.getElementById('summary-overlay');
        if (ov) ov.remove();
        ov = document.createElement('div');
        ov.id = 'summary-overlay';
        document.body.appendChild(ov);
        ov.innerHTML = `<h1 style="color:#f1c40f">DAY ${this.day} CONCLUDED</h1><p>Gross Revenue: 💰${Inv.m}</p><p>Level: ${Inv.lvl} | EXP: ${Inv.exp}</p><p style="color:#bdc3c7;font-size:10px">Tomorrow: ${Inv.tomWea.toUpperCase()}</p><button class="btn-primary" id="btn-next">WAKE UP (05:00)</button>`;
        setTimeout(() => ov.classList.add('active'), 50);
        const btn = ov.querySelector('#btn-next');
        btn.style.pointerEvents = 'auto';
        btn.style.position = 'relative';
        btn.style.zIndex = '100001';
        btn.onclick = () => {
            ov.remove();
            this.isEndDay = false;
            this.sum = null;
            this.day++;
            this.gt = 42000;
            Inv.st = 100;
            if (Inv.activeEvent && Inv.activeEvent.id === 'blight') {
                this.plots.forEach(p => { p.hl = Math.max(0.1, (p.hl || 1) - 0.3); });
            }
            if (Inv.activeEvent && Inv.activeEvent.id === 'merchant') {
                const tr = this.npcMgr.traders[0]; if (tr) { tr.x = 2280; tr.y = 1000; tr.st = 1; }
            }
            this.hud();
            Inv.save();
            synth.rooster();
            synth.amb();
            document.getElementById('ui-layer').style.filter = 'none';
            if (Inv.activeEvent) {
                this.showToast(`DAY ${this.day} — ${Inv.activeEvent.label}`, Inv.activeEvent.desc);
            } else {
                this.showToast(`DAY ${this.day} — Good Morning!`, `Weather: ${this.wea.toUpperCase()}`);
            }
        };
    }
    showToast(title, subtitle) {
        const el = document.createElement('div');
        el.className = 'game-toast';
        el.innerHTML = `<div class="toast-title">${title}</div><div class="toast-sub">${subtitle}</div>`;
        document.body.appendChild(el);
        requestAnimationFrame(() => { requestAnimationFrame(() => { el.classList.add('toast-in'); }); });
        setTimeout(() => { el.classList.remove('toast-in'); el.classList.add('toast-out'); setTimeout(() => el.remove(), 700); }, 4000);
    }
    loop(t) {
        const dt = Math.min((t - this.lt) / 1000, 0.1); this.lt = t;
        if (this.hitstop > 0) { this.hitstop -= dt; this.draw(); requestAnimationFrame(this.loop.bind(this)); return; }
        if (!this.sum && !this.irisActive) {
            if (this.gt >= 120000 && !this.isEndDay) { this.dDay(); }
            const rawHr = ((this.gt % 120000) / 120000) * 24;
            const hh = Math.floor(rawHr).toString().padStart(2, '0');
            const mm = (Math.floor((rawHr % 1) * 6) * 10).toString().padStart(2, '0');
            document.getElementById('ui-time').innerText = `${hh}:${mm}`;
            document.getElementById('ui-season').innerText = SEASONS[Inv.si];
            document.getElementById('ui-money').innerText = Inv.m;
            document.getElementById('ui-lvl').innerText = Inv.lvl;
            this.update(dt, t);
        }
        if (!this.irisActive) this.draw();
        requestAnimationFrame(this.loop.bind(this));
    }
}