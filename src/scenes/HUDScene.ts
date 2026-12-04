import Phaser from 'phaser';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  LAYOUT,
  SCENE_KEYS,
  type SpeedMultiplier,
} from '../data/constants';
import { INITIAL_WAVE } from '../data/waves';
import type { Faction } from '../entities/BaseEntity';
import type { BaseHpSnapshot, BattleScene } from './BattleScene';
import { DebugPanel } from './DebugPanel';

export class HUDScene extends Phaser.Scene {
  private bunkerText!: Phaser.GameObjects.Text;
  private riftText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private debugBtnRect!: Phaser.GameObjects.Rectangle;
  private debugPanel!: DebugPanel;
  private endOverlay!: Phaser.GameObjects.Container;
  private endTitleText!: Phaser.GameObjects.Text;
  private endSubtitleText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: SCENE_KEYS.HUD });
  }

  public create(): void {
    const battle = this.scene.get(SCENE_KEYS.BATTLE) as BattleScene;

    this.createTopBar(battle);
    this.debugPanel = new DebugPanel(this, {
      onSpawnPlayerUnit: (unitId, lane) => battle.spawnPlayerUnit(unitId, lane),
      onSpawnEnemy: (enemyId, lane) => battle.spawnEnemy(enemyId, lane),
      onCycleSpeed: () => battle.cycleSpeed(),
      onRestart: () => battle.restartBattle(),
    });
    this.createEndOverlay(battle);

    this.updateHpText(battle.getBaseSnapshot());
    this.updateSpeedText(battle.getSpeedMultiplier());

    battle.events.on('battle:hp-changed', (snap: BaseHpSnapshot) => this.updateHpText(snap));
    battle.events.on('battle:speed-changed', (speed: SpeedMultiplier) => {
      this.updateSpeedText(speed);
      this.debugPanel.setSpeedLabel(speed);
    });
    battle.events.on('battle:ended', (winner: Faction) => this.showEndOverlay(winner));
    battle.events.on('battle:restarted', () => {
      this.endOverlay.setVisible(false);
      this.updateHpText(battle.getBaseSnapshot());
    });
  }

  private createTopBar(battle: BattleScene): void {
    const bar = this.add.rectangle(0, 0, CANVAS_WIDTH, LAYOUT.TOP_BAR_HEIGHT, COLORS.SURFACE_SLATE);
    bar.setOrigin(0, 0);

    const divider = this.add.line(
      0,
      LAYOUT.TOP_BAR_HEIGHT - 1,
      0,
      0,
      CANVAS_WIDTH,
      0,
      COLORS.BORDER_SUBTLE
    );
    divider.setOrigin(0, 0);

    this.add.text(12, 12, `W${INITIAL_WAVE.waveNumber}`, {
      fontSize: '14px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.ACCENT_AMBER_HEX,
    });

    this.add.text(12, 34, INITIAL_WAVE.label, {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    });

    this.bunkerText = this.add.text(146, 16, 'BUNKER: --', {
      fontSize: '11px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    });

    this.riftText = this.add.text(146, 36, 'RIFT: --', {
      fontSize: '11px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_ENEMY,
    });

    // Speed button
    const spdBg = this.add
      .rectangle(388, 35, 56, 30, COLORS.BG_OBSIDIAN)
      .setStrokeStyle(1.5, COLORS.BORDER_ACTIVE)
      .setInteractive({ useHandCursor: true });
    this.speedText = this.add
      .text(388, 35, '1x', {
        fontSize: '12px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
      .setOrigin(0.5);
    spdBg.on('pointerdown', () => battle.cycleSpeed());

    // Top-right Debug toggle button
    this.debugBtnRect = this.add
      .rectangle(476, 35, 96, 30, COLORS.BG_OBSIDIAN)
      .setStrokeStyle(1.5, COLORS.ACCENT_AMBER)
      .setInteractive({ useHandCursor: true });
    const debugLabel = this.add
      .text(476, 35, 'DEBUG', {
        fontSize: '12px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0.5);

    this.debugBtnRect.on('pointerdown', () => {
      const open = this.debugPanel.toggle();
      this.debugBtnRect.setFillStyle(open ? COLORS.SURFACE_ELEVATED : COLORS.BG_OBSIDIAN);
      debugLabel.setText(open ? 'CLOSE' : 'DEBUG');
    });
  }

  private createEndOverlay(battle: BattleScene): void {
    this.endOverlay = this.add.container(0, 0).setDepth(100).setVisible(false);

    const backdrop = this.add
      .rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0x050608, 0.8)
      .setOrigin(0, 0)
      .setInteractive();

    const modal = this.add
      .rectangle(CANVAS_WIDTH / 2, 340, 360, 210, COLORS.SURFACE_SLATE)
      .setStrokeStyle(2, COLORS.BORDER_ACTIVE);

    this.endTitleText = this.add
      .text(CANVAS_WIDTH / 2, 285, '', {
        fontSize: '26px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
      .setOrigin(0.5);

    this.endSubtitleText = this.add
      .text(CANVAS_WIDTH / 2, 325, '', {
        fontSize: '13px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
      .setOrigin(0.5);

    const restartBtn = this.add
      .rectangle(CANVAS_WIDTH / 2, 392, 168, 42, COLORS.BG_OBSIDIAN)
      .setStrokeStyle(2, COLORS.ACCENT_AMBER)
      .setInteractive({ useHandCursor: true });

    const restartText = this.add
      .text(CANVAS_WIDTH / 2, 392, 'RESTART', {
        fontSize: '15px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.ACCENT_AMBER_HEX,
      })
      .setOrigin(0.5);

    restartBtn.on('pointerover', () => restartBtn.setFillStyle(COLORS.SURFACE_ELEVATED));
    restartBtn.on('pointerout', () => restartBtn.setFillStyle(COLORS.BG_OBSIDIAN));
    restartBtn.on('pointerdown', () => battle.restartBattle());

    this.endOverlay.add([
      backdrop,
      modal,
      this.endTitleText,
      this.endSubtitleText,
      restartBtn,
      restartText,
    ]);
  }

  private showEndOverlay(winner: Faction): void {
    if (winner === 'player') {
      this.endTitleText.setText('VICTORY');
      this.endTitleText.setColor(COLORS.ACCENT_AMBER_HEX);
      this.endSubtitleText.setText('HELL RIFT DESTROYED');
    } else {
      this.endTitleText.setText('DEFEAT');
      this.endTitleText.setColor(COLORS.ACCENT_CRIMSON_HEX);
      this.endSubtitleText.setText('ARMORED BUNKER BREACHED');
    }
    this.endOverlay.setVisible(true);
  }

  private updateHpText(snapshot: BaseHpSnapshot): void {
    this.bunkerText.setText(`BUNKER: ${snapshot.bunkerHp}/${snapshot.bunkerMaxHp}`);
    this.riftText.setText(`RIFT:   ${snapshot.riftHp}/${snapshot.riftMaxHp}`);
  }

  private updateSpeedText(speed: SpeedMultiplier): void {
    this.speedText.setText(`${speed}x`);
  }
}
