import { HEIGHT, PALETTE, WIDTH } from './config.js';
import { remainingSeconds } from './world.js';

const TAU = Math.PI * 2;

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function label(ctx, value, x, y, size, color, align = 'left', weight = 700, family = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, color = 'rgba(17, 21, 38, .86)', border = 'rgba(255,255,255,.16)') {
  rounded(ctx, x, y, w, h, 12);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#171b34');
  sky.addColorStop(.48, '#514365');
  sky.addColorStop(.76, '#d57b69');
  sky.addColorStop(1, '#f5ae78');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(955, 265, 12, 955, 265, 260);
  glow.addColorStop(0, 'rgba(255,206,153,.44)');
  glow.addColorStop(1, 'rgba(255,171,133,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(670, 0, 560, 530);
  ctx.fillStyle = '#ffd6a0';
  ctx.beginPath(); ctx.arc(955, 264, 49, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,203,.24)';
  ctx.beginPath(); ctx.arc(955, 264, 62, 0, TAU); ctx.fill();

  // Far skyline: deliberately regular shapes keep the arena readable at a glance.
  ctx.fillStyle = '#262a45';
  const far = [[0,356,92,190],[79,327,108,219],[170,375,94,171],[252,315,120,231],[358,352,104,194],[451,300,118,246],[553,364,105,182],[644,322,95,224],[728,350,119,196],[830,306,98,240],[916,350,108,196],[1014,316,100,230],[1103,354,91,192],[1180,320,110,226]];
  for (const [x,y,w,h] of far) {
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,190,145,.18)';
    for (let wy = y + 18; wy < y + h - 9; wy += 27) {
      for (let wx = x + 13; wx < x + w - 8; wx += 25) ctx.fillRect(wx, wy, 7, 11);
    }
    ctx.fillStyle = '#262a45';
  }
  ctx.fillStyle = 'rgba(30,33,55,.72)';
  ctx.beginPath();
  ctx.moveTo(0, 482); ctx.lineTo(0, 436); ctx.lineTo(88, 436); ctx.lineTo(88, 405);
  ctx.lineTo(165, 405); ctx.lineTo(165, 451); ctx.lineTo(258, 451); ctx.lineTo(258, 418);
  ctx.lineTo(343, 418); ctx.lineTo(343, 466); ctx.lineTo(432, 466); ctx.lineTo(432, 414);
  ctx.lineTo(518, 414); ctx.lineTo(518, 458); ctx.lineTo(623, 458); ctx.lineTo(623, 428);
  ctx.lineTo(720, 428); ctx.lineTo(720, 462); ctx.lineTo(809, 462); ctx.lineTo(809, 418);
  ctx.lineTo(905, 418); ctx.lineTo(905, 457); ctx.lineTo(1004, 457); ctx.lineTo(1004, 416);
  ctx.lineTo(1094, 416); ctx.lineTo(1094, 461); ctx.lineTo(1182, 461); ctx.lineTo(1182, 429);
  ctx.lineTo(1280, 429); ctx.lineTo(1280, 520); ctx.closePath(); ctx.fill();

  // Tiny first stars emerge in the deep upper sky.
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + 61) % WIDTH;
    const y = 31 + ((i * 83) % 205);
    ctx.globalAlpha = .28 + (i % 4) * .12;
    ctx.fillStyle = '#fff0d7';
    ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1.1, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRoof(ctx) {
  const floor = PALETTE.ink;
  ctx.fillStyle = 'rgba(23,27,47,.38)';
  ctx.fillRect(0, 481, WIDTH, 75);
  // Safety rail and posts silhouette the rooftop edge.
  ctx.strokeStyle = '#343750'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(34, 493); ctx.lineTo(1246, 493); ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = 48; x <= 1232; x += 96) {
    ctx.beginPath(); ctx.moveTo(x, 492); ctx.lineTo(x, 551); ctx.stroke();
  }
  ctx.fillStyle = '#272b43';
  ctx.fillRect(0, 548, WIDTH, 172);
  const roof = ctx.createLinearGradient(0, 548, 0, HEIGHT);
  roof.addColorStop(0, '#454258'); roof.addColorStop(1, '#20243a');
  ctx.fillStyle = roof; ctx.fillRect(0, 556, WIDTH, HEIGHT - 556);
  ctx.fillStyle = '#f2a17c'; ctx.fillRect(0, 552, WIDTH, 4);
  ctx.fillStyle = 'rgba(255,212,174,.25)'; ctx.fillRect(0, 558, WIDTH, 2);

  // Rooftop tar seams and small warm reflections.
  ctx.strokeStyle = 'rgba(198,166,165,.12)'; ctx.lineWidth = 2;
  for (let x = 44; x < WIDTH; x += 206) {
    ctx.beginPath(); ctx.moveTo(x, 573); ctx.lineTo(x + 120, 573); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 145, 612); ctx.lineTo(x + 206, 612); ctx.stroke();
  }
  // Low vent boxes stay outside the fighters' silhouettes.
  for (const x of [80, 1110]) {
    ctx.fillStyle = '#30344c'; rounded(ctx, x, 518, 100, 38, 6); ctx.fill();
    ctx.fillStyle = '#55566a'; ctx.fillRect(x + 7, 522, 86, 5);
    ctx.strokeStyle = '#777184'; ctx.lineWidth = 2;
    for (let dx = 16; dx < 92; dx += 15) {
      ctx.beginPath(); ctx.moveTo(x + dx, 533); ctx.lineTo(x + dx, 550); ctx.stroke();
    }
  }
  // Foreground stage edge.
  ctx.fillStyle = 'rgba(12,15,29,.32)'; ctx.fillRect(0, 692, WIDTH, 28);
  ctx.fillStyle = floor; ctx.fillRect(0, 716, WIDTH, 4);
}

