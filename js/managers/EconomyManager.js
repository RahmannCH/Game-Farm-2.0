import { signalBus } from '../core/SignalBus.js';

/**
 * EconomyManager: Mengelola saldo, stok, dan harga pasar.
 * Konversi dari EconomyManager.cs.
 */
export class EconomyManager {
    constructor() {
        this.balance = 1000.0;
        this.seedCount = 5;
        this.harvestStock = 0.0;
        
        // Data Dasar Simulasi (Sesuai SimulationData.cs di Godot)
        this.indeksK = 0.85;
        this.basePriceCPO = 12000;
        this.rendemenCPO = 0.21;
        this.basePricePK = 6000;
        this.rendemenPK = 0.05;
        
        this.priceHistory = [];
        this.activeModifier = 1.0;

        this.setupListeners();
    }

    setupListeners() {
        signalBus.on('SimulationTick', () => {
            const currentPrice = this.calculateHTBS();
            this.priceHistory.push(currentPrice);
            if (this.priceHistory.length > 7) this.priceHistory.shift();
            
            signalBus.emit('MarketPriceChanged', currentPrice);
        });
    }

    calculateHTBS() {
        // Rumus HTBS: Indeks K * ((Harga CPO * Rendemen CPO) + (Harga PK * Rendemen PK))
        return (this.indeksK * this.activeModifier) * 
               ((this.basePriceCPO * this.rendemenCPO) + (this.basePricePK * this.rendemenPK));
    }

    buySeed(amount, price) {
        const cost = amount * price;
        if (this.balance >= cost) {
            this.balance -= cost;
            this.seedCount += amount;
            this.notifyChanges();
            signalBus.emit('SystemMessage', `Berhasil membeli ${amount} bibit seharga Rp ${cost.toLocaleString()}`);
        } else {
            signalBus.emit('SystemMessage', "Saldo tidak cukup!");
        }
    }

    addHarvest(amount) {
        this.harvestStock += amount;
        this.notifyChanges();
    }

    sellAllHarvest() {
        if (this.harvestStock <= 0) return;

        const price = this.calculateHTBS();
        const revenue = this.harvestStock * price;
        
        this.balance += revenue;
        const soldAmount = this.harvestStock;
        this.harvestStock = 0;

        this.notifyChanges();
        signalBus.emit('SystemMessage', `Berhasil menjual ${soldAmount.toFixed(1)}kg TBS seharga Rp ${revenue.toLocaleString()}`);
    }

    notifyChanges() {
        signalBus.emit('BalanceChanged', this.balance);
        signalBus.emit('SeedCountChanged', this.seedCount);
        signalBus.emit('HarvestStockChanged', this.harvestStock);
    }
}
