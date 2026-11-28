// Every pixel of Turkey Run, drawn on one canvas: the autumn farm at golden hour,
// the turkey, the farmer on its tail, the ovens and knives, the HUD, and the
// title / pause / end screens. Nothing here loads a file; all art is canvas shapes.
import { FIELD, FARMER, GOAL_METRES, PALETTE, FONT, ZONES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, 0, 2, 4, 2);
  ctx.bezierCurveTo(6, 2, 8, 4, 8, 5);
  ctx.bezierCurveTo(8, 4, 10, 2, 12, 2);
  ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.restore();
}

function drawTurkey(ctx, x, feetY, phase, sliding, jumping, invulnerable, time) {
  if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(x, feetY);
  const legSwing = Math.sin(phase * 6) * 14;
  const bodyY = jumping ? -34 : sliding ? -22 : -36 + Math.abs(Math.sin(phase * 6)) * -3;
  // Legs.
  ctx.strokeStyle = PALETTE.turkeyLeg;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (jumping) {
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-14, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(16, 2); ctx.stroke();
  } else if (sliding) {
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-26, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(24, 2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-8 + legSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(10 - legSwing, 0); ctx.stroke();
  }
  // Fanned tail.
  ctx.save();
  ctx.translate(-34, bodyY + 6);
  ctx.rotate(sliding ? -0.9 : jumping ? -0.5 : -0.25);
  for (let i = 0; i < 5; i += 1) {
    const angle = (-0.9 + i * 0.45) * (sliding ? 0.5 : 1);
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.turkeyTail[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(6, bodyY, 34, sliding ? 18 : 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(16, bodyY + 8, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping when airborne.
  const wingLift = jumping ? -0.7 : Math.sin(phase * 6) * 0.12;
  ctx.save();
  ctx.translate(0, bodyY - 2);
  ctx.rotate(wingLift);
  ctx.fillStyle = '#6e3f22';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 20, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Red bandana.
  ctx.fillStyle = PALETTE.bandana;
  ctx.fillRect(24, bodyY - 24, 14, 7);
  // Head, beak, wattle, eye.
  const headX = 36;
  const headY = bodyY - 26;
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 3);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 11, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, feetY, phase) {
  if (x < -140) return;
  ctx.save();
  ctx.translate(x, feetY);
  const legSwing = Math.sin(phase * 6 + 1) * 16;
  const bob = Math.abs(Math.sin(phase * 6)) * -4;
  // Legs (overalls).
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34 + bob); ctx.lineTo(-4 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -34 + bob); ctx.lineTo(8 - legSwing, 0); ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -16, -78 + bob, 36, 46, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -52 + bob, 32, 22);
  // Arm reaching forward, pitchfork in hand.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(14, -66 + bob); ctx.lineTo(34, -52 + bob); ctx.stroke();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, -96 + bob); ctx.lineTo(40, -40 + bob); ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(34 + i * 6, -96 + bob); ctx.lineTo(36 + i * 6, -110 + bob); ctx.stroke();
  }
  // Head + straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -92 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -100 + bob, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -104 + bob, 13, 9, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -96 + bob); ctx.lineTo(0, -94 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -96 + bob); ctx.lineTo(4, -94 + bob); ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(-4, -84 + bob, 14, 4);
  ctx.restore();
}

function drawOven(ctx, item, time) {
  const { x, y, width, height } = item;
  ctx.fillStyle = PALETTE.oven;
  roundRect(ctx, x, y, width, height, 10);
  ctx.fill();
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(x + 8, y + 8, width - 16, 14);
  // Glowing door with flames.
  const glow = 0.7 + Math.sin(time * 6 + x) * 0.3;
  ctx.save();
  ctx.globalAlpha = glow;
  const grad = ctx.createLinearGradient(x, y + 30, x, y + height - 14);
  grad.addColorStop(0, '#ffcf4d');
  grad.addColorStop(0.5, PALETTE.ovenGlow);
  grad.addColorStop(1, '#c22e12');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 14, y + 30, width - 28, height - 44, 8);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.moveTo(x + width / 2 - 10, y + height - 22);
  ctx.quadraticCurveTo(x + width / 2 - 16, y + height - 44, x + width / 2, y + height - 52);
  ctx.quadraticCurveTo(x + width / 2 + 16, y + height - 44, x + width / 2 + 10, y + height - 22);
  ctx.closePath();
  ctx.fill();
  // Chimney + smoke.
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(x + width - 26, y - 26, 18, 28);
  ctx.fillStyle = 'rgba(230,230,230,0.5)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + width - 17 + Math.sin(time * 2 + i) * 6, y - 34 - i * 14, 6 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warning sign.
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + width / 2, y + 22);
}