function drawShadow(ctx, x, y, scale = 1) {
  ctx.fillStyle = 'rgba(12,15,27,.48)';
  ctx.beginPath(); ctx.ellipse(x, y - 3, 48 * scale, 10 * scale, 0, 0, TAU); ctx.fill();
}

function drawFighter(ctx, fighter, world) {
  const profile = fighter.id === 'ember'
    ? { main: PALETTE.ember, deep: PALETTE.emberDeep, trim: PALETTE.gold, light: PALETTE.emberLight }
    : { main: PALETTE.tide, deep: PALETTE.tideDeep, trim: '#b7fff1', light: PALETTE.tideLight };
  const facing = fighter.facing || (fighter.index === 0 ? 1 : -1);
  const airborne = !fighter.onGround;
  const bounce = airborne ? 0 : Math.sin((world.frame + fighter.index * 17) * .09) * 1.6;
  const crouch = fighter.blocking ? 14 : 0;
  const y = fighter.y + bounce;
  const action = fighter.move;
  const f = action ? Math.min(1, fighter.moveFrame / Math.max(1, action.startup)) : 0;
  const active = action && fighter.moveFrame >= action.startup && fighter.moveFrame < action.startup + action.active;

  drawShadow(ctx, fighter.x, airborne ? 565 : y, airborne ? .72 : 1);
  ctx.save();
  ctx.translate(fighter.x, y);
  ctx.scale(facing, 1);
  ctx.translate(0, -crouch);

  // Back sash / coat tail gives both silhouettes a signature motion line.
  ctx.fillStyle = profile.deep;
  ctx.beginPath();
  ctx.moveTo(-15, -135); ctx.quadraticCurveTo(-43, -105, -27, -72);
  ctx.lineTo(-51, -41); ctx.quadraticCurveTo(-17, -48, -4, -88); ctx.closePath(); ctx.fill();
  ctx.fillStyle = profile.main;
  ctx.beginPath();
  ctx.moveTo(-16, -137); ctx.quadraticCurveTo(-32, -105, -19, -79);
  ctx.lineTo(-36, -50); ctx.quadraticCurveTo(-13, -58, -4, -91); ctx.closePath(); ctx.fill();

  // Legs: wide, planted stance; heavier poses lower the center of gravity.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#171a2d'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(-18, -29); ctx.lineTo(-29, -5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -59); ctx.lineTo(20, -30); ctx.lineTo(34, -5); ctx.stroke();
  ctx.strokeStyle = profile.trim; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-18, -31); ctx.lineTo(-28, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -31); ctx.lineTo(33, -8); ctx.stroke();
  ctx.fillStyle = '#14182a';
  rounded(ctx, -46, -11, 29, 12, 5); ctx.fill();
  rounded(ctx, 20, -11, 30, 12, 5); ctx.fill();

  // Torso, armored shoulder and luminous chest crest.
  ctx.fillStyle = '#171a2e';
  ctx.beginPath(); ctx.moveTo(-18, -143); ctx.lineTo(16, -143); ctx.lineTo(27, -91);
  ctx.lineTo(17, -58); ctx.lineTo(-18, -58); ctx.lineTo(-29, -93); ctx.closePath(); ctx.fill();
  ctx.fillStyle = profile.main;
  ctx.beginPath(); ctx.moveTo(-17, -138); ctx.lineTo(13, -138); ctx.lineTo(21, -94);
  ctx.lineTo(12, -66); ctx.lineTo(-14, -66); ctx.lineTo(-23, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = profile.trim;
  ctx.beginPath(); ctx.moveTo(-12, -133); ctx.lineTo(1, -136); ctx.lineTo(8, -100); ctx.lineTo(-4, -86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.34)';
  ctx.fillRect(-16, -127, 4, 20);
  ctx.fillStyle = profile.light;
  ctx.beginPath(); ctx.moveTo(2, -119); ctx.lineTo(10, -110); ctx.lineTo(2, -101); ctx.lineTo(-6, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#252940';
  rounded(ctx, -22, -147, 45, 13, 6); ctx.fill();

  // Guarding arm tucks in; attacks extend forward in distinct arcs.
  ctx.strokeStyle = '#171a2e'; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-17, -130); ctx.lineTo(-33, -104); ctx.lineTo(-18, -88); ctx.stroke();
  ctx.strokeStyle = profile.trim; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-31, -105); ctx.lineTo(-19, -91); ctx.stroke();
  let armX = 30, armY = -107;
  if (action) {
    if (active) { armX = action.kind === 'hook' ? 75 : 91; armY = action.kind === 'sweep' ? -72 : -111; }
    else if (f > .38) { armX = 30 + f * 40; armY = -106 - f * 5; }
  }
  if (fighter.blocking) { armX = 20; armY = -133; }
  ctx.strokeStyle = '#171a2e'; ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(14, -130); ctx.lineTo(armX - 15, armY); ctx.stroke();
  ctx.strokeStyle = profile.main; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(14, -130); ctx.lineTo(armX - 15, armY); ctx.stroke();
  ctx.fillStyle = profile.trim;
  ctx.beginPath(); ctx.arc(armX, armY, fighter.blocking ? 13 : 12, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#fff0d8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(armX, armY, 7, -.8, .8); ctx.stroke();

  // Hooded head, strong profile and bright eye slit.
  ctx.fillStyle = '#171a2e';
  ctx.beginPath(); ctx.ellipse(0, -158, 24, 27, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = profile.deep;
  ctx.beginPath(); ctx.arc(-2, -163, 23, Math.PI, TAU); ctx.lineTo(21, -155); ctx.quadraticCurveTo(5, -145, -20, -153); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9c4ad';
  ctx.beginPath(); ctx.ellipse(5, -157, 13, 11, -.08, -.3, Math.PI + .5); ctx.fill();
  ctx.fillStyle = '#24263a';
  ctx.beginPath(); ctx.moveTo(8, -165); ctx.lineTo(25, -159); ctx.lineTo(10, -151); ctx.closePath(); ctx.fill();
  ctx.fillStyle = profile.light;
  ctx.fillRect(8, -162, 8, 3);
  ctx.fillStyle = profile.main;
  ctx.beginPath(); ctx.moveTo(-21, -171); ctx.quadraticCurveTo(0, -198, 22, -173);
  ctx.lineTo(18, -169); ctx.quadraticCurveTo(1, -181, -20, -167); ctx.closePath(); ctx.fill();

  // Impact flare on fist helps a small screenshot read as a clean hit.
  if (active) {
    ctx.globalAlpha = .86;
    ctx.strokeStyle = profile.light; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(armX + 7, armY, action.kind === 'hook' ? 24 : 19, -.9, .9); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawHealth(ctx, x, y, width, fighter, reverse = false) {
  const tint = fighter.id === 'ember' ? PALETTE.ember : PALETTE.tide;
  const highlight = fighter.id === 'ember' ? PALETTE.emberLight : PALETTE.tideLight;
  rounded(ctx, x, y, width, 24, 8);
  ctx.fillStyle = 'rgba(8,11,24,.85)'; ctx.fill();
  const fillWidth = Math.max(0, (width - 6) * fighter.health / fighter.maxHealth);
  if (fillWidth > 0) {
    const gx = reverse ? x + width - 3 - fillWidth : x + 3;
    rounded(ctx, gx, y + 3, fillWidth, 18, 6);
    const bar = ctx.createLinearGradient(gx, 0, gx + fillWidth, 0);
    bar.addColorStop(0, tint); bar.addColorStop(1, highlight);
    ctx.fillStyle = bar; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.lineWidth = 1; ctx.stroke();
}

function drawHud(ctx, world) {
  const [ember, tide] = world.fighters;
  ctx.fillStyle = 'rgba(16,19,35,.95)'; ctx.fillRect(0, 0, WIDTH, 106);
  ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(0, 104, WIDTH, 2);
  label(ctx, 'ROOFTOP RIVALS', 28, 23, 13, PALETTE.muted, 'left', 800);
  label(ctx, 'EMBER', 30, 52, 20, PALETTE.emberLight, 'left', 900);
  label(ctx, 'CINDER GUARD', 30, 77, 11, '#b7b4c8', 'left', 650);
  drawHealth(ctx, 184, 42, 380, ember);
  label(ctx, String(ember.health).padStart(3, '0'), 548, 77, 12, PALETTE.cream, 'right', 800);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = ember.wins > i ? PALETTE.emberLight : 'rgba(255,255,255,.17)';
    ctx.beginPath(); ctx.arc(574 - i * 12, 79, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = tide.wins > i ? PALETTE.tideLight : 'rgba(255,255,255,.17)';
    ctx.beginPath(); ctx.arc(706 + i * 12, 79, 5, 0, TAU); ctx.fill();
  }
  panel(ctx, 595, 63, 90, 31, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.08)');
  label(ctx, `R${world.round}`, 640, 79, 12, PALETTE.muted, 'center', 850);
  panel(ctx, 590, 16, 100, 40, '#282d47', 'rgba(255,255,255,.22)');
  const secs = remainingSeconds(world);
  label(ctx, `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, 640, 36, 22, PALETTE.cream, 'center', 900, 'ui-monospace, monospace');
  drawHealth(ctx, 716, 42, 380, tide, true);
  label(ctx, String(tide.health).padStart(3, '0'), 732, 77, 12, PALETTE.cream, 'left', 800);
  label(ctx, 'TIDE', 1250, 52, 20, PALETTE.tideLight, 'right', 900);
  label(ctx, 'THE RAIN LINE', 1250, 77, 11, '#b7b4c8', 'right', 650);
}

function drawParticles(ctx, world) {
  for (const p of world.sparks) {
    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.5, p.size * (1 - p.age / p.life * .45)), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const hit = world.lastImpact;
  if (!hit || hit.age > 30) return;
  const fade = Math.max(0, 1 - hit.age / 34);
  const radius = 28 + Math.min(hit.age, 14) * 2.4;
  ctx.save(); ctx.translate(hit.x, hit.y); ctx.globalAlpha = fade;
  ctx.fillStyle = hit.tint;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    const r = i % 2 === 0 ? radius : radius * .38;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(0, 0, radius * .19, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  if (hit.age < 20) {
    const tagY = Math.min(hit.y - radius - 42, 334);
    panel(ctx, hit.x - 44, tagY, 88, 25, 'rgba(18,21,38,.94)', 'rgba(255,255,255,.24)');
    label(ctx, hit.kind, hit.x, tagY + 12, 12, PALETTE.cream, 'center', 900);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(11,14,29,.22)'; ctx.fillRect(0, 106, WIDTH, HEIGHT - 106);
  panel(ctx, 314, 130, 652, 220, 'rgba(18,21,39,.95)', 'rgba(255,225,193,.38)');
  label(ctx, 'DUSK LEAGUE  /  ROOFTOP SERIES', 640, 159, 12, '#e2bba9', 'center', 800);
  label(ctx, 'ROOFTOP', 640, 204, 42, PALETTE.cream, 'center', 950);
  label(ctx, 'RIVALS', 640, 249, 42, PALETTE.emberLight, 'center', 950);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(451, 278, 378, 1);
  label(ctx, 'EMBER  ×  TIDE', 640, 290, 14, PALETTE.tideLight, 'center', 850);
  panel(ctx, 481, 315, 318, 28, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.19)');
  label(ctx, 'PRESS ENTER TO FIGHT', 640, 329, 12, PALETTE.cream, 'center', 850);
  panel(ctx, 72, 596, 484, 58, 'rgba(16,19,35,.91)', 'rgba(255,172,100,.42)');
  panel(ctx, 724, 596, 484, 58, 'rgba(16,19,35,.91)', 'rgba(125,235,221,.42)');
  label(ctx, 'PLAYER ONE  ·  EMBER', 314, 612, 11, PALETTE.emberLight, 'center', 850);
  label(ctx, 'MOVE A/D  ·  JUMP W  ·  GUARD S  ·  STRIKE F/G', 314, 637, 12, PALETTE.cream, 'center', 750);
  label(ctx, 'PLAYER TWO  ·  TIDE', 966, 612, 11, PALETTE.tideLight, 'center', 850);
  label(ctx, 'MOVE ←/→  ·  JUMP ↑  ·  GUARD ↓  ·  STRIKE K/L', 966, 637, 12, PALETTE.cream, 'center', 750);
}

function drawBanner(ctx, title, subtitle, color = PALETTE.cream) {
  ctx.fillStyle = 'rgba(9,12,27,.34)'; ctx.fillRect(0, 106, WIDTH, HEIGHT - 106);
  panel(ctx, 352, 150, 576, 190, 'rgba(20,23,42,.96)', 'rgba(255,231,203,.4)');
  ctx.fillStyle = color; ctx.fillRect(352, 150, 7, 190);
  label(ctx, title, 640, 198, 34, color, 'center', 950);
  label(ctx, subtitle, 640, 246, 15, PALETTE.cream, 'center', 750);
  panel(ctx, 517, 277, 246, 36, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.12)');
  label(ctx, 'ENTER  ·  REMATCH', 640, 295, 12, PALETTE.muted, 'center', 800);
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawSky(ctx);
  drawRoof(ctx);
  const shakeX = world.shake ? Math.sin(world.frame * 2.7) * world.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  for (const fighter of world.fighters) drawFighter(ctx, fighter, world);
  drawParticles(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  if (world.phase === 'title') drawTitle(ctx);
  if (world.phase === 'intro') {
    const text = world.introFrames > 48 ? 'READY' : 'FIGHT!';
    panel(ctx, 515, 260, 250, 75, 'rgba(17,20,39,.86)', 'rgba(255,255,255,.25)');
    label(ctx, text, 640, 297, 32, text === 'FIGHT!' ? PALETTE.emberLight : PALETTE.cream, 'center', 950);
  }
  if (world.phase === 'ko') drawBanner(ctx, `${world.roundWinner} TAKES THE ROUND`, 'THE ROOFTOP IS STILL HOT', world.roundWinner === 'EMBER' ? PALETTE.emberLight : PALETTE.tideLight);
  if (world.phase === 'matchOver') drawBanner(ctx, `${world.winner} WINS`, 'ROOFTOP CHAMPION  ·  FIRST TO TWO', world.winner === 'EMBER' ? PALETTE.emberLight : PALETTE.tideLight);
}
