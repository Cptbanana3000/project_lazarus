import { ORBITAL_STRIKE_CONFIG } from '../data/constants';

export class OrbitalStrikeSystem {
  private charge = 0;
  private bonusDamage = 0;

  public getCharge(): number {
    return this.charge;
  }

  public isReady(): boolean {
    return this.charge >= ORBITAL_STRIKE_CONFIG.MAX_CHARGE;
  }

  public getDamage(): number {
    return ORBITAL_STRIKE_CONFIG.BASE_DAMAGE + this.bonusDamage;
  }

  public addCharge(amount: number): void {
    if (amount <= 0) {
      return;
    }
    this.charge = Math.min(ORBITAL_STRIKE_CONFIG.MAX_CHARGE, this.charge + amount);
  }

  public addScrapTiles(scrapCount: number): void {
    if (scrapCount > 0) {
      this.addCharge(scrapCount * ORBITAL_STRIKE_CONFIG.CHARGE_PER_SCRAP);
    }
  }

  public addBonusDamage(amount: number): void {
    this.bonusDamage += amount;
  }

  public fire(): number | null {
    if (!this.isReady()) {
      return null;
    }
    const dmg = this.getDamage();
    this.charge = 0;
    return dmg;
  }

  public reset(): void {
    this.charge = 0;
    this.bonusDamage = 0;
  }
}
