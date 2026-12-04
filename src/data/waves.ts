import type { EnemyId } from './enemies';
import type { LaneIndex } from './constants';

export interface WaveSpawnEntry {
  readonly delayMs: number;
  readonly enemyId: EnemyId;
  readonly lane: LaneIndex;
}

export interface WaveConfig {
  readonly waveNumber: number;
  readonly label: string;
  readonly spawns: readonly WaveSpawnEntry[];
}

export const INITIAL_WAVE: WaveConfig = {
  waveNumber: 1,
  label: 'SPRINT 1 SANDBOX',
  spawns: [],
};
