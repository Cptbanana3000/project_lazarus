import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  COLORS,
  LANE_INDICES,
  type LaneIndex,
  type SpeedMultiplier,
} from '../data/constants';
import { ENEMY_LIST, type EnemyId } from '../data/enemies';
import { PLAYER_UNIT_LIST, type PlayerUnitId } from '../data/units';

export interface DebugPanelCallbacks {
  onSpawnPlayerUnit(unitId: PlayerUnitId, lane: LaneIndex): void;
  onSpawnEnemy(enemyId: EnemyId, lane: LaneIndex): void;
  onCycleSpeed(): SpeedMultiplier;
  onAddEnergy(): void;
  onAddOrbital(): void;
  onTriggerDraft(): void;
  onToggleWavePause(): boolean;
  onForce3xMech(): void;
  onRestart(): void;
}

export class DebugPanel {
  public readonly container: Phaser.GameObjects.Container;
  private readonly speedBtnLabel: Phaser.GameObjects.Text;
  private readonly pauseBtnLabel: Phaser.GameObjects.Text;
  private readonly forceMechLabel: Phaser.GameObjects.Text;
  private visible = false;

  constructor(scene: Phaser.Scene, callbacks: DebugPanelCallbacks) {
    const panelWidth = 318;
    const panelX = CANVAS_WIDTH - panelWidth - 8;
    const panelY = 74;
    const panelHeight = 390;

    this.container = scene.add.container(panelX, panelY).setDepth(50).setVisible(false);

    const bg = scene.add
      .rectangle(0, 0, panelWidth, panelHeight, COLORS.SURFACE_SLATE, 0.96)
      .setOrigin(0, 0)
      .setStrokeStyle(1.5, COLORS.BORDER_ACTIVE);
    this.container.add(bg);

    this.container.add(
      scene.add.text(10, 10, 'DEBUG CONSOLE', {
        fontSize: '12px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
    );

    const speedBtn = this.makeButton(scene, 148, 8, 76, 22, 'SPD: 1x', COLORS.ACCENT_AMBER, () => {
      this.setSpeedLabel(callbacks.onCycleSpeed());
    });
    this.speedBtnLabel = speedBtn.label;
    this.container.add(speedBtn.group);

    const restartBtn = this.makeButton(scene, 232, 8, 76, 22, 'RESTART', COLORS.ACCENT_CRIMSON, () => {
      this.setForceMechArmed(false);
      callbacks.onRestart();
    });
    this.container.add(restartBtn.group);

    const energyBtn = this.makeButton(scene, 10, 36, 92, 22, '+5 ENERGY', COLORS.ENERGY_FILL, () => {
      callbacks.onAddEnergy();
    });
    const pauseBtn = this.makeButton(scene, 108, 36, 100, 22, 'PAUSE WAVES', COLORS.BORDER_ACTIVE, () => {
      this.setWavePausedLabel(callbacks.onToggleWavePause());
    });
    const forceBtn = this.makeButton(scene, 214, 36, 94, 22, 'FORCE 3x MECH', COLORS.ACCENT_GOLD, () => {
      callbacks.onForce3xMech();
      this.setForceMechArmed(true);
    });
    this.pauseBtnLabel = pauseBtn.label;
    this.forceMechLabel = forceBtn.label;
    this.container.add([energyBtn.group, pauseBtn.group, forceBtn.group]);

    const orbitalBtn = this.makeButton(scene, 10, 62, 146, 22, '+50% ORBITAL', COLORS.ACCENT_CRIMSON, () => {
      callbacks.onAddOrbital();
    });
    const draftBtn = this.makeButton(scene, 162, 62, 146, 22, 'TRIGGER DRAFT', COLORS.SHIELD_CYAN, () => {
      callbacks.onTriggerDraft();
    });
    this.container.add([orbitalBtn.group, draftBtn.group]);

    let cursorY = 92;
    this.container.add(
      scene.add.text(10, cursorY, 'PLAYER UNITS', {
        fontSize: '10px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_MUTED,
      })
    );
    cursorY += 15;

    for (const unit of PLAYER_UNIT_LIST) {
      this.addSpawnRow(scene, cursorY, unit.name, unit.strokeColor, (lane) => {
        callbacks.onSpawnPlayerUnit(unit.id, lane);
      });
      cursorY += 31;
    }

    cursorY += 5;
    this.container.add(
      scene.add.text(10, cursorY, 'DEMONS', {
        fontSize: '10px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.DAMAGE_TEXT_ENEMY,
      })
    );
    cursorY += 15;

    for (const enemy of ENEMY_LIST) {
      this.addSpawnRow(scene, cursorY, enemy.name, enemy.strokeColor, (lane) => {
        callbacks.onSpawnEnemy(enemy.id, lane);
      });
      cursorY += 31;
    }
  }

  public toggle(): boolean {
    this.visible = !this.visible;
    this.container.setVisible(this.visible);
    return this.visible;
  }

  public setSpeedLabel(speed: SpeedMultiplier): void {
    this.speedBtnLabel.setText(`SPD: ${speed}x`);
  }

  public setWavePausedLabel(paused: boolean): void {
    this.pauseBtnLabel.setText(paused ? 'WAVES: PAUSED' : 'PAUSE WAVES');
    this.pauseBtnLabel.setColor(paused ? COLORS.ACCENT_AMBER_HEX : COLORS.TEXT_PRIMARY);
  }

  public setForceMechArmed(armed: boolean): void {
    this.forceMechLabel.setText(armed ? '3x MECH ARMED' : 'FORCE 3x MECH');
    this.forceMechLabel.setColor(armed ? COLORS.DAMAGE_TEXT_PLAYER : COLORS.TEXT_PRIMARY);
  }

  private addSpawnRow(
    scene: Phaser.Scene,
    y: number,
    name: string,
    accentColor: number,
    onSpawn: (lane: LaneIndex) => void
  ): void {
    this.container.add(
      scene.add.text(12, y + 6, name, {
        fontSize: '11px',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
    );

    LANE_INDICES.forEach((lane, idx) => {
      const btn = this.makeButton(scene, 148 + idx * 54, y, 48, 25, `L${lane}`, accentColor, () => {
        onSpawn(lane);
      });
      this.container.add(btn.group);
    });
  }

  private makeButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    borderColor: number,
    onClick: () => void
  ): { group: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text } {
    const group = scene.add.container(x, y);
    const rect = scene.add
      .rectangle(0, 0, width, height, COLORS.BG_OBSIDIAN, 1)
      .setOrigin(0, 0)
      .setStrokeStyle(1.2, borderColor)
      .setInteractive({ useHandCursor: true });

    const label = scene.add
      .text(width / 2, height / 2, text, {
        fontSize: '9px',
        fontStyle: 'bold',
        fontFamily: 'monospace',
        color: COLORS.TEXT_PRIMARY,
      })
      .setOrigin(0.5);

    rect.on('pointerover', () => rect.setFillStyle(COLORS.SURFACE_ELEVATED, 1));
    rect.on('pointerout', () => rect.setFillStyle(COLORS.BG_OBSIDIAN, 1));
    rect.on('pointerdown', onClick);

    group.add([rect, label]);
    return { group, label };
  }
}
