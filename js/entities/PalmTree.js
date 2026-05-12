import { signalBus } from '../core/SignalBus.js';

/**
 * PalmTree: Mewakili satu pohon sawit dengan siklus pertumbuhan.
 */
export class PalmTree {
    constructor(id, x, y) {
        this.id = id;
        this.x = x;
        this.y = y;
        
        this.stages = ['Seedling', 'Young', 'Mature', 'Harvestable'];
        this.currentStageIndex = 0;
        this.growthProgress = 0;
        this.growthRate = 0.05; // Progress per SimulationTick
        
        this.element = document.createElement('div');
        this.element.className = 'tree-entity';
        this.element.style.position = 'absolute';
        this.element.style.left = `${x}px`;
        this.element.style.top = `${y}px`;
        
        // Label info (UI Overlay)
        this.infoLabel = document.createElement('div');
        this.infoLabel.className = 'tree-label';
        this.element.appendChild(this.infoLabel);
        
        document.getElementById('entities-layer').appendChild(this.element);
        
        this.updateVisuals();
        this.setupListeners();
    }

    setupListeners() {
        signalBus.on('SimulationTick', () => {
            if (this.currentStageIndex < this.stages.length - 1) {
                this.growthProgress += this.growthRate;
                if (this.growthProgress >= 1.0) {
                    this.growthProgress = 0;
                    this.grow();
                }
                this.updateVisuals();
            }
        });
    }

    grow() {
        this.currentStageIndex++;
        const stage = this.stages[this.currentStageIndex];
        signalBus.emit('SystemMessage', `Pohon #${this.id} tumbuh menjadi ${stage}`);
        this.updateVisuals();
    }

    harvest() {
        if (this.stages[this.currentStageIndex] === 'Harvestable') {
            const yieldAmount = 15.5; // kg
            signalBus.emit('TreeHarvested', { id: this.id, yield: yieldAmount });
            this.currentStageIndex = 2; // Kembali ke Mature
            this.growthProgress = 0;
            this.updateVisuals();
            return yieldAmount;
        }
        return 0;
    }

    updateVisuals() {
        const stage = this.stages[this.currentStageIndex];
        this.element.dataset.stage = stage;
        this.infoLabel.innerText = `${stage} (${Math.floor(this.growthProgress * 100)}%)`;
        
        // Mapping CSS classes for sprite cropping
        this.element.className = `tree-entity tree-stage-${stage.toLowerCase()}`;
    }
}
