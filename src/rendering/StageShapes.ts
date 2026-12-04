import Phaser from 'phaser';
import {
  BASES,
  CANVAS_WIDTH,
  COLORS,
  LANE_DIVIDER_Y,
  LANE_INDICES,
  LANE_Y,
  LAYOUT,
} from '../data/constants';

export function drawBattlefieldStage(scene: Phaser.Scene): void {
  const bg = scene.add.graphics();
  const fieldHeight = LAYOUT.BATTLEFIELD_BOTTOM - LAYOUT.BATTLEFIELD_TOP;

  bg.fillStyle(COLORS.BG_OBSIDIAN, 1);
  bg.fillRect(0, LAYOUT.BATTLEFIELD_TOP, CANVAS_WIDTH, fieldHeight);

  // Subtle alternating center lane tint for crisp lane readability
  bg.fillStyle(COLORS.LANE_BG_ALT, 0.85);
  bg.fillRect(0, LANE_DIVIDER_Y[0] ?? 210, CANVAS_WIDTH, 120);

  // Faint tactical lane floor markings (dashed centerline + directional ticks)
  bg.lineStyle(1, COLORS.LANE_DIVIDER, 0.45);
  for (const lane of LANE_INDICES) {
    const y = LANE_Y[lane];
    for (let x = 98; x <= 430; x += 26) {
      bg.lineBetween(x, y, x + 10, y);
    }
    for (let x = 140; x <= 400; x += 90) {
      bg.lineBetween(x - 4, y - 5, x, y);
      bg.lineBetween(x - 4, y + 5, x, y);
    }
  }

  bg.lineStyle(1, COLORS.LANE_DIVIDER, 1);
  for (const divY of LANE_DIVIDER_Y) {
    bg.lineBetween(18, divY, CANVAS_WIDTH - 18, divY);
  }

  bg.lineStyle(1.5, COLORS.BORDER_SUBTLE, 1);
  bg.lineBetween(0, LAYOUT.BATTLEFIELD_TOP, CANVAS_WIDTH, LAYOUT.BATTLEFIELD_TOP);
  bg.lineBetween(0, LAYOUT.BATTLEFIELD_BOTTOM, CANVAS_WIDTH, LAYOUT.BATTLEFIELD_BOTTOM);

  for (const lane of LANE_INDICES) {
    scene.add
      .text(8, LANE_Y[lane], `L${lane}`, {
        fontSize: '10px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setOrigin(0, 0.5)
      .setAlpha(0.7);
  }
}

export function drawBaseVisual(
  scene: Phaser.Scene,
  isPlayer: boolean
): {
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  hpLabel: Phaser.GameObjects.Text;
  hpBarWidth: number;
} {
  const cfg = isPlayer ? BASES.BUNKER : BASES.HELL_RIFT;
  const container = scene.add.container(cfg.x, cfg.y);
  const g = scene.add.graphics();

  const halfW = cfg.width / 2;
  const halfH = cfg.height / 2;
  const fill = isPlayer ? COLORS.SURFACE_ELEVATED : 0x241216;
  const accent = isPlayer ? COLORS.ACCENT_STEEL : COLORS.ACCENT_CRIMSON;

  g.fillStyle(fill, 1);
  g.fillRect(-halfW, -halfH, cfg.width, cfg.height);
  g.lineStyle(2, accent, 1);
  g.strokeRect(-halfW, -halfH, cfg.width, cfg.height);

  const edgeX = isPlayer ? halfW : -halfW;
  const notchDir = isPlayer ? -8 : 8;
  g.fillStyle(accent, 0.85);
  for (const lane of LANE_INDICES) {
    const localY = LANE_Y[lane] - cfg.y;
    g.fillRect(Math.min(edgeX, edgeX + notchDir), localY - 12, Math.abs(notchDir), 24);
  }

  const title = scene.add
    .text(0, -halfH - 14, isPlayer ? 'BUNKER' : 'HELL RIFT', {
      fontSize: '10px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: isPlayer ? COLORS.TEXT_PRIMARY : COLORS.DAMAGE_TEXT_ENEMY,
    })
    .setOrigin(0.5);

  const hpBarWidth = 52;
  const hpBg = scene.add.rectangle(0, halfH + 10, hpBarWidth, 6, COLORS.HP_BG);
  hpBg.setStrokeStyle(1, COLORS.BORDER_SUBTLE);
  const hpFill = scene.add
    .rectangle(
      -hpBarWidth / 2,
      halfH + 10,
      hpBarWidth,
      4,
      isPlayer ? COLORS.HP_PLAYER : COLORS.HP_ENEMY
    )
    .setOrigin(0, 0.5);

  const hpLabel = scene.add
    .text(0, halfH + 22, `${cfg.maxHp}`, {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    })
    .setOrigin(0.5);

  container.add([g, title, hpBg, hpFill, hpLabel]);
  return { container, hpFill, hpLabel, hpBarWidth };
}
