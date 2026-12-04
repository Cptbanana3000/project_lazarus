import type { BaseVisual } from '../rendering/SpriteFactory';

export type Faction = 'player' | 'enemy';

export class BaseEntity {
  public readonly faction: Faction;
  public readonly x: number;
  public readonly hitRadius: number;
  public maxHp: number;
  public hp: number;
  private readonly visual: BaseVisual;

  constructor(
    faction: Faction,
    x: number,
    hitRadius: number,
    maxHp: number,
    visual: BaseVisual
  ) {
    this.faction = faction;
    this.x = x;
    this.hitRadius = hitRadius;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.visual = visual;
    this.syncVisual();
  }

  public takeDamage(amount: number): number {
    if (this.hp <= 0 || amount <= 0) {
      return 0;
    }
    const applied = Math.min(this.hp, amount);
    this.hp = Math.max(0, this.hp - applied);
    this.syncVisual();
    return applied;
  }

  public reinforce(amount: number): void {
    if (amount <= 0 || this.hp <= 0) {
      return;
    }
    this.maxHp += amount;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.syncVisual();
  }

  public isDestroyed(): boolean {
    return this.hp <= 0;
  }

  public syncVisual(): void {
    const ratio = Math.max(0, Math.min(1, this.hp / this.maxHp));
    this.visual.hpFill.width = this.visual.hpBarWidth * ratio;
    this.visual.hpLabel.setText(`${Math.ceil(this.hp)}`);
  }

  public destroy(): void {
    this.visual.container.destroy();
  }
}
