function startGame(slot) {
    synth.init();
    synth.btn();
    const volPrefs = JSON.parse(localStorage.getItem('ufs_vol_prefs') || '{"bgm":1,"sfx":1}');
    synth.setBgmVol(volPrefs.bgm);
    synth.setSfxVol(volPrefs.sfx);
    document.getElementById('start-screen').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('ui-layer').style.display = 'flex';
        Inv.load(slot);
        Inv.m = parseInt(Inv.m, 10) || 200;
        Object.keys(CROPS).forEach(k => {
            if (typeof Inv.s[k] !== 'number' || isNaN(Inv.s[k])) Inv.s[k] = 0;
            if (!Inv.f[k]) Inv.f[k] = { 1: 0, 2: 0, 3: 0, a: 0 };
        });
        ['fert','spr','jar','cmp'].forEach(k => { if (typeof Inv.s[k] !== 'number' || isNaN(Inv.s[k])) Inv.s[k] = 0; });
        Object.keys(RECIPES).forEach(k => { if (typeof Inv.cooked[k] !== 'number') Inv.cooked[k] = 0; });
        window.game = new Game();
        window.game.hud();
        requestAnimationFrame((t) => {
            window.game.lt = t;
            window.game.loop(t);
        });
    }, 500);
}

function getSlotPreview(slot) {
    const legacyRaw = localStorage.getItem('ufs1_f_vOmPro');
    if (legacyRaw && !localStorage.getItem('ufs_save_slot_1')) {
        localStorage.setItem('ufs_save_slot_1', legacyRaw);
    }
    const raw = localStorage.getItem(`ufs_save_slot_${slot}`);
    if (!raw) return 'NEW GAME';
    try {
        const d = JSON.parse(raw);
        return `LV${d.lv || 1} | 💰${d.m || 0}g | Day ~${Math.floor((d.lm || 0) / Math.max(1, d.m || 1))}`;
    } catch(e) { return 'CORRUPTED'; }
}

document.getElementById('btn-slot1').onclick = () => startGame(1);
document.getElementById('btn-slot2').onclick = () => startGame(2);
document.getElementById('btn-slot3').onclick = () => startGame(3);

document.getElementById('slot-preview-1').textContent = getSlotPreview(1);
document.getElementById('slot-preview-2').textContent = getSlotPreview(2);
document.getElementById('slot-preview-3').textContent = getSlotPreview(3);