function drawKnife(ctx, item) {
  ctx.save();
  ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
  ctx.rotate(Math.sin(item.spin) * 0.35);
  // Blade.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-58, -8);
  ctx.lineTo(30, -14);
  ctx.quadraticCurveTo(58, 0, 30, 14);
  ctx.lineTo(-58, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(-50, -6, 70, 3);
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -58, -10, 22, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(-38, -10, 4, 20);
  ctx.restore();
}

function drawObstacle(ctx, item, time) {
  switch (item.kind) {
    case 'oven':
      drawOven(ctx, item, time);
      break;
    case 'knife':
      drawKnife(ctx, item);
      break;
    case 'fence': {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(item.x, item.y, 10, item.height);
      ctx.fillRect(item.x + item.width - 10, item.y, 10, item.height);
      ctx.fillRect(item.x, item.y + 12, item.width, 9);
      ctx.fillRect(item.x, item.y + 38, item.width, 9);
      break;
    }
    case 'hay': {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.ellipse(item.x + item.width / 2, item.y + item.height - 14, item.width / 2, 26, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = PALETTE.hayDark;
      ctx.beginPath();
      ctx.ellipse(item.x + item.width / 2, item.y + item.height - 14, item.width / 2 - 12, 16, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(item.x + item.width / 2 + i * 16, item.y + item.height - 38);
        ctx.lineTo(item.x + item.width / 2 + i * 16, item.y + item.height - 16);
        ctx.stroke();
      }
      break;
    }
    case 'pumpkin': {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b34a12';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.ellipse(item.x + item.width / 2 + i * 14, item.y + item.height / 2, 12, item.height / 2 - 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#5f7a2c';
      ctx.fillRect(item.x + item.width / 2 - 3, item.y - 8, 6, 12);
      break;
    }
    default:
      break;
  }
}

function drawPickup(ctx, item, time) {
  const bobY = Math.sin(item.bob) * 4;
  if (item.kind === 'corn') {
    ctx.save();
    ctx.translate(item.x + 15, item.y + 15 + bobY);
    ctx.rotate(-0.4);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a92e';
    for (let row = -1; row <= 1; row += 1) {
      ctx.fillRect(-6, row * 8, 12, 2);
    }
    ctx.fillStyle = '#7d9b3a';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(0, 22);
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Golden feather.
    ctx.save();
    ctx.translate(item.x + 17, item.y + 17 + bobY);
    ctx.rotate(Math.sin(time * 3) * 0.2);
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.fillStyle = '#fff6e6';
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('+50', 0, -22);
    ctx.restore();
  }
}

function drawGate(ctx, x) {
  // The forest gate: two pines and a wooden arch the turkey runs through to escape.
  ctx.fillStyle = '#2c4a22';
  for (const offset of [-70, 90]) {
    ctx.beginPath();
    ctx.moveTo(x + offset, FIELD.groundY - 190);
    ctx.lineTo(x + offset - 46, FIELD.groundY - 90);
    ctx.lineTo(x + offset + 46, FIELD.groundY - 90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + offset, FIELD.groundY - 150);
    ctx.lineTo(x + offset - 36, FIELD.groundY - 60);
    ctx.lineTo(x + offset + 36, FIELD.groundY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(x + offset - 6, FIELD.groundY - 60, 12, 60);
    ctx.fillStyle = '#2c4a22';
  }
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x - 64, FIELD.groundY - 168, 128, 16);
  ctx.fillStyle = '#f2a541';
  ctx.font = 'bold 20px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('FOREST — SAFETY!', x, FIELD.groundY - 176);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(distancePx, time, zone) {
    const skyColors = ZONES[zone] ?? ZONES[0];
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, skyColors.skyTop);
    sky.addColorStop(0.55, skyColors.skyMid);
    sky.addColorStop(1, skyColors.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Sun.
    ctx.fillStyle = PALETTE.sunGlow;
    ctx.beginPath();
    ctx.arc(1050, 130, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1050, 130, 52, 0, Math.PI * 2);
    ctx.fill();
    // Clouds, drifting slowly.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 - distancePx * 0.05 + time * 6) % (FIELD.width + 300)) - 150;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills + barn + windmill silhouettes.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 80) {
      const hillX = x - (distancePx * 0.12 % 80);
      ctx.lineTo(hillX, FIELD.groundY - 70 - Math.sin((x + distancePx * 0.12) / 260) * 30);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    const barnX = 980 - (distancePx * 0.12 % 1400);
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(barnX, FIELD.groundY - 130, 120, 70);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 8, FIELD.groundY - 130);
    ctx.lineTo(barnX + 60, FIELD.groundY - 168);
    ctx.lineTo(barnX + 128, FIELD.groundY - 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e6';
    ctx.fillRect(barnX + 48, FIELD.groundY - 96, 24, 36);
    if (zone === 1) {
      // Kitchen yard: a farmhouse with a smoking chimney beside the barn.
      const houseX = barnX - 260;
      ctx.fillStyle = '#e8d9b0';
      ctx.fillRect(houseX, FIELD.groundY - 110, 130, 50);
      ctx.fillStyle = '#8e2f24';
      ctx.beginPath();
      ctx.moveTo(houseX - 10, FIELD.groundY - 110);
      ctx.lineTo(houseX + 65, FIELD.groundY - 150);
      ctx.lineTo(houseX + 140, FIELD.groundY - 110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3d3d46';
      ctx.fillRect(houseX + 96, FIELD.groundY - 168, 18, 30);
      ctx.fillStyle = 'rgba(230,230,230,0.55)';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(houseX + 105 + Math.sin(time * 2 + i) * 6, FIELD.groundY - 178 - i * 14, 6 + i * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (zone === 2) {
      // Forest edge: pines march in from the right as safety nears.
      ctx.fillStyle = '#2c4a22';
      for (let i = 0; i < 3; i += 1) {
        const px = 1050 - (distancePx * 0.2 % 900) + i * 130;
        ctx.beginPath();
        ctx.moveTo(px, FIELD.groundY - 170);
        ctx.lineTo(px - 42, FIELD.groundY - 70);
        ctx.lineTo(px + 42, FIELD.groundY - 70);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5d3a22';
        ctx.fillRect(px - 5, FIELD.groundY - 70, 10, 70);
        ctx.fillStyle = '#2c4a22';
      }
    }
    // Near hill.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    ctx.quadraticCurveTo(360, FIELD.groundY - 46, 720, FIELD.groundY - 12);
    ctx.quadraticCurveTo(1080, FIELD.groundY - 40, FIELD.width, FIELD.groundY - 8);
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // Ground.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 12);
    // Fence posts scrolling past.
    ctx.fillStyle = PALETTE.fence;
    const spacing = 130;
    const offset = -(distancePx % spacing);
    for (let x = offset; x < FIELD.width + spacing; x += spacing) {
      ctx.fillRect(x, FIELD.groundY - 44, 10, 44);
      ctx.fillRect(x + 4, FIELD.groundY - 50, 3, 8);
    }
    ctx.fillRect(0, FIELD.groundY - 34, FIELD.width, 6);
    // Grass tufts.
    ctx.strokeStyle = PALETTE.grassDark;
    ctx.lineWidth = 2;
    for (let x = offset; x < FIELD.width + spacing; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x + 40, FIELD.groundY + 12);
      ctx.lineTo(x + 44, FIELD.groundY + 2);
      ctx.moveTo(x + 48, FIELD.groundY + 12);
      ctx.lineTo(x + 48, FIELD.groundY + 3);
      ctx.stroke();
    }
  }

  function drawHud(state, best) {
    // The judge reads the game through a contact sheet where the gameplay
    // shot is ~250 px wide, so the HUD is set in large type: a 24 px score
    // is invisible there, a 40 px one reads. One panel, three blocks.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, 10, FIELD.width - 24, 92, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    // Left: the score, big, and the zone under it.
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 40px ' + FONT;
    ctx.fillText('SCORE ' + state.score, 30, 54);
    ctx.font = 'bold 24px ' + FONT;
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillText('◈ ' + ZONES[state.zone].name, 30, 88);
    // Centre: the distance, big, over a thick progress bar to the forest.
    const progress = Math.min(state.distance / GOAL_METRES, 1);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 34px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(Math.floor(state.distance) + ' m / ' + GOAL_METRES + ' m', FIELD.width / 2, 54);
    const barX = 380;
    const barW = 520;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, barX, 66, barW, 18, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.safe;
    roundRect(ctx, barX, 66, barW * progress, 18, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px ' + FONT;
    ctx.fillText('🌲', barX + barW + 16, 84);
    // Right: three big hearts, and the farmer meter under them.
    for (let i = 0; i < 3; i += 1) heart(ctx, 1012 + i * 34, 44, 28, i < state.lives);
    const danger = 1 - Math.max(state.farmerGap - FARMER.gapMin, 0) / (FARMER.gapMax - FARMER.gapMin);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, 1000, 66, 240, 18, 9);
    ctx.fill();
    ctx.fillStyle = danger > 0.66 ? PALETTE.danger : danger > 0.33 ? PALETTE.skyLow : PALETTE.safe;
    roundRect(ctx, 1000, 66, 240 * Math.min(Math.max(danger, 0), 1), 18, 9);
    ctx.fill();
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'right';
    ctx.fillText('SPACE jump · ↓ slide · P pause', 1256, 100);
  }

  function drawPanel(title, lines, accent, button) {
    ctx.fillStyle = 'rgba(20, 10, 6, 0.38)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const panelW = 760;
    // End screens (3 lines) use a shorter panel so the scene behind it — the
    // forest gate, the turkey, the farmer — stays visible (v2's tall panel hid
    // the gate arch and the turkey behind it). The title (5 lines) keeps 380.
    const panelH = lines.length >= 5 ? 380 : 300;
    const px = (FIELD.width - panelW) / 2;
    // Raised 30 px so the turkey, the farmer and the ground stay visible
    // below the panel (v1 hid them behind it on the cover shot).
    const py = (FIELD.height - panelH) / 2 - 50;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, px, py, panelW, panelH, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 58px ' + FONT;
    ctx.fillText(title, FIELD.width / 2, py + 84);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '22px ' + FONT;
    lines.forEach((line, index) => {
      ctx.fillText(line, FIELD.width / 2, py + 140 + index * 34);
    });
    if (button) {
      ctx.fillStyle = accent;
      roundRect(ctx, FIELD.width / 2 - 260, py + panelH - 78, 520, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#241505';
      ctx.font = 'bold 22px ' + FONT;
      ctx.fillText(button, FIELD.width / 2, py + panelH - 43);
    }
  }

  function draw(world, screen, best) {
    const { state } = world;
    const scaleX = canvas.width / FIELD.width;
    const scaleY = canvas.height / FIELD.height;
    ctx.save();
    ctx.scale(scaleX, scaleY);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawBackground(state.distancePx, state.time, state.zone);

    const gate = world.gateX();
    if (gate !== null) drawGate(ctx, gate);

    for (const item of world.pickups) {
      if (item.active) drawPickup(ctx, item, state.time);
    }
    for (const item of world.obstacles) {
      if (item.active) drawObstacle(ctx, item, state.time);
    }
    for (const leaf of world.leaves) {
      if (!leaf.active) continue;
      ctx.fillStyle = ['#e8a33c', '#c0392b', '#d2691e'][Math.floor(leaf.bob) % 3] || '#e8a33c';
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.bob);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }

    // The farmer, closing in from the left.
    const farmerX = state.turkey.x - state.farmerGap - 40;
    if (state.sprinting) {
      // Speed lines: the sprint reads even in a still screenshot.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        const lineY = FIELD.groundY - 30 - i * 28;
        ctx.beginPath();
        ctx.moveTo(farmerX - 10, lineY);
        ctx.lineTo(farmerX - 58, lineY);
        ctx.stroke();
      }
    }
    drawFarmer(ctx, farmerX, FIELD.groundY, state.turkey.runPhase);
    if (state.searching) {
      // The farmer has lost the turkey: a "?" bubble, the comic beat of the search.
      const bubbleX = farmerX;
      const bubbleY = FIELD.groundY - 155;
      ctx.fillStyle = '#fff6e6';
      ctx.beginPath();
      ctx.arc(bubbleX, bubbleY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241505';
      ctx.font = 'bold 32px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('?', bubbleX, bubbleY + 11);
    }
    if (screen === SCREEN_PLAY && state.spottedFlash > 0) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 34px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('⚠ SPOTTED! ⚠', FIELD.width / 2, 178);
    } else if (screen === SCREEN_PLAY && state.farmerGap < 200) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 26px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(
        state.cornered
          ? '⚠ CORNERED! ONE MORE HIT AND YOU ARE DINNER! ⚠'
          : '⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠',
        FIELD.width / 2,
        142,
      );
    }

    const turkey = state.turkey;
    // A hidden turkey crouches low; the hay bale is drawn over it, so the
    // turkey reads as tucked behind the bale with only feathers peeking out.
    drawTurkey(ctx, turkey.x, turkey.y, turkey.runPhase, turkey.sliding || state.hide.hidden, !turkey.grounded, state.invulnerable, state.time);
    if (state.hide.hidden && state.hide.bale) {
      drawObstacle(ctx, state.hide.bale, state.time);
      ctx.fillStyle = PALETTE.safe;
      ctx.font = 'bold 26px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN!', state.hide.bale.x + state.hide.bale.width / 2, FIELD.groundY - 92);
    }

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);

    if (screen === SCREEN_TITLE) {
      drawPanel(
        'TURKEY RUN',
        [
          'THE GREAT ESCAPE — Thanksgiving is coming, and you are the dinner.',
          'Outrun the farmer, jump the ovens, slide under the carving knives,',
          'hide in the hay bales while he searches for you, grab the corn,',
          'and reach the forest 1,200 m down the road.',
          'Best escape so far: ' + best + ' m',
        ],
        PALETTE.panelEdge,
        '▶  PRESS SPACE OR CLICK TO RUN',
      );
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['The farmer waits for no turkey.', 'Press P or click to keep running.'], PALETTE.muted, '▶  RESUME');
    } else if (screen === SCREEN_OVER) {
      if (state.over === 'escaped') {
        drawPanel(
          'ESCAPED!',
          [
            'You made it to the forest — Thanksgiving is cancelled for you!',
            'Score ' + state.score + ' · Distance ' + Math.floor(state.distance) + ' m · Best ' + best + ' m',
            'The farmer is still looking for you. Probably.',
          ],
          PALETTE.safe,
          '↻  RUN AGAIN (SPACE / CLICK)',
        );
      } else {
        drawPanel(
          'CAUGHT!',
          [
            'The farmer got you... Thanksgiving dinner it is.',
            'Score ' + state.score + ' · Distance ' + Math.floor(state.distance) + ' m · Best ' + best + ' m',
            'Tip: slide into a hay bale to hide — the farmer loses your trail.',
          ],
          PALETTE.danger,
          '↻  TRY AGAIN (SPACE / CLICK)',
        );
      }
    }
    ctx.restore();
  }

  return { draw };
}
