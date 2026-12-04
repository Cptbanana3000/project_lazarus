import Phaser from 'phaser';
import { COLORS } from '../data/constants';
import type { EnemyConfig } from '../data/enemies';
import type { PlayerUnitConfig } from '../data/units';
import {
  drawBaseVisual,
  drawBattlefieldStage,
  drawConsolePlaceholder,
} from './StageShapes';

export interface UnitVisual {
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  hpBarWidth: number;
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

  public static createConsolePlaceholder(scene: Phaser.Scene): void {
    drawConsolePlaceholder(scene);
  }

  public static createBase(scene: Phaser.Scene, isPlayer: boolean): BaseVisual {
    return drawBaseVisual(scene, isPlayer);
  }

  public static createPlayerUnit(
    scene: Phaser.Scene,
    config: PlayerUnitConfig,
    x: number,
    y: number
  ): UnitVisual {
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const r = config.radius;

    g.fillStyle(config.fillColor, 1);
    g.lineStyle(2, config.strokeColor, 1);

    if (config.id === 'marine') {
      g.fillRect(-r, -r, r * 2, r * 2);
      g.strokeRect(-r, -r, r * 2, r * 2);
      g.fillStyle(config.strokeColor, 1);
      g.fillRect(r - 2, -3, 10, 5);
    } else if (config.id === 'pyro') {
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
      g.fillStyle(config.strokeColor, 1);
      g.fillTriangle(r - 2, -6, r + 9, -9, r + 9, 9);
      g.fillTriangle(r - 2, -6, r - 2, 6, r + 9, 9);
    } else if (config.id === 'siege_mech') {
      g.fillRoundedRect(-r, -r + 2, r * 2, r * 2 - 4, 4);
      g.strokeRoundedRect(-r, -r + 2, r * 2, r * 2 - 4, 4);
      g.fillStyle(config.strokeColor, 1);
      g.fillRect(r - 4, -5, 13, 10);
    } else {
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
      g.lineStyle(2, config.strokeColor, 1);
      g.lineBetween(-r + 3, -r + 3, r - 3, r - 3);
      g.lineBetween(-r + 3, r - 3, r - 3, -r + 3);
      g.fillStyle(config.strokeColor, 1);
      g.fillRect(r - 3, -5, 10, 3);
      g.fillRect(r - 3, 2, 10, 3);
    }

    return SpriteFactory.attachUnitChrome(scene, container, g, config.shortLabel, r, true);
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

    return SpriteFactory.attachUnitChrome(scene, container, g, config.shortLabel, r, false);
  }

  private static attachUnitChrome(
    scene: Phaser.Scene,
    container: Phaser.GameObjects.Container,
    body: Phaser.GameObjects.Graphics,
    shortLabel: string,
    radius: number,
    isPlayer: boolean
  ): UnitVisual {
    const hpBarWidth = Math.max(26, radius * 2);
    const barY = -radius - 9;

    const hpBg = scene.add.rectangle(0, barY, hpBarWidth, 5, COLORS.HP_BG);
    hpBg.setStrokeStyle(1, COLORS.BORDER_SUBTLE);

    const hpFill = scene.add
      .rectangle(
        -hpBarWidth / 2,
        barY,
        hpBarWidth,
        3,
        isPlayer ? COLORS.HP_PLAYER : COLORS.HP_ENEMY
      )
      .setOrigin(0, 0.5);

    const label = scene.add
      .text(0, radius + 9, shortLabel, {
        fontSize: '9px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setOrigin(0.5);

    container.add([body, hpBg, hpFill, label]);
    return { container, hpFill, hpBarWidth };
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

  public static spawnConeFlash(
    scene: Phaser.Scene,
    x: number,
    y: number,
    length: number,
    halfHeight: number,
    color: number
  ): void {
    const cone = scene.add.graphics();
    cone.fillStyle(color, 0.45);
    cone.fillTriangle(x, y, x + length, y - halfHeight, x + length, y + halfHeight);
    scene.tweens.add({
      targets: cone,
      alpha: 0,
      duration: 160,
      onComplete: () => cone.destroy(),
    });
  }

  public static spawnFloatingDamage(
    scene: Phaser.Scene,
    x: number,
    y: number,
    amount: number,
    targetIsEnemy: boolean
  ): void {
    const text = scene.add
      .text(x, y - 14, `-${Math.round(amount)}`, {
        fontSize: '12px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: targetIsEnemy ? COLORS.DAMAGE_TEXT_PLAYER : COLORS.DAMAGE_TEXT_ENEMY,
      })
      .setOrigin(0.5);

    scene.tweens.add({
      targets: text,
      y: y - 36,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }
}
