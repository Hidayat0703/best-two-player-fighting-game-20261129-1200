import { FLOOR, PLAYERS, RULES } from './config.js';

export function createFighter(index, x) {
  const profile = PLAYERS[index];
  return {
    id: profile.id, name: profile.name, epithet: profile.epithet, index,
    x, y: FLOOR, vx: 0, vy: 0, health: 100, maxHealth: 100,
    facing: index === 0 ? 1 : -1, onGround: true, blocking: false,
    move: null, moveFrame: 0, attackSpent: false,
    flash: 0, hitFlash: 0, impactPause: 0, recoveryGuard: 0,
    bufferedMove: null, bufferAge: 0, wins: 0, crouch: 0,
  };
}

export function resetFighter(fighter, x) {
  fighter.x = x;
  fighter.y = FLOOR;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.health = fighter.maxHealth;
  fighter.onGround = true;
  fighter.blocking = false;
  fighter.move = null;
  fighter.moveFrame = 0;
  fighter.attackSpent = false;
  fighter.flash = 0;
  fighter.hitFlash = 0;
  fighter.impactPause = 0;
  fighter.recoveryGuard = 0;
  fighter.bufferedMove = null;
  fighter.bufferAge = 0;
  fighter.crouch = 0;
}

export function moveProfile(fighter, type) {
  const profile = PLAYERS[fighter.index];
  return type === 'light' ? profile.light : profile.heavy;
}

export function beginAttack(fighter, type) {
  if (fighter.move || fighter.recoveryGuard > 0 || !fighter.onGround) return false;
  fighter.move = moveProfile(fighter, type);
  fighter.moveFrame = 0;
  fighter.attackSpent = false;
  fighter.blocking = false;
  fighter.bufferedMove = null;
  return true;
}

export function advanceFighter(fighter, intent, opponent) {
  fighter.facing = fighter.x < opponent.x ? 1 : -1;
  if (fighter.flash > 0) fighter.flash--;
  if (fighter.hitFlash > 0) fighter.hitFlash--;
  if (fighter.impactPause > 0) fighter.impactPause--;
  if (fighter.recoveryGuard > 0) fighter.recoveryGuard--;

  if (intent.light) fighter.bufferedMove = 'light';
  if (intent.heavy) fighter.bufferedMove = 'heavy';
  if (fighter.bufferedMove) fighter.bufferAge++;
  if (fighter.bufferAge > RULES.inputBufferFrames) {
    fighter.bufferedMove = null;
    fighter.bufferAge = 0;
  }

  fighter.blocking = intent.block && fighter.onGround && !fighter.move;
  fighter.crouch = fighter.blocking ? 1 : 0;

  if (fighter.onGround && intent.jump && !fighter.move && !fighter.blocking) {
    fighter.vy = -RULES.jumpPower;
    fighter.onGround = false;
    fighter.vx = fighter.facing * 1.4;
  }

  const direction = Number(intent.right) - Number(intent.left);
  if (!fighter.move && !fighter.blocking) {
    fighter.vx = fighter.onGround ? direction * RULES.walkSpeed : fighter.vx + direction * 0.18;
    if (fighter.bufferedMove && fighter.onGround && beginAttack(fighter, fighter.bufferedMove)) {
      fighter.bufferAge = 0;
    }
  } else if (fighter.move) {
    fighter.vx = fighter.move.lunge && fighter.moveFrame < fighter.move.startup
      ? fighter.facing * fighter.move.lunge / Math.max(1, fighter.move.startup) : 0;
    fighter.moveFrame++;
    const total = fighter.move.startup + fighter.move.active + fighter.move.recovery;
    if (fighter.moveFrame >= total) {
      fighter.recoveryGuard = 2;
      fighter.move = null;
      fighter.moveFrame = 0;
      fighter.attackSpent = false;
    }
  } else if (fighter.blocking) {
    fighter.vx = 0;
  }

  if (!fighter.onGround) {
    fighter.vy += RULES.gravity;
    fighter.x += fighter.vx;
    fighter.y += fighter.vy;
    if (fighter.y >= FLOOR) {
      fighter.y = FLOOR;
      fighter.vy = 0;
      fighter.onGround = true;
    }
  } else {
    fighter.x += fighter.vx;
  }

  fighter.x = Math.max(74, Math.min(1206, fighter.x));
  if (!fighter.move && fighter.onGround && !direction) fighter.vx = 0;
}

export function attackIsActive(fighter) {
  return fighter.move && fighter.moveFrame >= fighter.move.startup &&
    fighter.moveFrame < fighter.move.startup + fighter.move.active;
}
