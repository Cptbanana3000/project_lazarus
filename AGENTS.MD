# AGENTS.md

## Role & Stack
You are building a 2D mobile roguelike lane-defense game using:
- **Engine:** Phaser 4 (`phaser@^4.1.0`) + TypeScript (strict mode) + Vite
- **Mobile Packaging:** Capacitor 9 (`@capacitor/core`, `@capacitor/android`) — added in Sprint 4
- **Target Resolution:** Portrait `540x960` logical canvas (`Phaser.Scale.FIT`, centered)

## Non-Negotiable Rules
1. **Plan first:** Always present a concise file-by-file plan before editing or creating files.
2. **File size cap:** Keep every `.ts` file under 250 lines. Split logic into focused modules rather than growing monolithic scenes.
3. **Strict separation of concerns:**
   - `src/data/` — Pure data configs only (`units.ts`, `enemies.ts`, `symbols.ts`, `waves.ts`, `constants.ts`). Never hardcode combat numbers inside scene or system files.
   - `src/systems/` — Pure TypeScript game logic (combat, lane movement, reel RNG, match evaluator, wave spawner). Zero Phaser rendering calls in math/RNG helpers where avoidable.
   - `src/entities/` — Unit, Enemy, Projectile, and Bunker wrappers.
   - `src/scenes/` — Phaser scenes (`BootScene`, `BattleScene`, `HUDScene`).
4. **Placeholder-first rendering:** Use crisp procedural graphics/shapes and clean labels until Sprint 5. Route all visual creation through a single `src/rendering/SpriteFactory.ts` so real spritesheets can swap in later without touching gameplay logic.
5. **Mandatory Debug Overlay:** Maintain a toggleable debug panel (top-right corner button) for testing waves, energy, speed (`1x / 2x / 3x`), and forced reel outcomes.
6. **Zero scope creep:** Only implement what the current Sprint specifies. Do not invent menus, monetization, or extra mechanics unless requested.
7. **Verify every sprint:** Run `npm run build` (TypeScript + Vite check) and fix all type/build errors before reporting completion.