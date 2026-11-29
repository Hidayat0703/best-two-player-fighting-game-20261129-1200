import { HEIGHT, STEP, WIDTH } from './config.js';
import { KeyboardInput } from './input.js';
import { render } from './render.js';
import { stageShot, autopilotFrame, autopilotLength, finishFightShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('arena');
const ctx = canvas?.getContext('2d', { alpha: false });
if (!canvas || !ctx) throw new Error('Rooftop Rivals needs a 2D canvas.');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const input = new KeyboardInput(canvas);
const query = new URLSearchParams(location.search);
const shot = query.get('shot');
const shotSeed = query.get('seed') ?? 'ember-tide';
let world = shot ? stageShot(shot, shotSeed) : createWorld(34384816);
let previous = performance.now();
let accumulator = 0;
let demoTick = 0;
let lastDrawDuration = 0;
window.__rooftopState = () => ({
  phase: world.phase,
  frame: world.frame,
  drawMs: lastDrawDuration,
  round: world.round,
  winner: world.winner,
  fighters: world.fighters.map(({ id, x, health, wins }) => ({ id, x, health, wins })),
});

if (shot) {
  if (shot !== 'title' && shot !== 'fight' && shot !== 'ko') throw new Error(`Unknown shot scene: ${shot}`);
  const endAt = shot === 'fight' ? autopilotLength(world) : 0;
  if (endAt) {
    for (; demoTick < endAt; demoTick++) autopilotFrame(world, demoTick, stepWorld);
    finishFightShot(world);
  }
  render(ctx, world);
  window.__shotReady = true;
} else {
  function frame(now) {
    const elapsed = Math.min(.1, Math.max(0, (now - previous) / 1000));
    previous = now;
    accumulator = Math.min(accumulator + elapsed, STEP * 8);
    while (accumulator >= STEP) {
      stepWorld(world, input);
      accumulator -= STEP;
      input.finishFrame();
    }
    const drawStart = performance.now();
    render(ctx, world);
    lastDrawDuration = performance.now() - drawStart;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('beforeunload', () => input.destroy(), { once: true });
