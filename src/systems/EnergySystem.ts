import { ENERGY_CONFIG } from '../data/waves';

export class EnergySystem {
  private current: number;
  public readonly max: number;

  constructor() {
    this.max = ENERGY_CONFIG.MAX;
    this.current = ENERGY_CONFIG.START;
  }

  public getCurrent(): number {
    return this.current;
  }

  public canAfford(cost: number = ENERGY_CONFIG.SPIN_COST): boolean {
    return this.current >= cost;
  }

  public spend(cost: number = ENERGY_CONFIG.SPIN_COST): boolean {
    if (!this.canAfford(cost)) {
      return false;
    }
    this.current = Math.max(0, this.current - cost);
    return true;
  }

  public add(amount: number): void {
    if (amount <= 0) {
      return;
    }
    this.current = Math.min(this.max, this.current + amount);
  }

  public update(dtMs: number, bonusRegenPerSec = 0): void {
    if (dtMs <= 0) {
      return;
    }
    const regen = ((ENERGY_CONFIG.REGEN_PER_SEC + bonusRegenPerSec) * dtMs) / 1000;
    this.add(regen);
  }

  public onEnemyKilled(): void {
    this.add(ENERGY_CONFIG.KILL_BONUS);
  }

  public reset(): void {
    this.current = ENERGY_CONFIG.START;
  }
}
