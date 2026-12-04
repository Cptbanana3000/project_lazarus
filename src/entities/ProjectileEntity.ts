import type Phaser from 'phaser';
import type { LaneIndex } from '../data/constants';
import type { Faction } from './BaseEntity';

export class ProjectileEntity {
  public readonly faction: Faction;
  public readonly lane: LaneIndex;
  public x: number;
  public readonly y: number;
  public readonly speed: number;
  public readonly damage: number;
  public readonly radius: number;
  public readonly knockbackPx: number;
  public active = true;
  private readonly visual: Phaser.GameObjects.Arc;

  constructor(
    faction: Faction,
    lane: LaneIndex,
    x: number,
    y: number,
    speed: number,
    damage: number,
    radius: number,
    knockbackPx: number,
    visual: Phaser.GameObjects.Arc
  ) {
    this.faction = faction;
    this.lane = lane;
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.damage = damage;
    this.radius = radius;
    this.knockbackPx = knockbackPx;
    this.visual = visual;
  }

  public syncVisual(): void {
    this.visual.setPosition(this.x, this.y);
  }

  public destroy(): void {
    this.active = false;
    this.visual.destroy();
  }
}
