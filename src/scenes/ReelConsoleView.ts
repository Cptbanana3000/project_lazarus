import Phaser from 'phaser';
import { CANVAS_WIDTH, COLORS, LAYOUT } from '../data/constants';
import { REEL_CONFIG, REEL_SYMBOLS, type ReelSymbolId } from '../data/symbols';
import { ENERGY_CONFIG } from '../data/waves';

export interface CellDisplay {
  bg: Phaser.GameObjects.Rectangle;
  stripe: Phaser.GameObjects.Rectangle;
  tagText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  highlight: Phaser.GameObjects.Rectangle;
  lockBorder: Phaser.GameObjects.Rectangle;
  lockTag: Phaser.GameObjects.Text;
}

export interface ReelConsoleWidgets {
  cells: CellDisplay[][];
  surgeBanner: Phaser.GameObjects.Text;
  lockHint: Phaser.GameObjects.Text;
  energyFill: Phaser.GameObjects.Rectangle;
  energyText: Phaser.GameObjects.Text;
  spinBg: Phaser.GameObjects.Rectangle;
  spinText: Phaser.GameObjects.Text;
  orbitalBg: Phaser.GameObjects.Rectangle;
  orbitalText: Phaser.GameObjects.Text;
  energyBarWidth: number;
}

export function buildReelConsoleWidgets(scene: Phaser.Scene): ReelConsoleWidgets {
  const top = LAYOUT.CONSOLE_TOP;
  scene.add.rectangle(0, top, CANVAS_WIDTH, LAYOUT.CONSOLE_HEIGHT, COLORS.CONSOLE_SLATE).setOrigin(0, 0);
  scene.add
    .rectangle(12, top + 10, CANVAS_WIDTH - 24, LAYOUT.CONSOLE_HEIGHT - 20)
    .setOrigin(0, 0)
    .setStrokeStyle(1.5, COLORS.BORDER_SUBTLE);

  scene.add.text(28, top + 22, 'ORBITAL DROP-POD REEL', {
    fontSize: '12px',
    fontStyle: 'bold',
    fontFamily: 'monospace',
    color: COLORS.TEXT_MUTED,
  });

  const lockHint = scene.add
    .text(230, top + 22, 'LOCKS: 0/3', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    })
    .setOrigin(0, 0);

  const surgeBanner = scene.add
    .text(CANVAS_WIDTH - 28, top + 22, '+3 ENERGY SURGE', {
      fontSize: '12px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_PLAYER,
    })
    .setOrigin(1, 0)
    .setAlpha(0);

  const startX = 112;
  const startY = top + 52;
  const cellW = 120;
  const cellH = 74;
  const gap = 10;
  const cells: CellDisplay[][] = [];

  for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
    const rowY = startY + r * (cellH + gap);
    scene.add
      .text(28, rowY + cellH / 2, `LANE ${r + 1}`, {
        fontSize: '11px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0, 0.5);

    const rowCells: CellDisplay[] = [];
    for (let c = 0; c < REEL_CONFIG.COLS; c++) {
      rowCells.push(createCell(scene, startX + c * (cellW + gap), rowY, cellW, cellH));
    }
    cells.push(rowCells);
  }

  const energyBarWidth = 468;
  const energyY = top + 314;
  scene.add.text(36, energyY, 'REACTOR ENERGY', {
    fontSize: '11px',
    fontStyle: 'bold',
    fontFamily: 'monospace',
    color: COLORS.TEXT_MUTED,
  });
  const energyText = scene.add
    .text(CANVAS_WIDTH - 36, energyY, `${ENERGY_CONFIG.START.toFixed(1)} / ${ENERGY_CONFIG.MAX}`, {
      fontSize: '11px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_PLAYER,
    })
    .setOrigin(1, 0);

  const barY = energyY + 20;
  scene.add
    .rectangle(36, barY, energyBarWidth, 18, COLORS.BG_OBSIDIAN)
    .setOrigin(0, 0)
    .setStrokeStyle(1, COLORS.BORDER_ACTIVE);
  const energyFill = scene.add
    .rectangle(38, barY + 2, energyBarWidth - 4, 14, COLORS.ENERGY_FILL)
    .setOrigin(0, 0);

  // Bottom control row: SPIN (left) + ORBITAL STRIKE (right)
  const btnY = top + 406;
  const spinBg = scene.add
    .rectangle(180, btnY, 288, 58, COLORS.BG_OBSIDIAN)
    .setStrokeStyle(2, COLORS.ACCENT_AMBER)
    .setInteractive({ useHandCursor: true });
  const spinText = scene.add
    .text(180, btnY, `SPIN (${ENERGY_CONFIG.SPIN_COST} EN)`, {
      fontSize: '16px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.ACCENT_AMBER_HEX,
    })
    .setOrigin(0.5);

  const orbitalBg = scene.add
    .rectangle(420, btnY, 168, 58, COLORS.BG_OBSIDIAN)
    .setStrokeStyle(2, COLORS.BORDER_SUBTLE)
    .setInteractive({ useHandCursor: true });
  const orbitalText = scene.add
    .text(420, btnY, 'ORBITAL\n0%', {
      fontSize: '12px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      align: 'center',
      color: COLORS.TEXT_MUTED,
    })
    .setOrigin(0.5);

  return {
    cells,
    surgeBanner,
    lockHint,
    energyFill,
    energyText,
    spinBg,
    spinText,
    orbitalBg,
    orbitalText,
    energyBarWidth,
  };
}

