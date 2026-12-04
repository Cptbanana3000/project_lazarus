import Phaser from 'phaser';
import { COLORS, LOCK_CONFIG, ORBITAL_STRIKE_CONFIG } from '../data/constants';
import { REEL_CONFIG, type ReelSymbolId } from '../data/symbols';
import { ENERGY_CONFIG } from '../data/waves';
import type { GridEvaluation, ReelGrid } from '../systems/ReelSystem';
import {
  applySymbolToCellView,
  buildReelConsoleWidgets,
  setHighlightsVisibleView,
  type ReelConsoleWidgets,
} from './ReelConsoleView';
import { ReelLockState } from './ReelLockState';
import { ReelSpinner } from './ReelSpinner';

export interface ReelConsoleCallbacks {
  onRequestSpin(
    lockedMask: readonly boolean[][],
    currentGrid: ReelGrid
  ): { grid: ReelGrid; evaluation: GridEvaluation } | null;
  onResolveSpin(evaluation: GridEvaluation): void;
  onOrbitalStrike(): void;
}

export class ReelConsole {
  private readonly scene: Phaser.Scene;
  private readonly callbacks: ReelConsoleCallbacks;
  private readonly ui: ReelConsoleWidgets;
  private readonly locks = new ReelLockState();
  private readonly spinner: ReelSpinner;

  private spinning = false;
  private matchEnded = false;
  private inputBlocked = false;
  private hasLandedOnce = false;
  private lastEnergy: number = ENERGY_CONFIG.START;
  private orbitalCharge = 0;
  private currentGrid: ReelGrid = [
    ['marine', 'marine', 'marine'],
    ['pyro', 'pyro', 'pyro'],
    ['turret', 'turret', 'turret'],
  ];

  constructor(scene: Phaser.Scene, callbacks: ReelConsoleCallbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.ui = buildReelConsoleWidgets(scene);
    this.spinner = new ReelSpinner(scene);

    for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
      for (let c = 0; c < REEL_CONFIG.COLS; c++) {
        this.ui.cells[r]?.[c]?.bg.on('pointerdown', () => this.handleCellTap(r, c));
      }
    }

    this.ui.spinBg.on('pointerover', () => {
      if (this.canTriggerSpin()) {
        this.ui.spinBg.setFillStyle(COLORS.SURFACE_ELEVATED);
      }
    });
    this.ui.spinBg.on('pointerout', () => this.refreshSpinButton());
    this.ui.spinBg.on('pointerdown', () => this.handleSpinClick());

    this.ui.orbitalBg.on('pointerover', () => {
      if (this.canFireOrbital()) {
        this.ui.orbitalBg.setFillStyle(COLORS.SURFACE_ELEVATED);
      }
    });
    this.ui.orbitalBg.on('pointerout', () => this.refreshOrbitalButton());
    this.ui.orbitalBg.on('pointerdown', () => {
      if (this.canFireOrbital()) {
        this.callbacks.onOrbitalStrike();
      }
    });

