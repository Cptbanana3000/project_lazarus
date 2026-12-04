import Phaser from 'phaser';
import { COLORS, type UnitTier } from '../data/constants';
import type { EnemyConfig } from '../data/enemies';
import type { PlayerUnitConfig } from '../data/units';
import {
  spawnConeFlashFx,
  spawnDropPodImpactFx,
  spawnFloatingDamageFx,
  spawnHitFlashFx,
  spawnMuzzleFlashFx,
  spawnOrbitalStrikeBeamFx,
} from './CombatFx';
import { drawBaseVisual, drawBattlefieldStage } from './StageShapes';

export interface UnitVisual {
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  hpBarWidth: number;
  shieldFill?: Phaser.GameObjects.Rectangle;
  shieldRing?: Phaser.GameObjects.Arc;
}

export interface BaseVisual {
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  hpLabel: Phaser.GameObjects.Text;
  hpBarWidth: number;
}

export class SpriteFactory {
  public static createBattlefield(scene: Phaser.Scene): void {
    drawBattlefieldStage(scene);
  }

  public static createBase(scene: Phaser.Scene, isPlayer: boolean): BaseVisual {
    return drawBaseVisual(scene, isPlayer);
  }

  public static createPlayerUnit(
    scene: Phaser.Scene,
    config: PlayerUnitConfig,
    x: number,
    y: number,
    tier: UnitTier = 'standard',
    supercharged = false
  ): UnitVisual {
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const r = config.radius;

    if (tier === 'veteran') {
      g.lineStyle(2, COLORS.ACCENT_GOLD, 0.95);
      g.strokeCircle(0, 0, r + 5);
    } else if (tier === 'elite') {
      g.fillStyle(COLORS.ACCENT_CRIMSON, 0.18);
      g.fillCircle(0, 0, r + 7);
      g.lineStyle(2.5, COLORS.ACCENT_CRIMSON, 0.95);
      g.strokeCircle(0, 0, r + 7);
      g.lineStyle(1.5, COLORS.ACCENT_GOLD, 0.95);
      g.strokeCircle(0, 0, r + 4);
    }

    const borderColor =
      tier === 'veteran'
        ? COLORS.ACCENT_GOLD
        : tier === 'elite'
          ? COLORS.ACCENT_AMBER
          : config.strokeColor;

    g.fillStyle(config.fillColor, 1);
    g.lineStyle(2, borderColor, 1);

    if (config.id === 'marine') {
      g.fillRect(-r, -r, r * 2, r * 2);
      g.strokeRect(-r, -r, r * 2, r * 2);
      g.fillStyle(borderColor, 1);
      g.fillRect(r - 2, -3, 10, 5);
    } else if (config.id === 'pyro') {
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
      g.fillStyle(borderColor, 1);
      g.fillTriangle(r - 2, -6, r + 9, -9, r + 9, 9);
      g.fillTriangle(r - 2, -6, r - 2, 6, r + 9, 9);
    } else if (config.id === 'siege_mech') {
      g.fillRoundedRect(-r, -r + 2, r * 2, r * 2 - 4, 4);
      g.strokeRoundedRect(-r, -r + 2, r * 2, r * 2 - 4, 4);
      g.fillStyle(borderColor, 1);
      g.fillRect(r - 4, -5, 13, 10);
    } else {
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
      g.lineStyle(2, borderColor, 1);
      g.lineBetween(-r + 3, -r + 3, r - 3, r - 3);
      g.lineBetween(-r + 3, r - 3, r - 3, -r + 3);
      g.fillStyle(borderColor, 1);
      g.fillRect(r - 3, -5, 10, 3);
      g.fillRect(r - 3, 2, 10, 3);
    }

    const tag =
      tier === 'elite'
        ? `${config.shortLabel}*`
        : tier === 'veteran'
          ? `${config.shortLabel}+`
          : config.shortLabel;
    return SpriteFactory.attachUnitChrome(scene, container, g, tag, r, true, tier, supercharged);
  }