function createCell(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number
): CellDisplay {
  const bg = scene.add
    .rectangle(x, y, w, h, COLORS.BG_OBSIDIAN)
    .setOrigin(0, 0)
    .setStrokeStyle(1.5, COLORS.BORDER_SUBTLE)
    .setInteractive({ useHandCursor: true });
  const stripe = scene.add
    .rectangle(x + 2, y + 2, w - 4, 6, COLORS.ACCENT_STEEL)
    .setOrigin(0, 0);
  const tagText = scene.add
    .text(x + w / 2, y + 32, '---', {
      fontSize: '17px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    })
    .setOrigin(0.5);
  const nameText = scene.add
    .text(x + w / 2, y + 54, 'READY', {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    })
    .setOrigin(0.5);
  const highlight = scene.add
    .rectangle(x, y, w, h)
    .setOrigin(0, 0)
    .setStrokeStyle(2.5, COLORS.ACCENT_GOLD)
    .setVisible(false);
  const lockBorder = scene.add
    .rectangle(x + 1, y + 1, w - 2, h - 2)
    .setOrigin(0, 0)
    .setStrokeStyle(2, COLORS.ACCENT_AMBER)
    .setVisible(false);
  const lockTag = scene.add
    .text(x + w - 5, y + 11, 'LOCKED', {
      fontSize: '8px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_PLAYER,
      backgroundColor: '#1E2430',
    })
    .setOrigin(1, 0)
    .setVisible(false);

  return { bg, stripe, tagText, nameText, highlight, lockBorder, lockTag };
}

export function applySymbolToCellView(
  ui: ReelConsoleWidgets,
  row: number,
  col: number,
  symbolId: ReelSymbolId
): void {
  const cell = ui.cells[row]?.[col];
  if (!cell) {
    return;
  }
  const sym = REEL_SYMBOLS[symbolId];
  cell.stripe.setFillStyle(sym.color);
  cell.tagText.setText(sym.shortTag).setColor(sym.colorHex);
  cell.nameText.setText(sym.label);
}

export function setHighlightsVisibleView(ui: ReelConsoleWidgets, visible: boolean): void {
  for (const row of ui.cells) {
    for (const cell of row) {
      cell.highlight.setVisible(visible);
    }
  }
}
