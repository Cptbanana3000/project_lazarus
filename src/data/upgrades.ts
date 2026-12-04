import type { ReelSymbolId } from './symbols';

export type UpgradeId =
  | 'weight_mech'
  | 'weight_pyro'
  | 'weight_plasma'
  | 'weight_turret'
  | 'purge_scrap'
  | 'overclock_reactor'
  | 'reinforce_bunker'
  | 'ap_rounds'
  | 'orbital_payload';

export interface UpgradeConfig {
  readonly id: UpgradeId;
  readonly title: string;
  readonly category: 'REEL' | 'REACTOR' | 'COMBAT' | 'ORBITAL';
  readonly description: string;
  readonly symbolTarget?: ReelSymbolId;
  readonly weightAdd?: number;
  readonly weightMult?: number;
  readonly regenBonusPerSec?: number;
  readonly bunkerReinforceHp?: number;
  readonly playerDamageMultAdd?: number;
  readonly orbitalDamageBonus?: number;
}

export const DRAFT_CARD_COUNT = 3;

export const UPGRADES: readonly UpgradeConfig[] = [
  {
    id: 'weight_mech',
    title: 'HEAVY PODS',
    category: 'REEL',
    description: '+8 Siege Mech weight on Orbital Reel.',
    symbolTarget: 'mech',
    weightAdd: 8,
  },
  {
    id: 'weight_pyro',
    title: 'NAPALM MANIFEST',
    category: 'REEL',
    description: '+10 Pyro weight on Orbital Reel.',
    symbolTarget: 'pyro',
    weightAdd: 10,
  },
  {
    id: 'weight_plasma',
    title: 'CORE INJECTION',
    category: 'REEL',
    description: '+8 Plasma Core weight on Orbital Reel.',
    symbolTarget: 'plasma',
    weightAdd: 8,
  },
  {
    id: 'weight_turret',
    title: 'SENTRY MATRIX',
    category: 'REEL',
    description: '+10 Auto-Turret weight on Orbital Reel.',
    symbolTarget: 'turret',
    weightAdd: 10,
  },
  {
    id: 'purge_scrap',
    title: 'PURGE SCRAP',
    category: 'REEL',
    description: '-50% Scrap hazard weight on Reel.',
    symbolTarget: 'scrap',
    weightMult: 0.5,
  },
  {
    id: 'overclock_reactor',
    title: 'OVERCLOCK REACTOR',
    category: 'REACTOR',
    description: '+0.3 / sec passive Energy Regen.',
    regenBonusPerSec: 0.3,
  },
  {
    id: 'reinforce_bunker',
    title: 'REINFORCE BUNKER',
    category: 'COMBAT',
    description: '+300 Bunker Max HP and heal +300 HP.',
    bunkerReinforceHp: 300,
  },
  {
    id: 'ap_rounds',
    title: 'AP ROUNDS',
    category: 'COMBAT',
    description: '+25% Player unit damage this run.',
    playerDamageMultAdd: 0.25,
  },
  {
    id: 'orbital_payload',
    title: 'ORBITAL PAYLOAD',
    category: 'ORBITAL',
    description: '+80 Orbital Strike damage.',
    orbitalDamageBonus: 80,
  },
];
