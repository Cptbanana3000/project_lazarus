import Phaser from 'phaser';
import { REEL_CONFIG, REEL_SYMBOL_LIST, type ReelSymbolId } from '../data/symbols';
import type { GridEvaluation, ReelGrid } from '../systems/ReelSystem';

export interface SpinAnimationCallbacks {
  isLocked(row: number, col: number): boolean;
  applySymbol(row: number, col: number, symbolId: ReelSymbolId): void;
  popCell(row: number, col: number): void;
  onColumnsStopped(grid: ReelGrid, evaluation: GridEvaluation): void;
}

export class ReelSpinner {
  private activeTimers: Phaser.Time.TimerEvent[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  public start(
    grid: ReelGrid,
    evaluation: GridEvaluation,
    callbacks: SpinAnimationCallbacks
  ): void {
    this.cancel();
    const stoppedCols = [false, false, false];

    const cycleTimer = this.scene.time.addEvent({
      delay: REEL_CONFIG.CYCLE_INTERVAL_MS,
      loop: true,
      callback: () => {
        for (let c = 0; c < REEL_CONFIG.COLS; c++) {
          if (stoppedCols[c]) {
            continue;
          }
          for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
            if (!callbacks.isLocked(r, c)) {
              const rnd = REEL_SYMBOL_LIST[Math.floor(Math.random() * REEL_SYMBOL_LIST.length)]!;
              callbacks.applySymbol(r, c, rnd.id);
            }
          }
        }
      },
    });
    this.activeTimers.push(cycleTimer);

    REEL_CONFIG.STOP_DELAYS_MS.forEach((delayMs, col) => {
      const stopTimer = this.scene.time.delayedCall(delayMs, () => {
        stoppedCols[col] = true;
        for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
          callbacks.applySymbol(r, col, grid[r as 0 | 1 | 2][col as 0 | 1 | 2]);
          if (!callbacks.isLocked(r, col)) {
            callbacks.popCell(r, col);
          }
        }
        if (col === REEL_CONFIG.COLS - 1) {
          cycleTimer.remove(false);
          callbacks.onColumnsStopped(grid, evaluation);
        }
      });
      this.activeTimers.push(stopTimer);
    });
  }

  public scheduleResolve(delayMs: number, fn: () => void): void {
    this.activeTimers.push(this.scene.time.delayedCall(delayMs, fn));
  }

  public cancel(): void {
    this.activeTimers.forEach((t) => t.remove(false));
    this.activeTimers = [];
  }
}
