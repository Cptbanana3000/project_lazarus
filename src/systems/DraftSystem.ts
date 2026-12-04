import { REEL_SYMBOLS, type ReelSymbolId } from '../data/symbols';
import { DRAFT_CARD_COUNT, UPGRADES, type UpgradeConfig, type UpgradeId } from '../data/upgrades';

export class DraftSystem {
  private readonly weightAdds = new Map<ReelSymbolId, number>();
  private readonly weightMults = new Map<ReelSymbolId, number>();
  private regenBonusPerSec = 0;
  private playerDamageMult = 1;
  private orbitalDamageBonus = 0;
  private appliedCount = 0;

  constructor(private readonly rng: () => number = Math.random) {}

  public getSymbolWeight(symbolId: ReelSymbolId): number {
    const base = REEL_SYMBOLS[symbolId].weight;
    const add = this.weightAdds.get(symbolId) ?? 0;
    const mult = this.weightMults.get(symbolId) ?? 1;
    return Math.max(1, (base + add) * mult);
  }

  public getRegenBonusPerSec(): number {
    return this.regenBonusPerSec;
  }

  public getPlayerDamageMult(): number {
    return this.playerDamageMult;
  }

  public getOrbitalDamageBonus(): number {
    return this.orbitalDamageBonus;
  }

  public getAppliedCount(): number {
    return this.appliedCount;
  }

  public rollChoices(count: number = DRAFT_CARD_COUNT): UpgradeConfig[] {
    const pool = [...UPGRADES];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = pool[i];
      const swap = pool[j];
      if (tmp && swap) {
        pool[i] = swap;
        pool[j] = tmp;
      }
    }
    return pool.slice(0, count);
  }

  public applyUpgrade(upgradeId: UpgradeId): UpgradeConfig | null {
    const cfg = UPGRADES.find((u) => u.id === upgradeId);
    if (!cfg) {
      return null;
    }
    this.appliedCount++;
    if (cfg.symbolTarget && cfg.weightAdd) {
      this.weightAdds.set(
        cfg.symbolTarget,
        (this.weightAdds.get(cfg.symbolTarget) ?? 0) + cfg.weightAdd
      );
    }
    if (cfg.symbolTarget && cfg.weightMult) {
      this.weightMults.set(
        cfg.symbolTarget,
        (this.weightMults.get(cfg.symbolTarget) ?? 1) * cfg.weightMult
      );
    }
    if (cfg.regenBonusPerSec) {
      this.regenBonusPerSec += cfg.regenBonusPerSec;
    }
    if (cfg.playerDamageMultAdd) {
      this.playerDamageMult += cfg.playerDamageMultAdd;
    }
    if (cfg.orbitalDamageBonus) {
      this.orbitalDamageBonus += cfg.orbitalDamageBonus;
    }
    return cfg;
  }

  public reset(): void {
    this.weightAdds.clear();
    this.weightMults.clear();
    this.regenBonusPerSec = 0;
    this.playerDamageMult = 1;
    this.orbitalDamageBonus = 0;
    this.appliedCount = 0;
  }
}
