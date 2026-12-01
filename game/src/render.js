// Starfall Salvage — everything the player sees. Canvas 2D, no images:
// the night sea, the lantern skiff, the falling things and every screen
// are drawn from shapes, gradients and glow.
import { CFG } from './config.js';
import { PHASE, isStormWave } from './world.js';

function starPath(ctx, x, y, r, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.38;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  g.addColorStop(0, '#070b1e');
  g.addColorStop(0.55, '#101a3d');
  g.addColorStop(1, '#0a2036');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);

  // A low moon, soft and out of the way.
  const mg = ctx.createRadialGradient(1120, 96, 8, 1120, 96, 90);
  mg.addColorStop(0, 'rgba(254, 240, 200, 0.9)');
  mg.addColorStop(0.35, 'rgba(254, 240, 200, 0.25)');
  mg.addColorStop(1, 'rgba(254, 240, 200, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(1000, 0, 240, 220);
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(1120, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
  ctx.beginPath();
  ctx.arc(1110, 88, 7, 0, Math.PI * 2);
  ctx.arc(1132, 104, 5, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars.
  for (const st of world.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(st.tw));
    ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // The sea: slow swell lines along the bottom third.
  for (const w of world.waves) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= CFG.W; x += 16) {
      const y = w.y + Math.sin(x / 130 + w.phase) * 7;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawShard(ctx, e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.rot);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-34, -34, 68, 68);
  ctx.fillStyle = '#fef9c3';
  starPath(ctx, 0, 0, e.r + 4);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  starPath(ctx, 0, 0, e.r - 3);
  ctx.fill();
  ctx.restore();
}

function drawComet(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);
  // A gold tail streaming upward behind it.
  const tail = ctx.createLinearGradient(0, 0, 0, -90);
  tail.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
  tail.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, -90 - Math.sin(time * 6 + e.seed) * 12);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -44, 88, 88);
  ctx.fillStyle = '#fde68a';
  starPath(ctx, 0, 0, e.r + 6, 5);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  starPath(ctx, 0, 0, e.r - 2, 5);
  ctx.fill();
  ctx.restore();
}

function drawMeteor(ctx, e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  // A hot trail behind the rock.
  const trail = ctx.createLinearGradient(0, 0, 0, -70);
  trail.addColorStop(0, 'rgba(249, 115, 22, 0.55)');
  trail.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(0, -70);
  ctx.closePath();
  ctx.fill();
  ctx.rotate(e.rot);
  const rock = ctx.createRadialGradient(-6, -8, 4, 0, 0, e.r + 6);
  rock.addColorStop(0, '#78716c');
  rock.addColorStop(0.6, '#44403c');
  rock.addColorStop(1, '#1c1917');
  ctx.fillStyle = rock;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = e.r * (0.85 + 0.18 * Math.sin(e.seed + i * 2.4));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  // Glowing cracks: the eye lands on the danger first.
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-e.r * 0.5, -e.r * 0.2);
  ctx.lineTo(0, e.r * 0.1);
  ctx.lineTo(e.r * 0.45, -e.r * 0.35);
  ctx.stroke();
  ctx.fillStyle = 'rgba(253, 186, 116, 0.9)';
  ctx.beginPath();
  ctx.arc(-e.r * 0.3, e.r * 0.35, 3, 0, Math.PI * 2);
  ctx.arc(e.r * 0.35, e.r * 0.3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShieldPickup(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);
  const pulse = 1 + 0.12 * Math.sin(time * 5 + e.seed);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 40 * pulse);
  glow.addColorStop(0, 'rgba(125, 211, 252, 0.8)');
  glow.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -44, 88, 88);
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, e.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S', 0, 1);
  ctx.restore();
}

