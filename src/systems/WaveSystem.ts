import { LANE_INDICES, type LaneIndex } from '../data/constants';
import type { EnemyId } from '../data/enemies';
import { WAVES, type WaveConfig } from '../data/waves';

export interface WaveSpawnInstruction {
  readonly enemyId: EnemyId;
  readonly lane: LaneIndex;
}

export class WaveSystem {
  private waveIndex = 0;
  private spawnIndex = 0;
  private elapsedMs = 0;
  private resting = false;
  private paused = false;

  constructor(private readonly rng: () => number = Math.random) {}

  public getCurrentWaveNumber(): number {
    return this.getCurrentWave().waveNumber;
  }

  public getCurrentWaveLabel(): string {
    return this.getCurrentWave().label;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public togglePause(): boolean {
    this.paused = !this.paused;
    return this.paused;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public reset(): void {
    this.waveIndex = 0;
    this.spawnIndex = 0;
    this.elapsedMs = 0;
    this.resting = false;
  }

  public update(dtMs: number): {
    spawns: WaveSpawnInstruction[];
    waveChanged: boolean;
    waveCompleted: boolean;
  } {
    const spawns: WaveSpawnInstruction[] = [];
    let waveChanged = false;
    let waveCompleted = false;

    if (this.paused || dtMs <= 0) {
      return { spawns, waveChanged, waveCompleted };
    }

    this.elapsedMs += dtMs;

    // Loop safely across spawns/waves when simulation delta is large (e.g., 3x speed)
    let guard = 0;
    while (guard < 12) {
      guard++;
      const wave = this.getCurrentWave();

      if (this.resting) {
        if (this.elapsedMs < wave.restAfterMs) {
          break;
        }
        this.elapsedMs -= wave.restAfterMs;
        this.resting = false;
        this.spawnIndex = 0;
        if (this.waveIndex < WAVES.length - 1) {
          this.waveIndex++;
          waveChanged = true;
          waveCompleted = true;
          break;
        }
        continue;
      }

      const nextEntry = wave.spawns[this.spawnIndex];
      if (!nextEntry) {
        this.resting = true;
        continue;
      }

      if (this.elapsedMs < nextEntry.delayMs) {
        break;
      }

      this.elapsedMs -= nextEntry.delayMs;
      this.spawnIndex++;
      spawns.push({
        enemyId: nextEntry.enemyId,
        lane: this.pickRandomLane(),
      });

      if (this.spawnIndex >= wave.spawns.length) {
        this.resting = true;
      }
    }

    return { spawns, waveChanged, waveCompleted };
  }

  private getCurrentWave(): WaveConfig {
    return WAVES[this.waveIndex] ?? WAVES[0]!;
  }

  private pickRandomLane(): LaneIndex {
    const idx = Math.floor(this.rng() * LANE_INDICES.length) % LANE_INDICES.length;
    return LANE_INDICES[idx] ?? 1;
  }
}
