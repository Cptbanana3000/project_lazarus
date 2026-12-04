import { LANE_INDICES, PLASMA_BUFF, type LaneIndex, type UnitTier } from '../data/constants';
import {
  REEL_CONFIG,
  REEL_SYMBOLS,
  REEL_SYMBOL_LIST,
  type ReelSymbolId,
} from '../data/symbols';
import type { PlayerUnitId } from '../data/units';

export type ReelGrid = [
  [ReelSymbolId, ReelSymbolId, ReelSymbolId],
  [ReelSymbolId, ReelSymbolId, ReelSymbolId],
  [ReelSymbolId, ReelSymbolId, ReelSymbolId],
];

export interface RowDeployment {
  readonly lane: LaneIndex;
  readonly unitId: PlayerUnitId;
  readonly tier: UnitTier;
  readonly supercharged: boolean;
  readonly isApexDropPod: boolean;
  readonly xOffset: number;
}

export interface GridEvaluation {
  readonly deployments: readonly RowDeployment[];
  readonly highlightedCells: ReadonlyArray<readonly [number, number]>;
  readonly energyGain: number;
  readonly scrapCount: number;
  readonly surgeTriggered: boolean;
}

export class ReelSystem {
  private forcedRow1Symbol: ReelSymbolId | null = null;

  constructor(private readonly rng: () => number = Math.random) {}

  public forceNextRow1(symbolId: ReelSymbolId): void {
    this.forcedRow1Symbol = symbolId;
  }

  public clearForced(): void {
    this.forcedRow1Symbol = null;
  }

  public rollRandomSymbol(getWeight: (id: ReelSymbolId) => number = (id) => REEL_SYMBOLS[id].weight): ReelSymbolId {
    let totalWeight = 0;
    for (const sym of REEL_SYMBOL_LIST) {
      totalWeight += getWeight(sym.id);
    }

    let roll = this.rng() * totalWeight;
    for (const sym of REEL_SYMBOL_LIST) {
      roll -= getWeight(sym.id);
      if (roll <= 0) {
        return sym.id;
      }
    }
    return 'marine';
  }

  public rollGrid(
    lockedMask?: readonly boolean[][],
    currentGrid?: ReelGrid,
    getWeight?: (id: ReelSymbolId) => number
  ): ReelGrid {
    const pick = (r: 0 | 1 | 2, c: 0 | 1 | 2): ReelSymbolId => {
      if (lockedMask?.[r]?.[c] && currentGrid) {
        return currentGrid[r][c];
      }
      return this.rollRandomSymbol(getWeight);
    };

    const grid: ReelGrid = [
      [pick(0, 0), pick(0, 1), pick(0, 2)],
      [pick(1, 0), pick(1, 1), pick(1, 2)],
      [pick(2, 0), pick(2, 1), pick(2, 2)],
    ];

    if (this.forcedRow1Symbol !== null) {
      grid[1] = [this.forcedRow1Symbol, this.forcedRow1Symbol, this.forcedRow1Symbol];
      this.forcedRow1Symbol = null;
    }

    return grid;
  }

  public evaluateGrid(grid: ReelGrid): GridEvaluation {
    const deployments: RowDeployment[] = [];
    const highlighted = new Set<string>();
    let energyGain = 0;
    let scrapCount = 0;
    let surgeTriggered = false;

    const markCell = (r: number, c: number): void => {
      highlighted.add(`${r},${c}`);
    };

    for (const lane of LANE_INDICES) {
      const row = grid[lane];
      const counts = new Map<ReelSymbolId, number[]>();

      for (let col = 0; col < REEL_CONFIG.COLS; col++) {
        const symId = row[col]!;
        if (symId === 'scrap') {
          scrapCount++;
        } else if (symId === 'plasma' && !this.hasAdjacentUnit(row, col)) {
          energyGain += PLASMA_BUFF.SOLO_ENERGY_FALLBACK;
        }
        const cols = counts.get(symId) ?? [];
        cols.push(col);
        counts.set(symId, cols);
      }

      const plasmaCols = counts.get('plasma');
      if (plasmaCols && plasmaCols.length === 3) {
        surgeTriggered = true;
        energyGain += REEL_CONFIG.SURGE_ENERGY_BONUS;
        plasmaCols.forEach((c) => markCell(lane, c));
      }

      const rowSpawns: Omit<RowDeployment, 'xOffset'>[] = [];
      for (const [symId, cols] of counts.entries()) {
        const unitId = REEL_SYMBOLS[symId].unitId;
        if (unitId === null) {
          continue;
        }
        const count = cols.length;
        const supercharged = cols.some((c) => this.hasAdjacentPlasma(row, c));
        if (count >= 2 || supercharged) {
          cols.forEach((c) => markCell(lane, c));
        }
        const tier: UnitTier = count === 3 ? 'elite' : count === 2 ? 'veteran' : 'standard';
        rowSpawns.push({
          lane,
          unitId,
          tier,
          supercharged,
          isApexDropPod: count === 3,
        });
      }

      rowSpawns.forEach((entry, idx) => {
        deployments.push({
          ...entry,
          xOffset: idx * REEL_CONFIG.ROW_SPAWN_X_STEP,
        });
      });
    }

    const lines: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
      [[0, 0], [1, 0], [2, 0]],
      [[0, 1], [1, 1], [2, 1]],
      [[0, 2], [1, 2], [2, 2]],
      [[0, 0], [1, 1], [2, 2]],
      [[0, 2], [1, 1], [2, 0]],
    ];

    for (const line of lines) {
      const [a, b, c] = line;
      if (!a || !b || !c) {
        continue;
      }
      const idA = grid[a[0] as 0 | 1 | 2][a[1] as 0 | 1 | 2];
      const idB = grid[b[0] as 0 | 1 | 2][b[1] as 0 | 1 | 2];
      const idC = grid[c[0] as 0 | 1 | 2][c[1] as 0 | 1 | 2];
      if (idA === idB && idB === idC) {
        surgeTriggered = true;
        energyGain += REEL_CONFIG.SURGE_ENERGY_BONUS;
        markCell(a[0], a[1]);
        markCell(b[0], b[1]);
        markCell(c[0], c[1]);
      }
    }

    const highlightedCells = Array.from(highlighted).map((key) => {
      const [r, c] = key.split(',').map(Number);
      return [r ?? 0, c ?? 0] as const;
    });

    return { deployments, highlightedCells, energyGain, scrapCount, surgeTriggered };
  }

  private hasAdjacentPlasma(row: readonly [ReelSymbolId, ReelSymbolId, ReelSymbolId], col: number): boolean {
    return (col > 0 && row[col - 1] === 'plasma') || (col < 2 && row[col + 1] === 'plasma');
  }

  private hasAdjacentUnit(row: readonly [ReelSymbolId, ReelSymbolId, ReelSymbolId], col: number): boolean {
    const leftIsUnit = col > 0 && REEL_SYMBOLS[row[col - 1]!].unitId !== null;
    const rightIsUnit = col < 2 && REEL_SYMBOLS[row[col + 1]!].unitId !== null;
    return leftIsUnit || rightIsUnit;
  }
}
