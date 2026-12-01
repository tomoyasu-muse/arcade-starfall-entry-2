// Starfall Salvage — the entry point: the loop, the phase machine and the
// wiring between input, world, render and sound.
import { CFG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, startGame, updateWorld, PHASE } from './world.js';
import { render } from './render.js';
import { buildShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.W;
canvas.height = CFG.H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') >>> 0;

const input = createInput(canvas);
const audio = createAudio();
const statusEl = document.getElementById('status');

let world;
if (shotName) {
  // Screenshot mode: a frozen deterministic scene, drawn once and held.
  world = buildShotScene(shotName, seed || 1);
} else {
  world = createWorld((Math.random() * 0xffffffff) >>> 0);
  try {
    world.best = Number(localStorage.getItem('starfall-salvage-best') || '0') || 0;
  } catch { /* private mode */ }
}

// A test hook for the maker's own headless playtests: the autopilot steers
// toward the nearest shard and dashes out of a meteor's path.
const hooks = {
  autopilot: false,
  state() {
    return {
      phase: world.phase,
      score: world.score,
      lives: world.lives,
      wave: world.wave,
      catches: world.catches,
      nearMisses: world.nearMisses,
      smashes: world.smashes,
      combo: world.combo,
      entities: world.entities.length,
      skiff: { x: Math.round(world.skiff.x), y: Math.round(world.skiff.y) },
    };
  },
};
window.__starfall = hooks;

function runAutopilot(dt) {
  const s = world.skiff;
  // Chase the lowest shard or comet; flee a meteor that is close above.
  let target = null;
  let danger = null;
  for (const e of world.entities) {
    if ((e.kind === 'shard' || e.kind === 'comet') && (!target || e.y > target.y)) target = e;
    if (e.kind === 'meteor') {
      const d = Math.hypot(e.x - s.x, e.y - s.y);
      if (d < 190 && (!danger || d < Math.hypot(danger.x - s.x, danger.y - s.y))) danger = e;
    }
  }
  if (danger && danger.y < s.y + 40) {
    // Sidestep away from the meteor, dashing if it is nearly on top of us.
    const away = s.x < danger.x ? -1 : 1;
    s.x += away * CFG.skiff.speed * dt;
    if (Math.abs(danger.x - s.x) < 90 && Math.abs(danger.y - s.y) < 120 && s.dashCooldown <= 0) {
      input.dashQueued = true;
    }
  } else if (target) {
    const dx = target.x - s.x;
    const dy = target.y - s.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      const step = Math.min(dist, CFG.skiff.speed * dt);
      s.x += (dx / dist) * step;
      s.y += (dy / dist) * step * 0.6;
    }
  }
  s.x = Math.max(30, Math.min(CFG.W - 30, s.x));
  s.y = Math.max(CFG.skiff.minY, Math.min(CFG.skiff.maxY, s.y));
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

let last = performance.now();
let titleAnnounced = false;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;

  // Single-press actions, read before the frame consumes them.
  const code = input.lastCode;
  if (code === 'KeyM') {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound muted' : 'Sound on');
  }
  if (code === 'Enter' && world.phase === PHASE.TITLE) {
    audio.unlock();
    startGame(world, audio);
    announce('Game started');
  }
  if (code === 'KeyP' && (world.phase === PHASE.PLAYING || world.phase === PHASE.PAUSED)) {
    world.phase = world.phase === PHASE.PLAYING ? PHASE.PAUSED : PHASE.PLAYING;
    announce(world.phase === PHASE.PAUSED ? 'Paused' : 'Resumed');
  }
  if (code === 'KeyR' && world.phase === PHASE.OVER) {
    audio.unlock();
    startGame(world, audio);
    announce('Game started');
  }
  if (input.clicked) {
    audio.unlock();
    if (world.phase === PHASE.TITLE || world.phase === PHASE.OVER) {
      startGame(world, audio);
      announce('Game started');
    }
  }

  if (world.phase === PHASE.PLAYING) {
    // Screenshot scenes are frozen: they render one fixed moment, so the
    // world never advances under them.
    if (!shotName) {
      if (hooks.autopilot) runAutopilot(dt);
      updateWorld(world, input, audio, dt);
    } else {
      world.time += dt;
    }
  } else if (world.phase === PHASE.TITLE) {
    world.time += dt;
    for (const st of world.stars) st.tw += dt * st.speed;
    if (!titleAnnounced) {
      titleAnnounced = true;
      announce('Starfall Salvage. Press Enter or click to start.');
    }
  } else {
    // Paused and game-over scenes keep their background alive.
    world.time += dt;
  }

  render(ctx, world);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
