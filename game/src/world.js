// Starfall Salvage — the world: everything that moves, scores and dies.
// Pure state plus one update step; drawing lives in render.js.
import { CFG } from './config.js';
import { makeRng } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  OVER: 'over',
};

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    phase: PHASE.TITLE,
    time: 0,
    rng,
    // The skiff.
    skiff: { x: CFG.W / 2, y: 600, vx: 0, vy: 0, dashTimer: 0, dashCooldown: 0, facing: 1 },
    // Run totals.
    score: 0,
    lives: CFG.lives,
    wave: 1,
    streak: 0,            // catches in a row without a miss
    combo: 1,            // multiplier, x1..x5
    catches: 0,
    nearMisses: 0,
    smashes: 0,
    shielded: false,
    best: 0,
    // Wave bookkeeping.
    quota: waveQuota(1),
    spawned: 0,
    resolved: 0,
    spawnTimer: 0.6,
    banner: null,         // { text, sub, timer } shown centre-screen
    grace: 0,            // invulnerability timer after a hit
    floaters: [],         // score popups: { x, y, text, color, timer }
    entities: [],        // shards, comets, meteors, shields
    stars: [],           // background stars
    waves: [],           // sea swell lines
    shake: 0,            // screen shake on hits
    stats: { playSeconds: 0 },
  };
  for (let i = 0; i < CFG.starCount; i++) {
    world.stars.push({
      x: rng.range(0, CFG.W), y: rng.range(0, CFG.H * 0.75),
      r: rng.range(0.6, 2.2), tw: rng.range(0, Math.PI * 2), speed: rng.range(0.4, 1.6),
    });
  }
  for (let i = 0; i < 5; i++) {
    world.waves.push({ y: 560 + i * 30, phase: rng.range(0, Math.PI * 2), speed: rng.range(0.3, 0.8) });
  }
  return world;
}

export function waveQuota(wave) {
  return CFG.wave.baseQuota + (wave - 1) * CFG.wave.quotaPerWave;
}

export function isStormWave(wave) {
  return wave % CFG.wave.stormEvery === 0;
}

export function comboFor(streak) {
  return Math.min(CFG.combo.max, 1 + Math.floor(streak / CFG.combo.perLevel));
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, timer: 1.0 });
  if (world.floaters.length > 24) world.floaters.shift();
}

function spawnEntity(world) {
  const rng = world.rng;
  const storm = isStormWave(world.wave);
  const x = rng.range(40, CFG.W - 40);
  const roll = rng.next();
  const meteorChance = storm ? CFG.wave.stormMeteorChance : CFG.wave.meteorChance;
  if (roll < meteorChance) {
    const speed = (CFG.meteor.baseSpeed + world.wave * CFG.meteor.speedPerWave) * rng.range(0.9, 1.25);
    world.entities.push({
      kind: 'meteor', x, y: -30, vx: rng.range(-40, 40), vy: speed,
      r: CFG.meteor.radius * rng.range(0.85, 1.2), spin: rng.range(-2, 2), rot: 0,
      nearMissed: false, seed: rng.range(0, 6.28),
    });
  } else if (roll < meteorChance + CFG.comet.chance) {
    world.entities.push({
      kind: 'comet', x, y: -30, vx: rng.range(-70, 70), vy: CFG.comet.speed * rng.range(0.9, 1.15),
      r: CFG.comet.radius, rot: 0, seed: rng.range(0, 6.28),
    });
  } else if (roll < meteorChance + CFG.comet.chance + CFG.shield.chance) {
    world.entities.push({
      kind: 'shield', x, y: -30, vx: 0, vy: CFG.shield.fallSpeed,
      r: CFG.shield.radius, rot: 0, seed: rng.range(0, 6.28),
    });
  } else {
    const speed = (CFG.shard.baseSpeed + world.wave * CFG.shard.speedPerWave) * rng.range(0.85, 1.2);
    world.entities.push({
      kind: 'shard', x, y: -30, vx: rng.range(-25, 25), vy: speed,
      r: CFG.shard.radius, rot: rng.range(0, 6.28), spin: rng.range(-1.5, 1.5),
      seed: rng.range(0, 6.28),
    });
  }
  world.spawned++;
}

