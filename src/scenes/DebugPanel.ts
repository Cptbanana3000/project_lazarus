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
  onRestart(): void;
}

export class DebugPanel {
  public readonly container: Phaser.GameObjects.Container;
  private readonly speedBtnLabel: Phaser.GameObjects.Text;
  private visible = false;

  constructor(scene: Phaser.Scene, callbacks: DebugPanelCallbacks) {
    const panelWidth = 318;
    const panelX = CANVAS_WIDTH - panelWidth - 8;
    const panelY = 74;
    const panelHeight = 368;

    this.container = scene.add.container(panelX, panelY);
    this.container.setDepth(50);
    this.container.setVisible(false);

    const bg = scene.add.rectangle(0, 0, panelWidth, panelHeight, COLORS.SURFACE_SLATE, 0.96);
    bg.setOrigin(0, 0);
    bg.setStrokeStyle(1.5, COLORS.BORDER_ACTIVE);
    this.container.add(bg);

    const title = scene.add.text(10, 10, 'DEBUG CONSOLE', {
      fontSize: '12px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    });
    this.container.add(title);

    // Speed toggle button
    const speedBtn = this.makeButton(scene, 148, 8, 76, 22, 'SPD: 1x', COLORS.ACCENT_AMBER, () => {
      const next = callbacks.onCycleSpeed();
      this.setSpeedLabel(next);
    });
    this.speedBtnLabel = speedBtn.label;
    this.container.add(speedBtn.group);

    // Instant Restart button
    const restartBtn = this.makeButton(scene, 232, 8, 76, 22, 'RESTART', COLORS.ACCENT_CRIMSON, () => {
      callbacks.onRestart();
    });
    this.container.add(restartBtn.group);

    // Player units section
    let cursorY = 44;
    const playerHeader = scene.add.text(10, cursorY, 'PLAYER UNITS', {
      fontSize: '10px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.TEXT_MUTED,
    });
    this.container.add(playerHeader);
    cursorY += 18;

    for (const unit of PLAYER_UNIT_LIST) {
      this.addSpawnRow(scene, cursorY, unit.name, unit.strokeColor, (lane) => {
        callbacks.onSpawnPlayerUnit(unit.id, lane);
      });
      cursorY += 36;
    }

    cursorY += 6;
    const enemyHeader = scene.add.text(10, cursorY, 'DEMONS', {
      fontSize: '10px',
      fontStyle: 'bold',
      fontFamily: 'monospace',
      color: COLORS.DAMAGE_TEXT_ENEMY,
    });
    this.container.add(enemyHeader);
    cursorY += 18;

    for (const enemy of ENEMY_LIST) {
      this.addSpawnRow(scene, cursorY, enemy.name, enemy.strokeColor, (lane) => {
        callbacks.onSpawnEnemy(enemy.id, lane);
      });
      cursorY += 36;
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

  private addSpawnRow(
    scene: Phaser.Scene,
    y: number,
    name: string,
    accentColor: number,
    onSpawn: (lane: LaneIndex) => void
  ): void {
    const label = scene.add.text(12, y + 7, name, {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: COLORS.TEXT_PRIMARY,
    });
    this.container.add(label);

    LANE_INDICES.forEach((lane, idx) => {
      const btnX = 148 + idx * 54;
      const btn = this.makeButton(scene, btnX, y, 48, 26, `L${lane}`, accentColor, () => {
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
    const rect = scene.add.rectangle(0, 0, width, height, COLORS.BG_OBSIDIAN, 1).setOrigin(0, 0);
    rect.setStrokeStyle(1.2, borderColor);
    rect.setInteractive({ useHandCursor: true });

    const label = scene.add
      .text(width / 2, height / 2, text, {
        fontSize: '10px',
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