  public static createEnemy(
    scene: Phaser.Scene,
    config: EnemyConfig,
    x: number,
    y: number
  ): UnitVisual {
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const r = config.radius;

    g.fillStyle(config.fillColor, 1);
    g.lineStyle(2, config.strokeColor, 1);

    if (config.id === 'imp') {
      g.fillTriangle(-r - 2, 0, r, -r, r, r);
      g.strokeTriangle(-r - 2, 0, r, -r, r, r);
    } else if (config.id === 'hell_spitter') {
      g.beginPath();
      g.moveTo(-r - 2, 0);
      g.lineTo(0, -r);
      g.lineTo(r + 2, 0);
      g.lineTo(0, r);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else {
      g.fillRect(-r, -r, r * 2, r * 2);
      g.strokeRect(-r, -r, r * 2, r * 2);
      g.fillStyle(config.strokeColor, 1);
      g.fillRect(-r - 5, -r + 3, 6, 6);
      g.fillRect(-r - 5, r - 9, 6, 6);
    }

    return SpriteFactory.attachUnitChrome(scene, container, g, config.shortLabel, r, false, 'standard', false);
  }

  private static attachUnitChrome(
    scene: Phaser.Scene,
    container: Phaser.GameObjects.Container,
    body: Phaser.GameObjects.Graphics,
    shortLabel: string,
    radius: number,
    isPlayer: boolean,
    tier: UnitTier,
    supercharged: boolean
  ): UnitVisual {
    const hpBarWidth = Math.max(26, radius * 2);
    const barY = -radius - (tier === 'standard' ? 9 : 12);

    const hpBg = scene.add.rectangle(0, barY, hpBarWidth, 5, COLORS.HP_BG);
    hpBg.setStrokeStyle(1, tier === 'veteran' ? COLORS.ACCENT_GOLD : COLORS.BORDER_SUBTLE);
    const hpFill = scene.add
      .rectangle(-hpBarWidth / 2, barY, hpBarWidth, 3, isPlayer ? COLORS.HP_PLAYER : COLORS.HP_ENEMY)
      .setOrigin(0, 0.5);

    const label = scene.add
      .text(0, radius + (tier === 'standard' ? 9 : 12), shortLabel, {
        fontSize: '9px',
        fontFamily: 'monospace',
        color: tier === 'standard' ? COLORS.TEXT_MUTED : COLORS.DAMAGE_TEXT_PLAYER,
      })
      .setOrigin(0.5);

    const items: Phaser.GameObjects.GameObject[] = [body, hpBg, hpFill, label];
    let shieldFill: Phaser.GameObjects.Rectangle | undefined;
    let shieldRing: Phaser.GameObjects.Arc | undefined;

    if (supercharged) {
      shieldRing = scene.add.circle(0, 0, radius + 8).setStrokeStyle(1.5, COLORS.SHIELD_CYAN, 0.9);
      const shieldY = barY - 6;
      const shieldBg = scene.add.rectangle(0, shieldY, hpBarWidth, 4, COLORS.HP_BG);
      shieldFill = scene.add
        .rectangle(-hpBarWidth / 2, shieldY, hpBarWidth, 2.5, COLORS.SHIELD_CYAN)
        .setOrigin(0, 0.5);
      items.unshift(shieldRing);
      items.push(shieldBg, shieldFill);
    }

    container.add(items);
    return { container, hpFill, hpBarWidth, shieldFill, shieldRing };
  }

  public static createProjectile(
    scene: Phaser.Scene,
    x: number,
    y: number,
    radius: number,
    color: number
  ): Phaser.GameObjects.Arc {
    return scene.add.circle(x, y, radius, color).setStrokeStyle(1, 0xffffff, 0.6);
  }

  public static spawnMuzzleFlash(scene: Phaser.Scene, x: number, y: number, color: number): void {
    spawnMuzzleFlashFx(scene, x, y, color);
  }

  public static spawnHitFlash(scene: Phaser.Scene, x: number, y: number): void {
    spawnHitFlashFx(scene, x, y);
  }

  public static spawnConeFlash(
    scene: Phaser.Scene,
    x: number,
    y: number,
    length: number,
    halfHeight: number,
    color: number
  ): void {
    spawnConeFlashFx(scene, x, y, length, halfHeight, color);
  }

  public static spawnDropPodImpact(scene: Phaser.Scene, x: number, y: number, radius: number): void {
    spawnDropPodImpactFx(scene, x, y, radius);
  }

  public static spawnOrbitalStrikeBeam(scene: Phaser.Scene): void {
    spawnOrbitalStrikeBeamFx(scene);
  }

  public static spawnFloatingDamage(
    scene: Phaser.Scene,
    x: number,
    y: number,
    amount: number,
    targetIsEnemy: boolean
  ): void {
    spawnFloatingDamageFx(scene, x, y, amount, targetIsEnemy);
  }
}
