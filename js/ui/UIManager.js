import { GameData, InventoryData } from '../data/GameData.js';
import { input } from '../core/Input.js';
import { synth } from '../core/AudioSynth.js';

export class UIManager {
    constructor(player) {
        this.player = player;
        this.selectedItem = 'water';

        this.bindEvents();
        this.updateHUD();
        this.renderHotbar();
    }

    bindEvents() {
        document.getElementById('btn-tp-garden').addEventListener('click', () => this.teleport('garden'));
        document.getElementById('btn-tp-shop').addEventListener('click', () => this.teleport('shop'));
        document.getElementById('btn-tp-sell').addEventListener('click', () => this.teleport('market'));

        document.getElementById('close-shop').addEventListener('click', () => { synth.uiClick(); this.closeModals(); });
        document.getElementById('close-sell').addEventListener('click', () => { synth.uiClick(); this.closeModals(); });

        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            if (!isNaN(key) && parseInt(key) >= 1 && parseInt(key) <= 6) {
                const index = parseInt(key) - 1;
                const allItems = ['water', ...Object.keys(GameData.crops)];
                if (allItems[index]) {
                    this.selectedItem = allItems[index];
                    synth.uiClick();
                    this.renderHotbar();
                }
            }

            if (key === 'escape') {
                synth.uiClick();
                this.closeModals();
            }

            if (key === 'h') this.teleport('garden');
            if (key === 'b') this.teleport('shop');
            if (key === 'm') this.teleport('market');
        });
    }

    teleport(zoneId) {
        synth.teleport();
        const zone = GameData.zones[zoneId];
        this.player.x = zone.x;
        this.player.y = zone.y;
        this.closeModals();
        input.keys = {};
    }

    closeModals() {
        document.getElementById('shop-menu').classList.add('hidden');
        document.getElementById('sell-menu').classList.add('hidden');
    }

    updateHUD() {
        document.getElementById('money-display').innerText = InventoryData.money;
        InventoryData.save();
    }

    renderHotbar() {
        const container = document.getElementById('hotbar-slots');
        container.innerHTML = '';
        
        const allItems = ['water', ...Object.keys(GameData.crops)];

        allItems.forEach((key, index) => {
            const isTool = key === 'water';
            const data = isTool ? GameData.tools[key] : GameData.crops[key];
            const qty = isTool ? '∞' : (InventoryData.seeds[key] || 0);
            
            const slot = document.createElement('div');
            slot.className = `slot ${this.selectedItem === key ? 'selected' : ''}`;
            slot.innerHTML = `
                <div class="icon">${data.icon}</div>
                <div class="qty">${qty}</div>
            `;
            slot.title = `${data.name} (${index+1})`;
            
            slot.addEventListener('click', () => {
                this.selectedItem = key;
                synth.uiClick();
                this.renderHotbar();
            });

            container.appendChild(slot);
        });
        this.updateHUD();
    }

    openShop() {
        synth.uiClick();
        const container = document.getElementById('shop-items');
        container.innerHTML = '';
        
        Object.values(GameData.crops).forEach(crop => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <div>
                    <span style="font-size: 24px">${crop.icon}</span>
                    <strong>${crop.name} Seed</strong>
                    <p>Harga: 💰${crop.seedPrice} | Time: ${crop.growthTimeMs/1000}s</p>
                </div>
                <button>Beli</button>
            `;
            
            card.querySelector('button').addEventListener('click', () => {
                if (InventoryData.money >= crop.seedPrice) {
                    InventoryData.money -= crop.seedPrice;
                    InventoryData.seeds[crop.id]++;
                    synth.uiClick();
                    this.renderHotbar();
                    
                    card.style.background = '#2ecc71';
                    setTimeout(() => card.style.background = '#34495e', 200);
                } else {
                    synth.error();
                }
            });
            container.appendChild(card);
        });
        
        document.getElementById('shop-menu').classList.remove('hidden');
    }

    openMarket() {
        synth.uiClick();
        const container = document.getElementById('sell-items');
        container.innerHTML = '';
        
        Object.values(GameData.crops).forEach(crop => {
            const qty = InventoryData.fruits[crop.id] || 0;
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <div>
                    <span style="font-size: 24px">${crop.icon}</span>
                    <strong>${crop.name} Fruit</strong>
                    <p>Stok: ${qty} | Harga Jual: 💰${crop.fruitPrice}/ea</p>
                </div>
                <button class="sell-btn" ${qty === 0 ? 'disabled' : ''}>Jual Semua</button>
            `;
            
            card.querySelector('button').addEventListener('click', () => {
                if (InventoryData.fruits[crop.id] > 0) {
                    const amount = InventoryData.fruits[crop.id];
                    InventoryData.money += amount * crop.fruitPrice;
                    InventoryData.fruits[crop.id] = 0;
                    synth.sell();
                    this.renderHotbar();
                    this.openMarket(); // Refresh UI
                } else {
                    synth.error();
                }
            });
            container.appendChild(card);
        });
        
        document.getElementById('sell-menu').classList.remove('hidden');
    }
}
