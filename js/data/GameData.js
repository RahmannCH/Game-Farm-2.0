export const GameData = {
    crops: {
        tomato: { id: 'tomato', name: 'Tomato', icon: '🍅', seedPrice: 10, fruitPrice: 25, growthTimeMs: 20000, color: '#e74c3c', season: 'Summer' },
        rose: { id: 'rose', name: 'Rose', icon: '🌹', seedPrice: 50, fruitPrice: 120, growthTimeMs: 40000, color: '#fd79a8', season: 'Spring' },
        carrot: { id: 'carrot', name: 'Carrot', icon: '🥕', seedPrice: 5, fruitPrice: 12, growthTimeMs: 10000, color: '#e67e22', season: 'Autumn' },
        wheat: { id: 'wheat', name: 'Wheat', icon: '🌾', seedPrice: 20, fruitPrice: 55, growthTimeMs: 30000, color: '#f1c40f', season: 'Summer' },
        pumpkin: { id: 'pumpkin', name: 'Pumpkin', icon: '🎃', seedPrice: 100, fruitPrice: 300, growthTimeMs: 60000, color: '#d35400', season: 'Autumn' }
    },
    tools: {
        water: { id: 'water', name: 'Watering Can', icon: '💦', isTool: true }
    },
    zones: {
        garden: { x: 500, y: 500, name: "My Garden" },
        shop: { x: 2000, y: 500, name: "Shop" },
        market: { x: 2000, y: 1500, name: "Market" }
    },
    seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
    currentSeasonIndex: 0
};

export const InventoryData = {
    money: 150,
    stamina: 100,
    maxStamina: 100,
    seeds: { tomato: 5, rose: 0, carrot: 0, wheat: 0, pumpkin: 0 },
    fruits: { tomato: 0, rose: 0, carrot: 0, wheat: 0, pumpkin: 0 },
    marketPrices: {},

    initMarket() {
        Object.keys(GameData.crops).forEach(key => {
            this.marketPrices[key] = GameData.crops[key].fruitPrice;
        });
    },

    updateMarket() {
        Object.keys(this.marketPrices).forEach(key => {
            // Random Walk (-15% to +15%)
            const change = 1 + (Math.random() * 0.3 - 0.15);
            this.marketPrices[key] = Math.max(5, Math.floor(this.marketPrices[key] * change));
        });
        this.save();
    },

    save() {
        localStorage.setItem('farmingSimSave_v2', JSON.stringify({
            money: this.money,
            stamina: this.stamina,
            seeds: this.seeds,
            fruits: this.fruits,
            marketPrices: this.marketPrices,
            season: GameData.currentSeasonIndex
        }));
    },

    load() {
        try {
            const saved = localStorage.getItem('farmingSimSave_v2');
            if (saved) {
                const data = JSON.parse(saved);
                this.money = typeof data.money === 'number' ? data.money : 150;
                this.stamina = typeof data.stamina === 'number' ? data.stamina : 100;
                this.seeds = data.seeds || { tomato: 5, rose: 0, carrot: 0, wheat: 0, pumpkin: 0 };
                this.fruits = data.fruits || { tomato: 0, rose: 0, carrot: 0, wheat: 0, pumpkin: 0 };
                this.marketPrices = data.marketPrices || {};
                GameData.currentSeasonIndex = typeof data.season === 'number' ? data.season : 0;
            }
        } catch (e) {
            console.error("Load failed:", e);
        }
        if (Object.keys(this.marketPrices).length === 0) this.initMarket();
    }
};
