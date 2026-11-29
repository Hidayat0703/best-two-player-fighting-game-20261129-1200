import { FLOOR, RULES } from './config.js';
import { attackIsActive } from './fighters.js';
import { playCue } from './audio.js';

function makeSparks(world, x, y, tint, count = 13) {
  for (let i = 0; i < count; i++) {
    const angle = world.random() * Math.PI * 2;
    const speed = 2 + world.random() * 5.4;
    world.sparks.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 18 + Math.floor(world.random() * 9), age: 0,
      size: 2.4 + world.random() * 4.4, color: i % 4 === 0 ? '#fff3ce' : tint,
    });
  }
}

function attackerCanReach(attacker, target) {
  if (!attackIsActive(attacker) || attacker.attackSpent) return false;
  if (!attacker.onGround && attacker.move.kind !== 'kick') return false;
  const gap = Math.abs(target.x - attacker.x) - RULES.bodyRadius * 2;
  return target.x * attacker.facing > attacker.x * attacker.facing &&
    gap >= -4 && gap <= attacker.move.reach;
}

function defenderFacesHit(defender, attacker) {
  return (attacker.x - defender.x) * defender.facing > 0;
}

function resolveStrike(world, attacker, defender) {
  if (!attackerCanReach(attacker, defender)) return false;
  attacker.attackSpent = true;
  const blocked = defender.blocking && defender.onGround && defenderFacesHit(defender, attacker);
  const damage = blocked ? 1 : attacker.move.damage;
  const impactX = attacker.x + attacker.facing * (RULES.bodyRadius + Math.min(attacker.move.reach * 0.64, Math.abs(defender.x - attacker.x) * 0.47));
  const impactY = defender.y - (attacker.move.kind === 'kick' || attacker.move.kind === 'sweep' ? 83 : 112);
  defender.health = Math.max(0, defender.health - damage);
  defender.hitFlash = blocked ? 0 : 8;
  defender.flash = blocked ? 5 : 9;
  defender.vx = attacker.facing * (blocked ? 1.1 : attacker.move.knockback);
  if (!blocked && defender.onGround && attacker.move.damage >= 12) {
    defender.vy = -2.1;
    defender.onGround = false;
  }
  attacker.impactPause = blocked ? 2 : RULES.hitStopFrames;
  defender.impactPause = blocked ? 2 : RULES.hitStopFrames;
  world.hitStop = blocked ? 2 : RULES.hitStopFrames;
  world.shake = blocked ? 2 : 5;
  makeSparks(world, impactX, impactY, blocked ? '#b8fff2' : attacker.index === 0 ? '#ffbd79' : '#93f4ec', blocked ? 8 : 16);
  world.lastImpact = { x: impactX, y: impactY, kind: blocked ? 'BLOCK' : 'HIT', age: 0, tint: blocked ? '#adfff1' : attacker.index === 0 ? '#ffbd79' : '#8ef2e2' };
  playCue(blocked ? 'block' : 'hit');
  if (defender.health <= 0) world.koFlash = 28;
  return true;
}

export function updateCombat(world) {
  const [left, right] = world.fighters;
  resolveStrike(world, left, right);
  resolveStrike(world, right, left);

  for (const fighter of world.fighters) {
    fighter.x += fighter.vx * (fighter.onGround ? 0.18 : 0.36);
    if (fighter.onGround && !fighter.move && !fighter.blocking) fighter.vx *= 0.55;
    fighter.x = Math.max(74, Math.min(1206, fighter.x));
  }

  const overlap = RULES.bodyRadius * 2 - Math.abs(right.x - left.x);
  if (overlap > 0) {
    const side = left.x <= right.x ? -1 : 1;
    const push = overlap * 0.5 + 0.01;
    left.x += side * push;
    right.x -= side * push;
  }

  if (world.koFlash > 0) world.koFlash--;
  if (world.lastImpact) {
    world.lastImpact.age++;
    if (world.lastImpact.age > 38) world.lastImpact = null;
  }
  for (const particle of world.sparks) {
    particle.age++;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vx *= 0.89;
    particle.vy = particle.vy * 0.89 + 0.1;
  }
  world.sparks = world.sparks.filter((particle) => particle.age < particle.life);
  if (world.shake > 0) world.shake *= 0.68;
  if (world.shake < 0.2) world.shake = 0;
  for (const fighter of world.fighters) {
    fighter.x = Math.max(74, Math.min(1206, fighter.x));
    fighter.y = Math.max(FLOOR - 240, fighter.y);
  }
}

export function createHitEffect(world, x, y, color, kind = 'HIT') {
  makeSparks(world, x, y, color, 18);
  world.lastImpact = { x, y, kind, age: 0, tint: color };
}
