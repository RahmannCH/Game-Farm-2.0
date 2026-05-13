const CROPS = {
    tomato:  { n: 'Tomato',  i: '🍅', bp: 10,  sp: 25,  gt: 15, c: '#e74c3c', s: 'Summer', id: 'tomato'  },
    rose:    { n: 'Rose',    i: '🌹', bp: 50,  sp: 120, gt: 35, c: '#fd79a8', s: 'Spring', id: 'rose'    },
    carrot:  { n: 'Carrot',  i: '🥕', bp: 5,   sp: 12,  gt: 10, c: '#e67e22', s: 'Winter', id: 'carrot'  },
    wheat:   { n: 'Wheat',   i: '🌾', bp: 20,  sp: 55,  gt: 25, c: '#f1c40f', s: 'Summer', id: 'wheat'   },
    pumpkin: { n: 'Pumpkin', i: '🎃', bp: 100, sp: 300, gt: 50, c: '#d35400', s: 'Autumn', id: 'pumpkin' }
};
const ARTISAN = {
    tomato:  { n: 'Tomato Paste',  i: '🥫', m: 2.5 },
    rose:    { n: 'Rose Perfume',  i: '🧪', m: 3.0 },
    carrot:  { n: 'Carrot Cake',   i: '🍰', m: 2.0 },
    wheat:   { n: 'Artisan Bread', i: '🍞', m: 2.5 },
    pumpkin: { n: 'Pumpkin Soup',  i: '🍲', m: 2.0 }
};
const ITEMS = {
    branch:    { n: 'Branch',     i: '🪵', sp: 8,  id: 'branch'    },
    wildFruit: { n: 'Wild Fruit', i: '🍇', sp: 20, id: 'wildFruit' }
};
const RECIPES = {
    tomato_soup:    { n: 'Tomato Soup',    i: '🍵', req: { tomato: 2,   quality: 1 }, stamina: 40, buff: 'speed',  buffDur: 60,  price: 60  },
    carrot_stew:    { n: 'Carrot Stew',    i: '🥘', req: { carrot: 3,   quality: 1 }, stamina: 30, buff: null,     buffDur: 0,   price: 40  },
    pumpkin_pie:    { n: 'Pumpkin Pie',    i: '🥧', req: { pumpkin: 1,  quality: 2 }, stamina: 60, buff: 'lucky',  buffDur: 120, price: 150 },
    wheat_porridge: { n: 'Wheat Porridge', i: '🫕', req: { wheat: 2,    quality: 1 }, stamina: 25, buff: null,     buffDur: 0,   price: 35  }
};
const SEASONS  = ['Spring', 'Summer', 'Autumn', 'Winter'];
const S_ICONS  = { Spring: '🌸', Summer: '☀️', Autumn: '🍂', Winter: '❄️' };
const DAILY_EVENTS = [
    { id: 'tomBoom',   label: 'Tomato Boom',    desc: 'Tomato sell price x2 today!',         apply(mp) { mp.tomato = (mp.tomato * 2) | 0; } },
    { id: 'roseRush',  label: 'Rose Rush',       desc: 'Rose sell price x2 today!',           apply(mp) { mp.rose   = (mp.rose   * 2) | 0; } },
    { id: 'harvest',   label: 'Bumper Harvest',  desc: '+20% sell price on all crops today!', apply(mp) { Object.keys(mp).forEach(k => mp[k] = (mp[k] * 1.2) | 0); } },
    { id: 'blight',    label: 'Soil Blight',     desc: 'All soil health reduced. Farm with care!', apply() {} },
    { id: 'lucky',     label: 'Lucky Day',        desc: 'Gold crop chance +15% today!',        apply() {} },
    { id: 'merchant',  label: 'Merchant Arrival', desc: 'Bang Toyib arrives early today!',    apply() {} },
    { id: 'windfall',  label: 'Windfall',         desc: '+50g found on the road!',             apply() {} },
    { id: 'drought',   label: 'Drought Warning',  desc: 'Crops lose hydration 2x faster!',    apply() {} },
];