function startWave(world, audio) {
  const storm = isStormWave(world.wave);
  world.quota = waveQuota(world.wave);
  world.spawned = 0;
  world.resolved = 0;
  world.spawnTimer = 0.5;
  if (storm) {
    world.banner = { text: `WAVE ${world.wave} — METEOR STORM`, sub: 'faster · denser · more meteors', timer: 2.6 };
    audio.storm();
  } else {
    world.banner = { text: `WAVE ${world.wave}`, sub: 'catch the falling star shards', timer: 1.8 };
    audio.wave();
  }
}

export function startGame(world, audio) {
  const keepBest = world.best;
  const fresh = createWorld((Math.random() * 0xffffffff) >>> 0);
  Object.assign(world, fresh, { best: keepBest });
  world.phase = PHASE.PLAYING;
  world.banner = { text: 'WAVE 1', sub: 'catch the falling star shards', timer: 1.8 };
  audio.wave();
}

function endGame(world, audio) {
  world.phase = PHASE.OVER;
  if (world.score > world.best) {
    world.best = world.score;
    try { localStorage.setItem('starfall-salvage-best', String(world.best)); } catch { /* private mode */ }
  }
  audio.gameOver();
}

function loseLife(world, audio, reason) {
  if (world.grace > 0) return;
  if (world.shielded) {
    world.shielded = false;
    world.grace = CFG.graceAfterHit;
    world.shake = 10;
    addFloater(world, world.skiff.x, world.skiff.y - 50, 'SHIELD!', '#7dd3fc');
    audio.shield();
    return;
  }
  world.lives--;
  world.streak = 0;
  world.combo = 1;
  world.grace = CFG.graceAfterHit;
  world.shake = 16;
  addFloater(world, world.skiff.x, world.skiff.y - 50, reason, '#f87171');
  audio.hit();
  if (world.lives <= 0) endGame(world, audio);
}

// Move the skiff from keyboard and mouse. Mouse steering eases toward the
// pointer; keyboard steering is instant and overrides the mouse that frame.
export function steerSkiff(world, input, dt) {
  const s = world.skiff;
  const k = CFG.skiff;
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;

  // Dash: a short burst in the current steering direction (or forward).
  if (input.dashQueued && s.dashCooldown <= 0) {
    s.dashTimer = k.dashTime;
    s.dashCooldown = k.dashCooldown;
    if (dx === 0 && dy === 0) dy = -1;
    world.dashDx = dx;
    world.dashDy = dy;
  }
  const dashing = s.dashTimer > 0;
  const speed = dashing ? k.dashSpeed : k.speed;
  if (dashing) {
    dx = world.dashDx || 0;
    dy = world.dashDy || 0;
  }

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    s.x += (dx / len) * speed * dt;
    s.y += (dy / len) * speed * dt;
    s.facing = dx !== 0 ? Math.sign(dx) : s.facing;
    // Keyboard input wins over the mouse until the pointer moves again.
    input.mouseActive = false;
  } else if (input.mouseActive && input.mouseX !== null) {
    const tx = input.mouseX;
    const ty = Math.max(k.minY, Math.min(k.maxY, input.mouseY));
    const ddx = tx - s.x;
    const ddy = ty - s.y;
    const dist = Math.hypot(ddx, ddy);
    if (dist > 4) {
      const step = Math.min(dist, speed * dt * 1.15);
      s.x += (ddx / dist) * step;
      s.y += (ddy / dist) * step;
      if (Math.abs(ddx) > 6) s.facing = Math.sign(ddx);
    }
  }
  s.x = Math.max(30, Math.min(CFG.W - 30, s.x));
  s.y = Math.max(k.minY, Math.min(k.maxY, s.y));
  if (s.dashTimer > 0) s.dashTimer -= dt;
  if (s.dashCooldown > 0) s.dashCooldown -= dt;
}

