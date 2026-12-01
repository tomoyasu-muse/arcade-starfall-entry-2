// Starfall Salvage — deterministic screenshot scenes. `?shot=<name>&seed=N`
// freezes one moment of the game with a fixed seed, so the screenshots are
// reproducible renders of the game's own code, never staged by hand.
import { CFG } from './config.js';
import { createWorld, PHASE } from './world.js';

function place(world, kind, x, y, extra = {}) {
  const base = {
    shard: { vx: 0, vy: 170, r: CFG.shard.radius, rot: 0.6, spin: 0.8, seed: 1 },
    comet: { vx: -30, vy: 300, r: CFG.comet.radius, rot: 0, seed: 2 },
    meteor: { vx: 20, vy: 200, r: CFG.meteor.radius, spin: 1, rot: 0.4, nearMissed: false, seed: 3 },
    shield: { vx: 0, vy: 120, r: CFG.shield.radius, rot: 0, seed: 4 },
  }[kind];
  world.entities.push({ kind, x, y, ...base, ...extra });
}

export function buildShotScene(name, seed) {
  const world = createWorld(seed);
  world.best = 8420;
  if (name === 'start') {
    world.phase = PHASE.TITLE;
    world.skiff.x = CFG.W / 2;
    world.skiff.y = 600;
    return world;
  }
  if (name === 'play') {
    world.phase = PHASE.PLAYING;
    world.score = 2450;
    world.wave = 3;
    world.streak = 7;
    world.combo = 2;
    world.catches = 21;
    world.nearMisses = 4;
    world.skiff.x = 640;
    world.skiff.y = 560;
    world.skiff.dashCooldown = 0;
    place(world, 'shard', 520, 210);
    place(world, 'shard', 700, 140);
    place(world, 'shard', 830, 320);
    place(world, 'shard', 420, 380);
    place(world, 'comet', 940, 180);
    place(world, 'meteor', 300, 240);
    place(world, 'meteor', 1060, 300);
    place(world, 'meteor', 760, 90);
    world.floaters.push({ x: 880, y: 430, text: '+200', color: '#fef08a', timer: 0.9 });
    return world;
  }
  if (name === 'wave') {
    world.phase = PHASE.PLAYING;
    world.score = 12850;
    world.wave = 5;
    world.streak = 12;
    world.combo = 3;
    world.catches = 64;
    world.nearMisses = 11;
    world.lives = 1;
    world.skiff.x = 600;
    world.skiff.y = 580;
    world.skiff.dashCooldown = 0.4;
    world.banner = { text: 'WAVE 5 — METEOR STORM', sub: 'faster · denser · more meteors', timer: 2.6 };
    place(world, 'meteor', 280, 180);
    place(world, 'meteor', 520, 120);
    place(world, 'meteor', 780, 200);
    place(world, 'meteor', 1020, 140);
    place(world, 'meteor', 900, 330);
    place(world, 'meteor', 420, 300);
    place(world, 'shard', 640, 240);
    place(world, 'shard', 880, 90);
    place(world, 'comet', 180, 260);
    world.floaters.push({ x: 520, y: 90, text: '+50 NEAR MISS', color: '#fbbf24', timer: 0.9 });
    return world;
  }
  if (name === 'over') {
    world.phase = PHASE.OVER;
    world.score = 18400;
    world.best = 18400;
    world.wave = 7;
    world.catches = 96;
    world.nearMisses = 18;
    world.smashes = 5;
    world.lives = 0;
    world.skiff.x = 640;
    world.skiff.y = 580;
    return world;
  }
  // Unknown scene name: fall back to the title.
  world.phase = PHASE.TITLE;
  return world;
}
