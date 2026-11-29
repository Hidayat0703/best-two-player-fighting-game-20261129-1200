import { FLOOR, PLAYERS, RULES } from './config.js';
import { createHitEffect } from './combat.js';
import { createWorld } from './world.js';
import { hashSeed } from './random.js';

function scriptedKeys(world, tick) {
  const [a, b] = world.fighters;
  const gap = Math.abs(b.x - a.x);
  const direction = a.x < b.x ? 1 : -1;
  const keys = new Set();
  const pressed = new Set();
  if (gap > 175) {
    keys.add(direction > 0 ? 'KeyD' : 'KeyA');
    keys.add(direction > 0 ? 'ArrowLeft' : 'ArrowRight');
  } else {
    if (tick % 37 === 4) pressed.add('KeyF');
    if (tick % 67 === 12) pressed.add('KeyG');
    if (tick % 43 === 17) pressed.add('KeyK');
    if (tick % 71 === 25) pressed.add('KeyL');
    if (tick % 53 < 15) keys.add('KeyS');
    if (tick % 59 < 13) keys.add('ArrowDown');
  }
  return {
    isDown: (code) => keys.has(code),
    wasPressed: (code) => pressed.has(code),
    clicked: false,
  };
}

function poseForImpact(world, seed) {
  const [ember, tide] = world.fighters;
  const reachGap = 102 + (seed % 24);
  const center = 450 + (seed % 5) * 95;
  ember.x = center - reachGap / 2;
  tide.x = center + reachGap / 2;
  ember.y = tide.y = FLOOR;
  ember.facing = 1; tide.facing = -1;
  const hook = { ...PLAYERS[0].heavy };
  const counter = { ...PLAYERS[1].light };
  ember.move = hook; ember.moveFrame = hook.startup + 1; ember.attackSpent = false;
  tide.move = counter; tide.moveFrame = counter.startup + 1; tide.attackSpent = false;
  ember.vx = tide.vx = ember.vy = tide.vy = 0;
  ember.onGround = tide.onGround = true;
  createHitEffect(world, center, 400 + (seed % 3) * 20, '#fff0bd', 'CLASH');
  world.lastImpact.age = seed % 5;
}

export function stageShot(mode, seedText = 'ember-tide') {
  const seed = hashSeed(seedText);
  const world = createWorld(seed);
  world.phase = mode === 'title' ? 'title' : mode === 'ko' ? 'matchOver' : 'fight';
  world.frame = seed % 600;
  world.timerFrames = 37 * 60 + seed % 90;
  world.introFrames = 0;
  if (mode === 'title') {
    world.fighters[0].x = 449;
    world.fighters[1].x = 831;
    world.fighters[0].facing = 1;
    world.fighters[1].facing = -1;
    return world;
  }
  poseForImpact(world, seed);
  if (mode === 'ko') {
    world.phase = 'matchOver';
    world.winner = 'TIDE';
    world.roundWinner = 'TIDE';
    world.fighters[0].health = 0;
    world.fighters[1].health = 18;
    world.fighters[0].wins = 1;
    world.fighters[1].wins = 2;
    world.lastImpact.kind = 'K.O.';
    world.lastImpact.x = 608;
    world.lastImpact.y = 394;
  } else {
    world.fighters[0].health = 61 + seed % 13;
    world.fighters[1].health = 72 + seed % 17;
    world.fighters[0].wins = 1;
    world.fighters[1].wins = seed % 2;
  }
  return world;
}

export function autopilotFrame(world, tick, stepWorld) {
  stepWorld(world, scriptedKeys(world, tick));
}

export function autopilotLength(world) {
  return RULES.introFrames + 205 + (world.seed % 43);
}

export function finishFightShot(world) {
  const [ember, tide] = world.fighters;
  world.phase = 'fight';
  world.timerFrames = 37 * 60 + world.seed % 90;
  world.round = 2;
  world.sparks = [];
  ember.health = 58 + world.seed % 16;
  tide.health = 68 + world.seed % 19;
  ember.wins = 1;
  tide.wins = world.seed % 2;
  poseForImpact(world, world.seed);
  world.lastImpact.kind = 'IMPACT!';
  world.shake = 0;
}
