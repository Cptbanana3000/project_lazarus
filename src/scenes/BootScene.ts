import Phaser from 'phaser';
import { SCENE_KEYS } from '../data/constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }

  public create(): void {
    this.scene.launch(SCENE_KEYS.BATTLE);
    this.scene.launch(SCENE_KEYS.HUD);
    this.scene.stop();
  }
}