    this.setIdleGrid();
    this.updateEnergy(ENERGY_CONFIG.START, ENERGY_CONFIG.MAX);
    this.updateOrbitalCharge(0);
  }

  public setInputBlocked(blocked: boolean): void {
    this.inputBlocked = blocked;
    this.refreshSpinButton();
    this.refreshOrbitalButton();
  }

  public updateEnergy(current: number, max: number): void {
    this.lastEnergy = current;
    const ratio = Math.max(0, Math.min(1, current / max));
    this.ui.energyFill.width = (this.ui.energyBarWidth - 4) * ratio;
    this.ui.energyText.setText(`${current.toFixed(1)} / ${max}`);
    this.refreshSpinButton();
  }

  public updateOrbitalCharge(charge: number): void {
    this.orbitalCharge = charge;
    this.refreshOrbitalButton();
  }

  public setMatchEnded(ended: boolean): void {
    this.matchEnded = ended;
    this.refreshSpinButton();
    this.refreshOrbitalButton();
  }

  public reset(): void {
    this.spinner.cancel();
    this.spinning = false;
    this.matchEnded = false;
    this.inputBlocked = false;
    this.hasLandedOnce = false;
    this.ui.surgeBanner.setAlpha(0);
    this.locks.clearAll();
    this.syncLockVisuals();
    setHighlightsVisibleView(this.ui, false);
    this.setIdleGrid();
    this.updateOrbitalCharge(0);
    this.refreshSpinButton();
  }

  private canTriggerSpin(): boolean {
    return !this.spinning && !this.matchEnded && !this.inputBlocked && this.lastEnergy >= this.locks.getSpinCost();
  }

  private canFireOrbital(): boolean {
    return !this.matchEnded && !this.inputBlocked && this.orbitalCharge >= ORBITAL_STRIKE_CONFIG.MAX_CHARGE;
  }

  private handleCellTap(row: number, col: number): void {
    if (!this.hasLandedOnce || this.spinning || this.matchEnded || this.inputBlocked) {
      return;
    }
    if (this.locks.toggle(row, col)) {
      this.syncLockVisuals();
      this.refreshSpinButton();
    }
  }

  private syncLockVisuals(): void {
    for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
      for (let c = 0; c < REEL_CONFIG.COLS; c++) {
        const locked = this.locks.isLocked(r, c);
        const cell = this.ui.cells[r]?.[c];
        if (cell) {
          cell.lockBorder.setVisible(locked);
          cell.lockTag.setVisible(locked);
        }
      }
    }
    this.ui.lockHint.setText(`LOCKS: ${this.locks.getCount()}/${LOCK_CONFIG.MAX_LOCKS}`);
  }

  private refreshSpinButton(): void {
    const cost = this.locks.getSpinCost();
    if (this.spinning) {
      this.ui.spinBg.setFillStyle(COLORS.BG_OBSIDIAN).setStrokeStyle(2, COLORS.BORDER_SUBTLE);
      this.ui.spinText.setText('DEPLOYING...').setColor(COLORS.TEXT_MUTED);
      return;
    }
    const ready = this.canTriggerSpin();
    this.ui.spinBg
      .setFillStyle(COLORS.BG_OBSIDIAN)
      .setStrokeStyle(2, ready ? COLORS.ACCENT_AMBER : COLORS.BORDER_SUBTLE);
    this.ui.spinText
      .setText(`SPIN (${cost} EN)`)
      .setColor(ready ? COLORS.ACCENT_AMBER_HEX : COLORS.TEXT_MUTED);
  }

  private refreshOrbitalButton(): void {
    const full = this.orbitalCharge >= ORBITAL_STRIKE_CONFIG.MAX_CHARGE;
    this.ui.orbitalBg
      .setFillStyle(COLORS.BG_OBSIDIAN)
      .setStrokeStyle(2, full ? COLORS.ACCENT_CRIMSON : COLORS.BORDER_SUBTLE);
    this.ui.orbitalText
      .setText(full ? 'ORBITAL\nREADY' : `ORBITAL\n${Math.floor(this.orbitalCharge)}%`)
      .setColor(this.canFireOrbital() ? COLORS.DAMAGE_TEXT_ENEMY : COLORS.TEXT_MUTED);
  }

  private handleSpinClick(): void {
    if (!this.canTriggerSpin()) {
      return;
    }
    const result = this.callbacks.onRequestSpin(this.locks.mask, this.currentGrid);
    if (!result) {
      return;
    }

    setHighlightsVisibleView(this.ui, false);
    this.spinning = true;
    this.refreshSpinButton();

    this.spinner.start(result.grid, result.evaluation, {
      isLocked: (r, c) => this.locks.isLocked(r, c),
      applySymbol: (r, c, symId: ReelSymbolId) => applySymbolToCellView(this.ui, r, c, symId),
      popCell: (r, c) => this.popCell(r, c),
      onColumnsStopped: (grid, evaluation) => {
        this.currentGrid = grid;
        this.hasLandedOnce = true;
        this.finishSpin(evaluation);
      },
    });
  }

  private finishSpin(evaluation: GridEvaluation): void {
    for (const [r, c] of evaluation.highlightedCells) {
      this.ui.cells[r]?.[c]?.highlight.setVisible(true);
    }
    if (evaluation.surgeTriggered) {
      this.ui.surgeBanner.setAlpha(1);
      this.scene.tweens.add({ targets: this.ui.surgeBanner, alpha: 0, delay: 750, duration: 450 });
    }
    this.spinner.scheduleResolve(220, () => {
      this.locks.clearAll();
      this.syncLockVisuals();
      this.spinning = false;
      this.refreshSpinButton();
      if (!this.matchEnded) {
        this.callbacks.onResolveSpin(evaluation);
      }
    });
  }

  private setIdleGrid(): void {
    this.currentGrid = [
      ['marine', 'marine', 'marine'],
      ['pyro', 'pyro', 'pyro'],
      ['turret', 'turret', 'turret'],
    ];
    for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
      for (let c = 0; c < REEL_CONFIG.COLS; c++) {
        applySymbolToCellView(this.ui, r, c, this.currentGrid[r as 0 | 1 | 2][c as 0 | 1 | 2]);
      }
    }
  }

  private popCell(row: number, col: number): void {
    const cell = this.ui.cells[row]?.[col];
    if (cell) {
      cell.tagText.setScale(1.16);
      this.scene.tweens.add({ targets: cell.tagText, scale: 1, duration: 110, ease: 'Cubic.easeOut' });
    }
  }
}
