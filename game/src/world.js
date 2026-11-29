import { HEIGHT, RULES, WIDTH } from './config.js';
import { createFighter, resetFighter, advanceFighter } from './fighters.js';
import { readPlayerInput } from './input.js';
import { createRandom } from './random.js';
import { createHitEffect, updateCombat } from './combat.js';
import { playCue } from './audio.js';

export function createWorld(seed = 1) {
  return {
    seed: seed >>> 0,
    random: createRandom(seed),
    fighters: [createFighter(0, 398), createFighter(1, 882)],
    phase: 'title', round: 1, timerFrames: RULES.roundSeconds * 60,
    introFrames: 0, hitStop: 0, shake: 0, koFlash: 0,
    sparks: [], lastImpact: null, winner: null, roundWinner: null,
    frame: 0, flash: 0,
  };
}

export function startMatch(world) {
  world.phase = 'intro';
  world.round = 1;
  world.timerFrames = RULES.roundSeconds * 60;
  world.introFrames = RULES.introFrames;
  world.winner = null;
  world.roundWinner = null;
  world.hitStop = 0;
  world.sparks = [];
  world.lastImpact = null;
  for (const fighter of world.fighters) fighter.wins = 0;
  resetFighter(world.fighters[0], 398);
  resetFighter(world.fighters[1], 882);
}

function resetRound(world) {
  world.round++;
  world.phase = 'intro';
  world.timerFrames = RULES.roundSeconds * 60;
  world.introFrames = RULES.introFrames;
  world.hitStop = 0;
  world.koFlash = 0;
  world.sparks = [];
  world.lastImpact = null;
  world.shake = 0;
  resetFighter(world.fighters[0], 398);
  resetFighter(world.fighters[1], 882);
}

function finishRound(world, winnerIndex) {
  if (world.phase !== 'fight') return;
  const winner = winnerIndex < 0 ? null : world.fighters[winnerIndex];
  world.roundWinner = winner ? winner.name : 'DRAW';
  if (winner) winner.wins++;
  if (winner && winner.wins >= RULES.roundsToWin) {
    world.winner = winner.name;
    world.phase = 'matchOver';
    world.koFlash = Math.max(world.koFlash, 38);
    playCue('ko');
  } else {
    world.phase = 'ko';
    world.koFlash = Math.max(world.koFlash, 44);
    playCue('ko');
  }
}

function compareHealth(world) {
  const difference = world.fighters[0].health - world.fighters[1].health;
  return Math.abs(difference) < 0.01 ? -1 : difference > 0 ? 0 : 1;
}

export function stepWorld(world, keys) {
  world.frame++;
  if (world.phase === 'title') {
    if (keys.wasPressed('Enter') || keys.wasPressed('Space') || keys.clicked) startMatch(world);
    return;
  }
  if (world.phase === 'matchOver') {
    if (keys.wasPressed('KeyR') || keys.wasPressed('Enter') || keys.clicked) startMatch(world);
    return;
  }
  if (world.phase === 'ko') {
    if (world.koFlash > 0) world.koFlash--;
    if (world.koFlash === 0) resetRound(world);
    return;
  }
  if (world.phase === 'intro') {
    world.introFrames--;
    if (world.introFrames <= 0) world.phase = 'fight';
    return;
  }

  const intents = [readPlayerInput(keys, 0), readPlayerInput(keys, 1)];
  if (world.hitStop > 0) {
    world.hitStop--;
    for (const fighter of world.fighters) {
      if (fighter.impactPause > 0) fighter.impactPause--;
      if (fighter.hitFlash > 0) fighter.hitFlash--;
    }
    return;
  }

  advanceFighter(world.fighters[0], intents[0], world.fighters[1]);
  advanceFighter(world.fighters[1], intents[1], world.fighters[0]);
  updateCombat(world);
  world.timerFrames--;

  if (world.fighters.some((fighter) => fighter.health <= 0)) {
    const firstDown = world.fighters[0].health <= 0 ? 0 : 1;
    finishRound(world, 1 - firstDown);
  } else if (world.timerFrames <= 0) {
    finishRound(world, compareHealth(world));
  }
}

export function stageShot(world, mode) {
  const [ember, tide] = world.fighters;
  world.phase = mode === 'title' ? 'title' : mode === 'ko' ? 'matchOver' : 'fight';
  world.round = mode === 'clash' ? 2 : 1;
  world.timerFrames = (mode === 'clash' ? 32 : 41) * 60 + (world.seed % 37);
  world.introFrames = 0;
  world.winner = mode === 'ko' ? 'TIDE' : null;
  world.roundWinner = mode === 'ko' ? 'TIDE' : null;
  ember.x = mode === 'title' ? 478 : 514;
  tide.x = mode === 'title' ? 822 : 764;
  ember.y = tide.y = 556;
  ember.health = mode === 'title' ? 100 : mode === 'clash' ? 64 : 72;
  tide.health = mode === 'title' ? 100 : mode === 'clash' ? 78 : 54;
  ember.wins = 1;
  tide.wins = mode === 'ko' ? 2 : 0;
  ember.move = null;
  tide.move = null;
  ember.moveFrame = tide.moveFrame = 0;
  ember.blocking = false;
  tide.blocking = false;
  ember.facing = 1;
  tide.facing = -1;
  ember.onGround = tide.onGround = true;
  ember.vx = tide.vx = ember.vy = tide.vy = 0;
  world.sparks = [];
  world.lastImpact = null;
  world.shake = 0;
  world.koFlash = mode === 'ko' ? 0 : 0;
  if (mode === 'fight' || mode === 'clash') {
    createHitEffect(world, mode === 'clash' ? 671 : 657, mode === 'clash' ? 422 : 405, mode === 'clash' ? '#fff0a7' : '#ffbe80');
    world.lastImpact.kind = mode === 'clash' ? 'COUNTER!' : 'HIT';
    world.lastImpact.age = 3 + (world.seed % 6);
    ember.move = { ...({ name: 'FURNACE HOOK', reach: 122, startup: 15, active: 5, recovery: 32, damage: 12, knockback: 7.2, lunge: 9, kind: 'hook' }) };
    ember.moveFrame = 18;
    ember.attackSpent = true;
    tide.move = { ...({ name: 'UNDERTOW', reach: 168, startup: 12, active: 5, recovery: 29, damage: 12, knockback: 6.1, lunge: 6, kind: 'sweep' }) };
    tide.moveFrame = 13;
    tide.attackSpent = true;
  } else {
    ember.wins = 1;
    tide.wins = 0;
  }
  return world;
}

export function remainingSeconds(world) {
  return Math.max(0, Math.ceil(world.timerFrames / 60));
}
