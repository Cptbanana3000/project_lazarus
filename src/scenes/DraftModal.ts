import Phaser from 'phaser';
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from '../data/constants';
import type { UpgradeConfig, UpgradeId } from '../data/upgrades';

export class DraftModal {
  private readonly scene: Phaser.Scene;
  private readonly container: Phaser.GameObjects.Container;
  private readonly cardsContainer: Phaser.GameObjects.Container;
  private readonly onSelect: (upgradeId: UpgradeId) => void;

  constructor(scene: Phaser.Scene, onSelect: (upgradeId: UpgradeId) => void) {
    this.scene = scene;
    this.onSelect = onSelect;
    this.container = scene.add.container(0, 0).setDepth(90).setVisible(false);

    const backdrop = scene.add
      .rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0x050608, 0.84)
      .setOrigin(0, 0)
      .setInteractive();

    const frame = scene.add
      .rectangle(CANVAS_WIDTH / 2, 420, 484, 520, COLORS.SURFACE_SLATE)
      .setStrokeStyle(2, COLORS.ACCENT_AMBER);

    const title = scene.add
      .text(CANVAS_WIDTH / 2, 194, 'DROP-POD UPGRADE DRAFT', {
        fontSize: '20px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0.5);

    const subtitle = scene.add
      .text(CANVAS_WIDTH / 2, 222, 'SELECT 1 MODULE TO INSTALL FOR THIS RUN', {
        fontSize: '11px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setOrigin(0.5);

    this.cardsContainer = scene.add.container(0, 0);
    this.container.add([backdrop, frame, title, subtitle, this.cardsContainer]);
  }

  public show(choices: readonly UpgradeConfig[]): void {
    this.cardsContainer.removeAll(true);
    const cardW = 440;
    const cardH = 114;
    const startY = 264;
    const gap = 16;

    choices.forEach((choice, idx) => {
      const y = startY + idx * (cardH + gap);
      const card = this.createCard(CANVAS_WIDTH / 2, y + cardH / 2, cardW, cardH, choice);
      this.cardsContainer.add(card);
    });

    this.container.setVisible(true);
  }

  public hide(): void {
    this.container.setVisible(false);
    this.cardsContainer.removeAll(true);
  }

  private createCard(
    cx: number,
    cy: number,
    w: number,
    h: number,
    upgrade: UpgradeConfig
  ): Phaser.GameObjects.Container {
    const group = this.scene.add.container(cx, cy);
    const bg = this.scene.add
      .rectangle(0, 0, w, h, COLORS.BG_OBSIDIAN)
      .setStrokeStyle(1.5, COLORS.BORDER_ACTIVE)
      .setInteractive({ useHandCursor: true });

    const badge = this.scene.add
      .text(-w / 2 + 16, -h / 2 + 18, `[${upgrade.category}]`, {
        fontSize: '10px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0, 0.5);

    const title = this.scene.add
      .text(-w / 2 + 16, -h / 2 + 42, upgrade.title, {
        fontSize: '16px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
      .setOrigin(0, 0.5);

    const desc = this.scene.add
      .text(-w / 2 + 16, -h / 2 + 72, upgrade.description, {
        fontSize: '12px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
        wordWrap: { width: w - 32 },
      })
      .setOrigin(0, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(COLORS.SURFACE_ELEVATED).setStrokeStyle(2, COLORS.ACCENT_AMBER);
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(COLORS.BG_OBSIDIAN).setStrokeStyle(1.5, COLORS.BORDER_ACTIVE);
    });
    bg.on('pointerdown', () => {
      this.hide();
      this.onSelect(upgrade.id);
    });

    group.add([bg, badge, title, desc]);
    return group;
  }
}
