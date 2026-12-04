# GAME_BIBLE.md — PROJECT_LAZARUS (Working Title)

## Core Concept
A dark sci-fi demon-defense roguelike for Android combining **horizontal 3-lane Clash Royale tug-of-war** with a **live 3×3 Orbital Drop-Pod Reel**.
- **Theme:** Gritty dark sci-fi / Hell-defense (Drop-Pod Terminal & Reactor, NOT a casino fruit machine — avoids store gambling flags).
- **Visual Direction:** Clean, high-contrast minimalist dark UI (`#0D0F14` slate/obsidian surfaces, crisp flat borders, crimson/amber hazard accents). No generic neon purple/cyan gradients.

## Screen Layout (Portrait 540×960)
- **Top Bar (`0–70px`):** Wave counter, Bunker HP, Rift HP, Speed toggle, Debug button.
- **Battlefield (`70–470px`, 400px tall):**
  - Left side (`x = 55`): **Armored Bunker** (player base).
  - Right side (`x = 485`): **Hell Rift** (enemy portal).
  - **3 Horizontal Lanes:** Lane 0 (Top), Lane 1 (Mid), Lane 2 (Bottom).
- **Drop-Pod Reel Console (`470–960px`, 490px tall):**
  - **3×3 Symbol Grid:** Row 0 deploys to Lane 0, Row 1 to Lane 1, Row 2 to Lane 2.
  - **Tap-to-Lock:** Tap any cell to lock it for the next spin (+1 Energy per locked tile, max 3 locks).
  - **Bottom Controls:** Reactor Energy bar (auto-regens + bonus on kills), big thumb-friendly **SPIN** button, and manual **ORBITAL STRIKE** button (charged by Overheat/Scrap tiles).

## Core Match Rules (Sprint 2+)
- **1 Symbol in Row:** Deploys 1 Standard unit into that row's lane.
- **2 Matching in Row:** Deploys a **Veteran** unit (+60% HP, +40% DMG, golden border).
- **3 Matching in Row (Row Jackpot):** Calls an **Apex Drop-Pod** (AoE crush damage on landing + spawns Elite/Heavy variant).
- **Vertical / Diagonal 3-of-a-Kind:** Triggers global buff (e.g., Overdrive fire rate or Bunker repair).
- **Overheat / Scrap Tile:** Spawns no unit, adds +25% charge to Orbital Strike.

## MVP Roster (6 Symbols + 3 Demons)
### Player Reel Symbols
1. **Marine (Common):** Ranged rifleman; balanced HP and fire rate.
2. **Pyro (Uncommon):** Short-range flamethrower/shotgunner; AoE cone vs swarms.
3. **Siege Mech (Rare):** Heavy tank; high HP, slow heavy cannon, knockback.
4. **Auto-Turret (Uncommon):** Stationary lane sentry deployed forward; decays over time.
5. **Plasma Core (Modifier):** No unit spawned; buffs adjacent units in the same row (+50% damage & shield).
6. **Scrap / Overheat (Hazard):** No unit spawned; charges Orbital Strike (+25%).

### Demon Enemies
1. **Imp:** Fast melee rusher; low HP, swarms lanes.
2. **Hell Spitter:** Mid-range fireball demon; stops at range to shoot frontline units.
3. **Cyber-Brute (Mini-Boss):** Slow, armored tank; heavy melee smash against units and Bunker.

## Sprint Roadmap
- **Sprint 1:** Project scaffold + 3-lane battlefield + Bunker vs. Hell Rift + manual Debug spawning of Marines & Imps + combat/projectiles/win-loss.
- **Sprint 2:** Live 3×3 Drop-Pod Reel, Reactor Energy regen, staggered reel stops, Row 1/2/3 lane deployment, 2x Veteran & 3x Drop-Pod matches.
- **Sprint 3:** Tap-to-Lock & Re-spin, Scrap → Orbital Strike manual skill, Plasma Core adjacency buffs, wave escalation + between-wave symbol drafting.
- **Sprint 4:** Game feel & juice (screen shake, hit-stop, white flash, blood decals, Web Audio SFX) + Capacitor 9 Android APK build.
- **Sprint 5:** Swap `SpriteFactory` placeholders for custom dark sci-fi spritesheets.