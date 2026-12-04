import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  COLORS,
  LAYOUT,
  SCENE_KEYS,
  type SpeedMultiplier,
} from '../data/constants';
import type { UpgradeConfig } from '../data/upgrades';
import type { Faction } from '../entities/BaseEntity';
import type { BaseHpSnapshot, BattleScene, WaveSnapshot } from './BattleScene';
import { DebugPanel } from './DebugPanel';
import { DraftModal } from './DraftModal';
import { EndOverlay } from './HudOverlays';
import { ReelConsole } from './ReelConsole';

export class HUDScene extends Phaser.Scene {
  private waveNumText!: Phaser.GameObjects.Text;
  private waveLabelText!: Phaser.GameObjects.Text;
  private bunkerText!: Phaser.GameObjects.Text;
  private riftText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private debugBtnRect!: Phaser.GameObjects.Rectangle;
  private debugPanel!: DebugPanel;
  private reelConsole!: ReelConsole;
  private draftModal!: DraftModal;
  private endOverlay!: EndOverlay;

  constructor() {
    super({ key: SCENE_KEYS.HUD });
  }

  public create(): void {
    const battle = this.scene.get(SCENE_KEYS.BATTLE) as BattleScene;

    this.createTopBar(battle);
    this.reelConsole = new ReelConsole(this, {
      onRequestSpin: (lockedMask, currentGrid) => {
        const res = battle.requestReelSpin(lockedMask, currentGrid);
        if (res) {
          this.debugPanel.setForceMechArmed(false);
        }
        return res;
      },
      onResolveSpin: (evaluation) => battle.resolveReelSpin(evaluation),
      onOrbitalStrike: () => battle.fireOrbitalStrike(),
    });

    this.debugPanel = new DebugPanel(this, {
      onSpawnPlayerUnit: (unitId, lane) => battle.spawnPlayerUnit(unitId, lane),
      onSpawnEnemy: (enemyId, lane) => battle.spawnEnemy(enemyId, lane),
      onCycleSpeed: () => battle.cycleSpeed(),
      onAddEnergy: () => battle.debugAddEnergy(5),
      onAddOrbital: () => battle.debugAddOrbitalCharge(50),
      onTriggerDraft: () => battle.debugTriggerDraft(),
      onToggleWavePause: () => battle.debugToggleWavePause(),
      onForce3xMech: () => battle.debugForceRow1Mech(),
      onRestart: () => battle.restartBattle(),
    });

    this.draftModal = new DraftModal(this, (upgradeId) => battle.selectDraftUpgrade(upgradeId));
    this.endOverlay = new EndOverlay(this, () => battle.restartBattle());

    this.syncAllHud(battle);
    this.bindBattleEvents(battle);
  }

  private bindBattleEvents(battle: BattleScene): void {
    battle.events.on('battle:hp-changed', (snap: BaseHpSnapshot) => this.updateHpText(snap));
    battle.events.on('battle:energy-changed', (snap: { current: number; max: number }) => {
      this.reelConsole.updateEnergy(snap.current, snap.max);
    });
    battle.events.on('battle:orbital-changed', (charge: number) => {
      this.reelConsole.updateOrbitalCharge(charge);
    });
    battle.events.on('battle:wave-changed', (wave: WaveSnapshot) => this.updateWaveText(wave));
    battle.events.on('battle:speed-changed', (speed: SpeedMultiplier) => {
      this.updateSpeedText(speed);
      this.debugPanel.setSpeedLabel(speed);
    });
    battle.events.on('battle:draft-opened', (choices: readonly UpgradeConfig[]) => {
      this.reelConsole.setInputBlocked(true);
      this.draftModal.show(choices);
    });
    battle.events.on('battle:draft-closed', () => {
      this.reelConsole.setInputBlocked(false);
    });
    battle.events.on('battle:ended', (winner: Faction) => {
      this.draftModal.hide();
      this.reelConsole.setMatchEnded(true);
      this.endOverlay.show(winner);
    });
    battle.events.on('battle:restarted', () => {
      this.draftModal.hide();
      this.endOverlay.hide();
      this.reelConsole.reset();
      this.debugPanel.setForceMechArmed(false);
      this.syncAllHud(battle);
    });
  }

  private syncAllHud(battle: BattleScene): void {
    this.updateHpText(battle.getBaseSnapshot());
    this.updateSpeedText(battle.getSpeedMultiplier());
    this.updateWaveText(battle.getWaveSnapshot());
    const energy = battle.getEnergySnapshot();
    this.reelConsole.updateEnergy(energy.current, energy.max);
    this.reelConsole.updateOrbitalCharge(battle.getOrbitalCharge());
  }

  private createTopBar(battle: BattleScene): void {
    this.add.rectangle(0, 0, CANVAS_WIDTH, LAYOUT.TOP_BAR_HEIGHT, COLORS.SURFACE_SLATE).setOrigin(0, 0);
    this.add
      .line(0, LAYOUT.TOP_BAR_HEIGHT - 1, 0, 0, CANVAS_WIDTH, 0, COLORS.BORDER_SUBTLE)
      .setOrigin(0, 0);

    this.waveNumText = this.add.text(12, 12, 'W1', {
      fontSize: '14px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.ACCENT_AMBER_HEX,
    });

    this.waveLabelText = this.add.text(12, 34, 'RECON SWARM', {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    });

    this.bunkerText = this.add.text(152, 16, 'BUNKER: --', {
      fontSize: '11px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    });

    this.riftText = this.add.text(152, 36, 'RIFT: --', {
      fontSize: '11px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_ENEMY,
    });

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

  private updateHpText(snapshot: BaseHpSnapshot): void {
    this.bunkerText.setText(`BUNKER: ${snapshot.bunkerHp}/${snapshot.bunkerMaxHp}`);
    this.riftText.setText(`RIFT:   ${snapshot.riftHp}/${snapshot.riftMaxHp}`);
  }

  private updateWaveText(wave: WaveSnapshot): void {
    this.waveNumText.setText(`W${wave.waveNumber}`);
    this.waveLabelText.setText(wave.label);
  }

  private updateSpeedText(speed: SpeedMultiplier): void {
    this.speedText.setText(`${speed}x`);
  }
}
