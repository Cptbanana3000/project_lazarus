import type { EnemyId } from './enemies';

export const ENERGY_CONFIG = {
  MAX: 10,
  START: 5,
  REGEN_PER_SEC: 1.0,
  KILL_BONUS: 0.5,
  SPIN_COST: 3,
} as const;

export interface WaveSpawnEntry {
  readonly delayMs: number;
  readonly enemyId: EnemyId;
}

export interface WaveConfig {
  readonly waveNumber: number;
  readonly label: string;
  readonly restAfterMs: number;
  readonly spawns: readonly WaveSpawnEntry[];
}

export const WAVES: readonly WaveConfig[] = [
  {
    waveNumber: 1,
    label: 'RECON SWARM',
    restAfterMs: 2800,
    spawns: [
      { delayMs: 1200, enemyId: 'imp' },
      { delayMs: 2200, enemyId: 'imp' },
      { delayMs: 2400, enemyId: 'imp' },
      { delayMs: 2400, enemyId: 'imp' },
      { delayMs: 2600, enemyId: 'hell_spitter' },
    ],
  },
  {
    waveNumber: 2,
    label: 'ASH VANGUARD',
    restAfterMs: 2600,
    spawns: [
      { delayMs: 1120, enemyId: 'imp' },
      { delayMs: 960, enemyId: 'imp' },
      { delayMs: 1680, enemyId: 'hell_spitter' },
      { delayMs: 1440, enemyId: 'imp' },
      { delayMs: 1600, enemyId: 'hell_spitter' },
      { delayMs: 1360, enemyId: 'imp' },
    ],
  },
  {
    waveNumber: 3,
    label: 'BRUTE BREACH',
    restAfterMs: 3000,
    spawns: [
      { delayMs: 1200, enemyId: 'imp' },
      { delayMs: 1280, enemyId: 'hell_spitter' },
      { delayMs: 1760, enemyId: 'cyber_brute' },
      { delayMs: 1280, enemyId: 'imp' },
      { delayMs: 1440, enemyId: 'imp' },
      { delayMs: 1760, enemyId: 'hell_spitter' },
    ],
  },
  {
    waveNumber: 4,
    label: 'RIFT SURGE',
    restAfterMs: 2800,
    spawns: [
      { delayMs: 960, enemyId: 'imp' },
      { delayMs: 880, enemyId: 'imp' },
      { delayMs: 1280, enemyId: 'hell_spitter' },
      { delayMs: 1200, enemyId: 'hell_spitter' },
      { delayMs: 1040, enemyId: 'imp' },
      { delayMs: 1120, enemyId: 'imp' },
      { delayMs: 1440, enemyId: 'hell_spitter' },
    ],
  },
  {
    waveNumber: 5,
    label: 'HELLFIRE OVERLORD',
    restAfterMs: 2800,
    spawns: [
      { delayMs: 1120, enemyId: 'imp' },
      { delayMs: 1120, enemyId: 'hell_spitter' },
      { delayMs: 1600, enemyId: 'cyber_brute' },
      { delayMs: 1040, enemyId: 'imp' },
      { delayMs: 1200, enemyId: 'hell_spitter' },
      { delayMs: 1440, enemyId: 'imp' },
      { delayMs: 1760, enemyId: 'cyber_brute' },
    ],
  },
];
