import { LOCK_CONFIG } from '../data/constants';
import { REEL_CONFIG } from '../data/symbols';
import { ENERGY_CONFIG } from '../data/waves';

export class ReelLockState {
  public readonly mask: boolean[][] = [
    [false, false, false],
    [false, false, false],
    [false, false, false],
  ];

  public getCount(): number {
    let count = 0;
    for (const row of this.mask) {
      for (const locked of row) {
        if (locked) {
          count++;
        }
      }
    }
    return count;
  }

  public getSpinCost(): number {
    return ENERGY_CONFIG.SPIN_COST + this.getCount() * LOCK_CONFIG.ENERGY_PER_LOCK;
  }

  public isLocked(row: number, col: number): boolean {
    return Boolean(this.mask[row]?.[col]);
  }

  public toggle(row: number, col: number): boolean {
    const rowArr = this.mask[row];
    if (!rowArr) {
      return false;
    }
    const next = !rowArr[col];
    if (next && this.getCount() >= LOCK_CONFIG.MAX_LOCKS) {
      return false;
    }
    rowArr[col] = next;
    return true;
  }

  public clearAll(): void {
    for (let r = 0; r < REEL_CONFIG.ROWS; r++) {
      for (let c = 0; c < REEL_CONFIG.COLS; c++) {
        if (this.mask[r]) {
          this.mask[r]![c] = false;
        }
      }
    }
  }
}
