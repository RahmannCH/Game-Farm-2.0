document.getElementById('btn-start').onclick = () => {
    synth.init();
    synth.btn();
    document.getElementById('start-screen').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('ui-layer').style.display = 'flex';
        Inv.load();
        Inv.m = parseInt(Inv.m, 10) || 200;
        Object.keys(CROPS).forEach(k => {
            if (typeof Inv.s[k] !== 'number' || isNaN(Inv.s[k])) Inv.s[k] = 0;
            if (!Inv.f[k]) Inv.f[k] = { 1: 0, 2: 0, 3: 0, a: 0 };
        });
        ['fert','spr','jar','cmp'].forEach(k => { if (typeof Inv.s[k] !== 'number' || isNaN(Inv.s[k])) Inv.s[k] = 0; });
        window.game = new Game();
        window.game.hud();
        requestAnimationFrame((t) => {
            window.game.lt = t;
            window.game.loop(t);
        });
    }, 500);
};