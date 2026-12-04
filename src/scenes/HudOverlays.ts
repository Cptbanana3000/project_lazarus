import Phaser from 'phaser';
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from '../data/constants';
import type { Faction } from '../entities/BaseEntity';

export class EndOverlay {
  private readonly container: Phaser.GameObjects.Container;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly subtitleText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, onRestart: () => void) {
    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);

    const backdrop = scene.add
      .rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0x050608, 0.8)
      .setOrigin(0, 0)
      .setInteractive();
    const modal = scene.add
      .rectangle(CANVAS_WIDTH / 2, 340, 360, 210, COLORS.SURFACE_SLATE)
      .setStrokeStyle(2, COLORS.BORDER_ACTIVE);

    this.titleText = scene.add
      .text(CANVAS_WIDTH / 2, 285, '', {
        fontSize: '26px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
      .setOrigin(0.5);

    this.subtitleText = scene.add
      .text(CANVAS_WIDTH / 2, 325, '', {
        fontSize: '13px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setOrigin(0.5);

    const restartBtn = scene.add
      .rectangle(CANVAS_WIDTH / 2, 392, 168, 42, COLORS.BG_OBSIDIAN)
      .setStrokeStyle(2, COLORS.ACCENT_AMBER)
      .setInteractive({ useHandCursor: true });
    const restartText = scene.add
      .text(CANVAS_WIDTH / 2, 392, 'RESTART', {
        fontSize: '15px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0.5);

    restartBtn.on('pointerover', () => restartBtn.setFillStyle(COLORS.SURFACE_ELEVATED));
    restartBtn.on('pointerout', () => restartBtn.setFillStyle(COLORS.BG_OBSIDIAN));
    restartBtn.on('pointerdown', onRestart);

    this.container.add([
      backdrop,
      modal,
      this.titleText,
      this.subtitleText,
      restartBtn,
      restartText,
    ]);
  }

  public show(winner: Faction): void {
    if (winner === 'player') {
      this.titleText.setText('VICTORY').setColor(COLORS.ACCENT_AMBER_HEX);
      this.subtitleText.setText('HELL RIFT DESTROYED');
    } else {
      this.titleText.setText('DEFEAT').setColor(COLORS.ACCENT_CRIMSON_HEX);
      this.subtitleText.setText('ARMORED BUNKER BREACHED');
    }
    this.container.setVisible(true);
  }

  public hide(): void {
    this.container.setVisible(false);
  }
}
