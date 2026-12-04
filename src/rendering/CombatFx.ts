import Phaser from 'phaser';
import { CANVAS_WIDTH, COLORS, LANE_INDICES, LANE_Y, LAYOUT } from '../data/constants';

export function spawnMuzzleFlashFx(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number
): void {
  const flash = scene.add.circle(x, y, 6, color, 0.85);
  scene.tweens.add({
    targets: flash,
    scale: 1.5,
    alpha: 0,
    duration: 85,
    onComplete: () => flash.destroy(),
  });
}

export function spawnHitFlashFx(scene: Phaser.Scene, x: number, y: number): void {
  const flash = scene.add.circle(x, y, 11, 0xffffff, 0.72);
  scene.tweens.add({
    targets: flash,
    scale: 0.65,
    alpha: 0,
    duration: 85,
    onComplete: () => flash.destroy(),
  });
}

export function spawnConeFlashFx(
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

export function spawnDropPodImpactFx(
  scene: Phaser.Scene,
  x: number,
  y: number,
  radius: number
): void {
  const ring = scene.add.circle(x, y, 16, COLORS.ACCENT_AMBER, 0.35);
  ring.setStrokeStyle(2.5, COLORS.ACCENT_CRIMSON, 0.95);
  const label = scene.add
    .text(x, y - 24, 'APEX DROP-POD!', {
      fontSize: '12px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_PLAYER,
    })
    .setOrigin(0.5);

  scene.tweens.add({
    targets: ring,
    scale: radius / 16,
    alpha: 0,
    duration: 360,
    ease: 'Cubic.easeOut',
    onComplete: () => ring.destroy(),
  });
  scene.tweens.add({
    targets: label,
    y: y - 46,
    alpha: 0,
    duration: 600,
    onComplete: () => label.destroy(),
  });
}

export function spawnFloatingDamageFx(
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

export function spawnOrbitalStrikeBeamFx(scene: Phaser.Scene): void {
  const height = LAYOUT.BATTLEFIELD_BOTTOM - LAYOUT.BATTLEFIELD_TOP;
  const centerY = LAYOUT.BATTLEFIELD_TOP + height / 2;
  const sweep = scene.add.rectangle(270, centerY, CANVAS_WIDTH - 160, height - 8, COLORS.ACCENT_AMBER, 0.25);
  sweep.setStrokeStyle(2, COLORS.ACCENT_CRIMSON, 0.9);

  const core = scene.add.rectangle(270, centerY, 48, height - 8, 0xffffff, 0.55);
  const banner = scene.add
    .text(270, LAYOUT.BATTLEFIELD_TOP + 24, 'ORBITAL STRIKE!', {
      fontSize: '15px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_PLAYER,
    })
    .setOrigin(0.5);

  for (const lane of LANE_INDICES) {
    const line = scene.add.rectangle(270, LANE_Y[lane], CANVAS_WIDTH - 140, 10, COLORS.ACCENT_GOLD, 0.75);
    scene.tweens.add({
      targets: line,
      scaleY: 2.4,
      alpha: 0,
      duration: 380,
      onComplete: () => line.destroy(),
    });
  }

  scene.tweens.add({
    targets: [sweep, core],
    alpha: 0,
    duration: 420,
    ease: 'Cubic.easeOut',
    onComplete: () => {
      sweep.destroy();
      core.destroy();
    },
  });
  scene.tweens.add({
    targets: banner,
    y: LAYOUT.BATTLEFIELD_TOP + 8,
    alpha: 0,
    duration: 620,
    onComplete: () => banner.destroy(),
  });
}
