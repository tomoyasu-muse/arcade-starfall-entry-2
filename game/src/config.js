// Starfall Salvage — tuning constants. One place holds every number that
// shapes how the game feels, so balance tweaks never touch the logic.
export const CFG = {
  W: 1280,
  H: 720,

  // The lantern skiff the player pilots.
  skiff: {
    radius: 26,
    speed: 430,          // px per second, normal steering
    dashSpeed: 1150,     // px per second while dashing
    dashTime: 0.18,      // seconds a dash lasts
    dashCooldown: 1.2,   // seconds before the next dash
    catchRadius: 46,     // how close a shard must be to count as caught
    dashCatchRadius: 84, // doubled reach while dashing
    minY: 150,           // the skiff stays in the open sea, below the HUD
    maxY: 672,
  },

  // Falling things.
  shard: {
    radius: 15,
    baseSpeed: 150,
    speedPerWave: 13,
    value: 100,
  },
  comet: {
    radius: 20,
    speed: 300,
    value: 300,          // a gold comet pays triple a shard
    chance: 0.07,        // share of spawns that are comets
  },
  meteor: {
    radius: 24,
    baseSpeed: 175,
    speedPerWave: 11,
    homing: 95,          // px/s of drift steering toward the skiff
    nearMissRadius: 74,  // passing inside this without a hit pays +50
    value: 150,          // dash-smash reward
  },
  shield: {
    radius: 18,
    chance: 0.03,
    fallSpeed: 120,
  },

  // Waves: each wave asks for a quota of shards; clearing the quota
  // (caught or missed) pays the wave bonus and opens the next wave.
  wave: {
    baseQuota: 12,
    quotaPerWave: 4,
    bonusPerWave: 250,
    spawnBase: 0.85,     // seconds between spawns at wave 1
    spawnPerWave: 0.05,  // spawn interval shrinks per wave
    spawnMin: 0.30,
    stormEvery: 5,       // every 5th wave is a METEOR STORM
    stormMeteorChance: 0.55,
    meteorChance: 0.22,  // share of spawns that are meteors
  },

  combo: {
    perLevel: 5,         // catches in a row per multiplier step
    max: 5,              // x5 is the ceiling
  },

  lives: 3,
  graceAfterHit: 1.4,    // seconds of invulnerability after a hit
  starCount: 130,        // background stars
};
