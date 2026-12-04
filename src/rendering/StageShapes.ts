import Phaser from 'phaser';
import {
  BASES,
  CANVAS_WIDTH,
  COLORS,
  CONSOLE_PLACEHOLDER,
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

  bg.lineStyle(1, COLORS.LANE_DIVIDER, 1);
  for (const divY of LANE_DIVIDER_Y) {
    bg.lineBetween(18, divY, CANVAS_WIDTH - 18, divY);
  }

  bg.lineStyle(1.5, COLORS.BORDER_SUBTLE, 1);
  bg.lineBetween(0, LAYOUT.BATTLEFIELD_TOP, CANVAS_WIDTH, LAYOUT.BATTLEFIELD_TOP);
  bg.lineBetween(0, LAYOUT.BATTLEFIELD_BOTTOM, CANVAS_WIDTH, LAYOUT.BATTLEFIELD_BOTTOM);

  for (const lane of LANE_INDICES) {
    scene.add
      .text(10, LANE_Y[lane] - 50, `L${lane}`, {
        fontSize: '10px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setAlpha(0.65);
  }
}

export function drawConsolePlaceholder(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.SURFACE_SLATE, 1);
  g.fillRect(0, LAYOUT.CONSOLE_TOP, CANVAS_WIDTH, LAYOUT.CONSOLE_HEIGHT);

  g.lineStyle(2, COLORS.BORDER_SUBTLE, 1);
  g.strokeRect(16, LAYOUT.CONSOLE_TOP + 16, CANVAS_WIDTH - 32, LAYOUT.CONSOLE_HEIGHT - 32);

  const cellSize = 72;
  const gap = 12;
  const gridSpan = cellSize * 3 + gap * 2;
  const startX = (CANVAS_WIDTH - gridSpan) / 2;
  const startY = LAYOUT.CONSOLE_TOP + 135;

  g.lineStyle(1, COLORS.BORDER_SUBTLE, 0.7);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      g.fillStyle(COLORS.BG_OBSIDIAN, 0.75);
      const cx = startX + col * (cellSize + gap);
      const cy = startY + row * (cellSize + gap);
      g.fillRect(cx, cy, cellSize, cellSize);
      g.strokeRect(cx, cy, cellSize, cellSize);
    }
  }

  const centerX = CANVAS_WIDTH / 2;
  scene.add
    .text(centerX, LAYOUT.CONSOLE_TOP + 62, CONSOLE_PLACEHOLDER.LABEL, {
      fontSize: '18px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    })
    .setOrigin(0.5);

  scene.add
    .text(centerX, LAYOUT.CONSOLE_TOP + 90, CONSOLE_PLACEHOLDER.SUBLABEL, {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    })
    .setOrigin(0.5);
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