function drawSkiff(ctx, world) {
  const s = world.skiff;
  const dashing = s.dashTimer > 0;
  ctx.save();
  ctx.translate(s.x, s.y);
  // Invulnerability blink.
  if (world.grace > 0 && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  // Lantern glow under the boat.
  const glow = ctx.createRadialGradient(0, -6, 4, 0, -6, dashing ? 90 : 64);
  glow.addColorStop(0, dashing ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.35)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-90, -96, 180, 180);
  // Hull: a little wooden skiff, nose pointing where it steers.
  ctx.scale(s.facing, 1);
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.quadraticCurveTo(-34, 16, -18, 20);
  ctx.lineTo(18, 20);
  ctx.quadraticCurveTo(34, 16, 30, 2);
  ctx.lineTo(22, -2);
  ctx.lineTo(-22, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-24, -2, 48, 5);
  // Mast and sail.
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, -8);
  ctx.lineTo(20, -8);
  ctx.closePath();
  ctx.fill();
  // The lantern itself, swinging gently.
  const swing = Math.sin(world.time * 3) * 0.12;
  ctx.rotate(swing);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, -40, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, -40, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Shield ring when a pickup is held.
  if (world.shielded) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 44 + Math.sin(world.time * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Dash cooldown arc under the skiff.
  if (s.dashCooldown > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y + 30, 12, -Math.PI / 2, -Math.PI / 2 + (1 - s.dashCooldown / CFG.skiff.dashCooldown) * Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  // Top bar: lives left, score centre, wave right — always on one screen.
  ctx.textBaseline = 'alphabetic';
  // Lives as hearts, top-left.
  for (let i = 0; i < CFG.lives; i++) {
    const x = 40 + i * 40;
    const y = 38;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = i < world.lives ? '#f87171' : 'rgba(100, 116, 139, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-13, -4, -8, -14, 0, -6);
    ctx.bezierCurveTo(8, -14, 13, -4, 0, 8);
    ctx.fill();
    ctx.restore();
  }
  if (world.shielded) {
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SHIELD', 40, 66);
  }
  // Score, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), CFG.W / 2, 46);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SCORE', CFG.W / 2, 20);
  // Combo multiplier under the score.
  if (world.combo > 1) {
    ctx.fillStyle = world.combo >= 4 ? '#fbbf24' : '#fde68a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, CFG.W / 2, 76);
  } else if (world.streak > 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`STREAK ${world.streak}`, CFG.W / 2, 72);
  }
  // Wave, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = isStormWave(world.wave) ? '#fb923c' : '#e2e8f0';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, CFG.W - 36, 44);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(isStormWave(world.wave) ? 'METEOR STORM' : 'STARFALL', CFG.W - 36, 66);
  // Dash cooldown bar, bottom-left.
  const s = world.skiff;
  const ready = s.dashCooldown <= 0;
  const frac = ready ? 1 : 1 - s.dashCooldown / CFG.skiff.dashCooldown;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DASH [SPACE]', 36, CFG.H - 44);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.fillRect(36, CFG.H - 36, 140, 10);
  ctx.fillStyle = ready ? '#34d399' : '#38bdf8';
  ctx.fillRect(36, CFG.H - 36, 140 * frac, 10);
  if (ready) {
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('READY', 184, CFG.H - 27);
  }
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.min(1, f.timer * 2);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(f.text, f.x, f.y - (1 - f.timer) * 40);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, world) {
  if (!world.banner) return;
  const a = Math.min(1, world.banner.timer * 1.5);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 52px sans-serif';
  ctx.shadowColor = 'rgba(251, 191, 36, 0.8)';
  ctx.shadowBlur = 24;
  ctx.fillText(world.banner.text, CFG.W / 2, 330);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  ctx.fillText(world.banner.sub, CFG.W / 2, 366);
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
}

function drawTitle(ctx, world) {
  panel(ctx, 290, 130, 700, 460);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 64px sans-serif';
  ctx.shadowColor = 'rgba(251, 191, 36, 0.7)';
  ctx.shadowBlur = 26;
  ctx.fillText('STARFALL', CFG.W / 2, 220);
  ctx.fillText('SALVAGE', CFG.W / 2, 288);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px sans-serif';
  ctx.fillText('Pilot your lantern skiff across the night sea.', CFG.W / 2, 330);
  ctx.fillText('Catch falling star shards. Dodge the meteors.', CFG.W / 2, 358);
  ctx.fillText('Gold comets pay triple. Dash through danger.', CFG.W / 2, 386);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '17px sans-serif';
  ctx.fillText('ARROWS / A D — steer    SPACE — dash    P — pause    M — mute', CFG.W / 2, 432);
  ctx.fillText('Mouse steers too. Near misses pay +50. Every 5th wave is a storm.', CFG.W / 2, 458);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO START', CFG.W / 2, 516);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`BEST SCORE  ${world.best}`, CFG.W / 2, 556);
  }
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('PAUSED', CFG.W / 2, 340);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P to keep sailing', CFG.W / 2, 384);
}

function drawGameOver(ctx, world) {
  panel(ctx, 330, 120, 620, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('GAME OVER', CFG.W / 2, 206);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FINAL SCORE', CFG.W / 2, 252);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(String(world.score), CFG.W / 2, 322);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Wave reached   ${world.wave}`, CFG.W / 2, 378);
  ctx.fillText(`Star shards caught   ${world.catches}`, CFG.W / 2, 412);
  ctx.fillText(`Near misses   ${world.nearMisses}      Meteor smashes   ${world.smashes}`, CFG.W / 2, 446);
  if (world.score >= world.best && world.score > 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('NEW BEST!', CFG.W / 2, 486);
  }
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R or click to play again', CFG.W / 2, 548);
  ctx.globalAlpha = 1;
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawSky(ctx, world);
  if (world.phase !== PHASE.TITLE) {
    for (const e of world.entities) {
      if (e.kind === 'shard') drawShard(ctx, e);
      else if (e.kind === 'comet') drawComet(ctx, e, world.time);
      else if (e.kind === 'meteor') drawMeteor(ctx, e);
      else if (e.kind === 'shield') drawShieldPickup(ctx, e, world.time);
    }
    // The skiff stays hidden once the run is over: the panel owns the screen.
    if (world.phase !== PHASE.OVER) drawSkiff(ctx, world);
    drawFloaters(ctx, world);
    drawHud(ctx, world);
    drawBanner(ctx, world);
  }
  if (world.phase === PHASE.TITLE) {
    // A quiet sea behind the title: the skiff drifts at anchor below the panel.
    const anchoredY = world.skiff.y;
    world.skiff.y = 655;
    drawSkiff(ctx, world);
    world.skiff.y = anchoredY;
    drawTitle(ctx, world);
  } else if (world.phase === PHASE.PAUSED) {
    drawPaused(ctx);
  } else if (world.phase === PHASE.OVER) {
    drawGameOver(ctx, world);
  }
  ctx.restore();
}