const Inv = {
    m: 200, st: 100,
    s: { tomato: 5, rose: 0, carrot: 0, wheat: 0, pumpkin: 0, fert: 5, spr: 0, jar: 0, cmp: 0 },
    f: {
        tomato:  { 1: 0, 2: 0, 3: 0, a: 0 },
        rose:    { 1: 0, 2: 0, 3: 0, a: 0 },
        carrot:  { 1: 0, 2: 0, 3: 0, a: 0 },
        wheat:   { 1: 0, 2: 0, 3: 0, a: 0 },
        pumpkin: { 1: 0, 2: 0, 3: 0, a: 0 }
    },
    cooked: {},
    items: { branch: 0, wildFruit: 0 },
    mp: {}, si: 0, petN: 'Agus', petSt: 0, catN: 'Ujang', hoeL: 1, waterL: 1, sold: 0,
    exp: 0, lvl: 1, sp: 0, sk: { gt: 0, sp: 0, hg: 0 }, qst: null, tomWea: 'clear',
    wellUsed: false, luckyDay: false,
    agusExp: 0, agusLvl: 1,
    toyibTrust: 0,
    hoeUses: 0, hoeProficiency: 0,
    lifetimeMoney: 0, lifetimeCrops: 0,
    activeEvent: null,
    activeBuff: null, buffTimer: 0,
    villaPurchased: false,
    _slot: 1,

    _key() { return `ufs_save_slot_${this._slot}`; },

    save() {
        localStorage.setItem(this._key(), JSON.stringify({
            m: this.m, st: this.st, s: this.s, f: this.f, mp: this.mp, si: this.si,
            pn: 'Agus', cn: 'Ujang', hl: this.hoeL, wl: this.waterL, ps: this.petSt,
            ex: this.exp, lv: this.lvl, sp: this.sp, sk: this.sk, qs: this.qst, tw: this.tomWea,
            wu: this.wellUsed, ld: this.luckyDay,
            ae: this.agusExp, al: this.agusLvl,
            tt: this.toyibTrust,
            hu: this.hoeUses, hp: this.hoeProficiency,
            lm: this.lifetimeMoney, lc: this.lifetimeCrops,
            it: this.items,
            ev: this.activeEvent,
            ck: this.cooked,
            vp: this.villaPurchased
        }));
    },

    load(slot) {
        this._slot = slot || 1;
        const legacyRaw = localStorage.getItem('ufs1_f_vOmPro');
        if (legacyRaw && !localStorage.getItem('ufs_save_slot_1')) {
            localStorage.setItem('ufs_save_slot_1', legacyRaw);
            localStorage.removeItem('ufs1_f_vOmPro');
        }
        try {
            const d = JSON.parse(localStorage.getItem(this._key()));
            if (d) {
                this.m = d.m; this.st = d.st; this.s = d.s; this.f = d.f;
                this.mp = d.mp || {}; this.si = d.si || 0; this.hoeL = d.hl || 1;
                this.waterL = d.wl || 1;
                this.petSt = d.ps || 0; this.exp = d.ex || 0; this.lvl = d.lv || 1;
                this.sp = d.sp || 0; this.sk = d.sk || { gt: 0, sp: 0, hg: 0 };
                this.qst = d.qs || null; this.tomWea = d.tw || 'clear';
                this.wellUsed = d.wu || false; this.luckyDay = d.ld || false;
                this.agusExp = d.ae || 0; this.agusLvl = d.al || 1;
                this.toyibTrust = d.tt || 0;
                this.hoeUses = d.hu || 0; this.hoeProficiency = d.hp || 0;
                this.lifetimeMoney = d.lm || 0; this.lifetimeCrops = d.lc || 0;
                this.items = d.it || { branch: 0, wildFruit: 0 };
                this.activeEvent = d.ev || null;
                this.cooked = d.ck || {};
                this.villaPurchased = d.vp || false;
            }
        } catch (e) {}
        this.petN = 'Agus'; this.catN = 'Ujang';
        if (!Object.keys(this.mp).length) Object.keys(CROPS).forEach(k => this.mp[k] = CROPS[k].sp);
        Object.keys(CROPS).forEach(k => {
            if (this.s[k] === undefined) this.s[k] = 0;
            if (!this.mp[k]) this.mp[k] = CROPS[k].sp;
            if (!this.f[k]) this.f[k] = { 1: 0, 2: 0, 3: 0, a: 0 };
            if (typeof this.f[k][1] === 'undefined') this.f[k][1] = 0;
            if (typeof this.f[k][2] === 'undefined') this.f[k][2] = 0;
            if (typeof this.f[k][3] === 'undefined') this.f[k][3] = 0;
            if (typeof this.f[k].a === 'undefined') this.f[k].a = 0;
        });
        Object.keys(RECIPES).forEach(k => { if (!this.cooked[k]) this.cooked[k] = 0; });
        if (this.s.fert === undefined) this.s.fert = 5;
        if (this.s.spr === undefined)  this.s.spr  = 0;
        if (this.s.jar === undefined)   this.s.jar  = 0;
        if (this.s.cmp === undefined)   this.s.cmp  = 0;
        if (!this.items)   this.items   = { branch: 0, wildFruit: 0 };
        if (!this.sk)  this.sk  = { gt: 0, sp: 0, hg: 0 };
        if (!this.qst) this.qst = { t: 'tomato', qt: 5, ql: 1, r: 100, d: 0 };
    },

    tick() {
        Object.keys(this.mp).forEach(k => this.mp[k] = Math.max(5, (CROPS[k].sp * (0.6 + Math.random() * 0.8)) | 0));
        const ev = DAILY_EVENTS[(Math.random() * DAILY_EVENTS.length) | 0];
        this.activeEvent = { id: ev.id, label: ev.label, desc: ev.desc };
        ev.apply(this.mp);
        if (ev.id === 'blight') { this._blightPending = true; }
        if (ev.id === 'lucky') { this.luckyDay = true; }
        if (ev.id === 'windfall') { this.m += 50; }
        this.si = (this.si + 1) % 4;
        this.wellUsed = false;
        this.activeBuff = null; this.buffTimer = 0;
        this.save();
    },

    addExp(e) {
        this.exp += e;
        const nx = (Math.sqrt(this.exp / 50) | 0) + 1;
        if (nx > this.lvl) { this.sp += (nx - this.lvl); this.lvl = nx; synth.chime(); }
        this.save();
    }
};