export function updateWorld(world, input, audio, dt) {
  world.time += dt;
  world.stats.playSeconds += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
  if (world.grace > 0) world.grace -= dt;
  if (world.banner) {
    world.banner.timer -= dt;
    if (world.banner.timer <= 0) world.banner = null;
  }
  for (const f of world.floaters) f.timer -= dt;
  world.floaters = world.floaters.filter((f) => f.timer > 0);
  for (const st of world.stars) st.tw += dt * st.speed;
  for (const w of world.waves) w.phase += dt * w.speed;

  steerSkiff(world, input, dt);
  const s = world.skiff;
  const dashing = s.dashTimer > 0;
  const catchR = dashing ? CFG.skiff.dashCatchRadius : CFG.skiff.catchRadius;

  // Spawning: keep the pressure rising with the wave until the quota is out.
  if (world.spawned < world.quota) {
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnEntity(world);
      const interval = Math.max(
        CFG.wave.spawnMin,
        CFG.wave.spawnBase - world.wave * CFG.wave.spawnPerWave,
      ) * (isStormWave(world.wave) ? 0.7 : 1);
      world.spawnTimer = interval * world.rng.range(0.7, 1.3);
    }
  }

  // Move everything, resolve catches, hits and misses.
  const kept = [];
  for (const e of world.entities) {
    e.rot += (e.spin || 0) * dt;
    if (e.kind === 'meteor') {
      // Meteors drift toward the skiff: standing still gets punished.
      const dx = s.x - e.x;
      const dy = s.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.vx += (dx / dist) * CFG.meteor.homing * dt;
      e.vy += (dy / dist) * CFG.meteor.homing * 0.35 * dt;
      e.vx = Math.max(-260, Math.min(260, e.vx));
    }
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.x < 16) { e.x = 16; e.vx = Math.abs(e.vx); }
    if (e.x > CFG.W - 16) { e.x = CFG.W - 16; e.vx = -Math.abs(e.vx); }

    const dx = e.x - s.x;
    const dy = e.y - s.y;
    const dist = Math.hypot(dx, dy);
    const touch = e.r + CFG.skiff.radius;

    if (e.kind === 'meteor') {
      if (dist < touch) {
        if (dashing) {
          // Dash smash: shatter the meteor instead of taking the hit.
          world.smashes++;
          world.score += CFG.meteor.value * world.combo;
          addFloater(world, e.x, e.y, `SMASH +${CFG.meteor.value * world.combo}`, '#fb923c');
          audio.smash();
          world.resolved++;
          continue;
        }
        loseLife(world, audio, 'METEOR HIT!');
        world.resolved++;
        continue;
      }
      // A meteor that sweeps past close by without touching pays for nerve.
      if (!e.nearMissed && dist < CFG.meteor.nearMissRadius + CFG.skiff.radius && e.y > s.y - 10) {
        e.nearMissed = true;
        world.nearMisses++;
        world.score += 50;
        addFloater(world, e.x, e.y - 20, '+50 NEAR MISS', '#fbbf24');
        audio.nearMiss();
      }
    } else if (e.kind === 'shard' || e.kind === 'comet' || e.kind === 'shield') {
      if (dist < catchR + e.r * 0.4) {
        if (e.kind === 'shield') {
          world.shielded = true;
          addFloater(world, e.x, e.y, 'SHIELD UP', '#7dd3fc');
          audio.shield();
        } else {
          const base = e.kind === 'comet' ? CFG.comet.value : CFG.shard.value;
          world.streak++;
          world.combo = comboFor(world.streak);
          world.catches++;
          const gained = base * world.combo;
          world.score += gained;
          addFloater(world, e.x, e.y, `+${gained}`, e.kind === 'comet' ? '#fbbf24' : '#fef08a');
          if (e.kind === 'comet') audio.comet(); else audio.catch();
        }
        world.resolved++;
        continue;
      }
    }

    if (e.y > CFG.H + 40) {
      // It fell past the skiff: a shard lost breaks the combo.
      if (e.kind === 'shard') {
        if (world.streak >= 5) addFloater(world, s.x, s.y - 60, 'COMBO LOST', '#94a3b8');
        world.streak = 0;
        world.combo = 1;
      }
      world.resolved++;
      continue;
    }
    kept.push(e);
  }
  world.entities = kept;

  // Wave cleared: every spawned thing caught, smashed, hit or fallen.
  if (world.spawned >= world.quota && world.resolved >= world.quota && world.phase === PHASE.PLAYING) {
    const bonus = CFG.wave.bonusPerWave * world.wave;
    world.score += bonus;
    addFloater(world, CFG.W / 2, 300, `WAVE BONUS +${bonus}`, '#a5b4fc');
    world.wave++;
    startWave(world, audio);
  }
}
