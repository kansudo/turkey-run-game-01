// Turkey Run — the renderer: every picture the game shows is drawn here
// with canvas shapes, in one autumn palette. The world is a fixed
// 1280x720 logical area scaled to the window.
import { FIELD, FONT, KNIFE, PALETTE, STAGES, TURKEY } from './config.js';
import { KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function sky(stage) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    if (stage === 2) {
      gradient.addColorStop(0, PALETTE.kitchenWall);
      gradient.addColorStop(1, '#241a30');
    } else {
      gradient.addColorStop(0, PALETTE.skyTop);
      gradient.addColorStop(0.55, PALETTE.skyMid);
      gradient.addColorStop(1, PALETTE.skyLow);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    if (stage === 2) return; // Indoors: the only sky is through the window.
    // Sun, low and big over the farm.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1050, 180, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
    ctx.beginPath();
    ctx.arc(1050, 180, 84, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 243, 224, 0.75)';
    const clouds = [
      [180, 120, 90],
      [520, 80, 120],
      [860, 140, 70],
    ];
    for (const [x, y, w] of clouds) {
      ctx.beginPath();
      ctx.ellipse(x, y, w, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 40, y + 8, w * 0.6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hills(stage) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    ctx.quadraticCurveTo(320, 470, 700, FIELD.groundY);
    ctx.quadraticCurveTo(1000, 500, 1280, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    if (stage === 0) {
      // The farmhouse the turkey is running away from.
      ctx.fillStyle = PALETTE.barn;
      ctx.fillRect(880, 470, 220, 148);
      ctx.fillStyle = PALETTE.barnRoof;
      ctx.beginPath();
      ctx.moveTo(860, 472);
      ctx.lineTo(990, 400);
      ctx.lineTo(1120, 472);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(920, 520, 40, 44);
      ctx.fillRect(1020, 520, 40, 44);
    } else if (stage === 1) {
      // Barn beams and hayloft door.
      ctx.fillStyle = PALETTE.barn;
      ctx.fillRect(60, 420, 260, 198);
      ctx.fillStyle = PALETTE.barnRoof;
      ctx.beginPath();
      ctx.moveTo(40, 422);
      ctx.lineTo(190, 340);
      ctx.lineTo(340, 422);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2e1a12';
      ctx.fillRect(150, 480, 80, 138);
    } else {
      // Kitchen: checkered tile wall and a window onto the night.
      ctx.fillStyle = PALETTE.tile;
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 16; col += 1) {
          if ((row + col) % 2 === 0) {
            ctx.fillRect(col * 80, 420 + row * 50, 80, 50);
          }
        }
      }
      ctx.fillStyle = '#101623';
      ctx.fillRect(120, 120, 220, 220);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(280, 190, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0c0f16';
      ctx.lineWidth = 10;
      ctx.strokeRect(120, 120, 220, 220);
      ctx.beginPath();
      ctx.moveTo(230, 120);
      ctx.lineTo(230, 340);
      ctx.moveTo(120, 230);
      ctx.lineTo(340, 230);
      ctx.stroke();
    }
    // The ground the turkey runs on.
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 14);
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY + 14, FIELD.width, FIELD.height - FIELD.groundY - 14);
  }

  function drawTurkey(x, feetY, time, running, blink) {
    if (blink && Math.floor(time * 12) % 2 === 0) return;
    const legSwing = running ? Math.sin(time * 14) * 10 : 0;
    ctx.save();
    ctx.translate(x, feetY);
    // Legs.
    ctx.strokeStyle = '#f2a93b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -14);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Tail fan.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.7 + i * 0.35;
      ctx.save();
      ctx.translate(-26, -26);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
      ctx.beginPath();
      ctx.ellipse(0, -16, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkey;
    ctx.beginPath();
    ctx.ellipse(0, -26, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-6, -18, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(2, -26, 18, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head and beak.
    ctx.fillStyle = PALETTE.head;
    ctx.beginPath();
    ctx.arc(28, -52, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(38, -54);
    ctx.lineTo(52, -49);
    ctx.lineTo(38, -45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(34, -40, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(31, -55, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, feetY, time) {
    const legSwing = Math.sin(time * 14) * 9;
    ctx.save();
    ctx.translate(x, feetY);
    ctx.strokeStyle = PALETTE.farmerPants;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-18, -78, 36, 46);
    ctx.fillStyle = PALETTE.farmerPants;
    ctx.fillRect(-16, -48, 32, 18);
    // Reaching arms.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -70);
    ctx.lineTo(40, -58 + legSwing * 0.4);
    ctx.moveTo(14, -60);
    ctx.lineTo(38, -44 - legSwing * 0.4);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -92, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -102, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -104, 12, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawFence(o) {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(o.x, FIELD.groundY - o.height, 8, o.height);
    ctx.fillRect(o.x + o.width - 8, FIELD.groundY - o.height, 8, o.height);
    ctx.fillRect(o.x, FIELD.groundY - o.height + 8, o.width, 8);
    ctx.fillRect(o.x, FIELD.groundY - 34, o.width, 8);
  }

  function drawHay(o) {
    ctx.fillStyle = PALETTE.hay;
    roundRect(ctx, o.x, FIELD.groundY - o.height, o.width, o.height, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(o.x + 8, FIELD.groundY - o.height + 16 + i * 16);
      ctx.lineTo(o.x + o.width - 8, FIELD.groundY - o.height + 16 + i * 16);
      ctx.stroke();
    }
  }

  function drawOven(o) {
    ctx.fillStyle = PALETTE.oven;
    roundRect(ctx, o.x, FIELD.groundY - o.height, o.width, o.height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenDoor;
    roundRect(ctx, o.x + 10, FIELD.groundY - o.height + 34, o.width - 20, 46, 6);
    ctx.fill();
    const flicker = 0.7 + Math.sin(performance.now() / 90) * 0.3;
    ctx.fillStyle = `rgba(255, 122, 46, ${flicker})`;
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2, FIELD.groundY - o.height + 57, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(o.x + 14, FIELD.groundY - o.height + 8, o.width - 28, 6);
  }

  function drawKnife(o, time) {
    const angle = Math.sin(time * KNIFE.rate + o.phase) * KNIFE.amplitude;
    const tipX = o.x + Math.sin(angle) * KNIFE.length;
    const tipY = KNIFE.pivotY + Math.cos(angle) * KNIFE.length;
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x, 0);
    ctx.lineTo(o.x, KNIFE.pivotY);
    ctx.stroke();
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle + 0.5);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-7, -58, 14, 26);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-9, -32);
    ctx.lineTo(9, -32);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCorn(c) {
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(c.x + 13, c.y + 13, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a92e';
    for (const [dx, dy] of [[-5, -6], [4, -2], [-4, 6], [5, 8]]) {
      ctx.beginPath();
      ctx.arc(c.x + 13 + dx, c.y + 13 + dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath();
    ctx.moveTo(c.x + 13, c.y - 2);
    ctx.lineTo(c.x + 4, c.y - 12);
    ctx.lineTo(c.x + 20, c.y - 12);
    ctx.closePath();
    ctx.fill();
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE  ${state.score}`, 24, 42);
    ctx.textAlign = 'center';
    ctx.fillText(
      `${Math.floor(state.distance)} m  ·  ${STAGES[state.stage].name}`,
      FIELD.width / 2,
      42,
    );
    ctx.textAlign = 'right';
    let hearts = '';
    for (let i = 0; i < state.lives; i += 1) hearts += '♥ ';
    ctx.fillStyle = PALETTE.heart;
    ctx.fillText(hearts.trim(), FIELD.width - 24, 42);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, FIELD.width - 24, 62 - 20 + 20);
    ctx.textAlign = 'left';
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 204, 128, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function titleScreen(best) {
    panel(240, 130, 800, 460);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 84px ${FONT}`;
    ctx.fillText('TURKEY RUN', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText('Escape Thanksgiving dinner', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `24px ${FONT}`;
    ctx.fillText('The farmer is coming. Jump the fences, dodge the', FIELD.width / 2, 360);
    ctx.fillText('carving knives, and run 1000 m to the woods.', FIELD.width / 2, 392);
    ctx.fillStyle = PALETTE.sun;
    ctx.font = `bold 28px ${FONT}`;
    ctx.fillText('SPACE / CLICK — jump (twice in the air)', FIELD.width / 2, 452);
    ctx.fillText('SHIFT — dash', FIELD.width / 2, 488);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `22px ${FONT}`;
    ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 540);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('Press SPACE to start', FIELD.width / 2, 580 - 12);
    ctx.textAlign = 'left';
  }

  function overScreen(state, best) {
    const escaped = state.over === 'escaped';
    panel(280, 180, 720, 360);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? PALETTE.sun : PALETTE.wattle;
    ctx.font = `bold 72px ${FONT}`;
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 290);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `26px ${FONT}`;
    ctx.fillText(
      escaped
        ? 'You made it to the woods. Thanksgiving is cancelled.'
        : 'The farmer got you. Dinner is served… almost.',
      FIELD.width / 2,
      344,
    );
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText(
      `Score ${state.score}  ·  ${Math.floor(state.distance)} m`,
      FIELD.width / 2,
      404,
    );
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `22px ${FONT}`;
    ctx.fillText(`Best score: ${Math.max(best, state.score)}`, FIELD.width / 2, 444);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('Press SPACE to run again', FIELD.width / 2, 500);
    ctx.textAlign = 'left';
  }

  function pausedScreen() {
    panel(440, 260, 400, 160);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 330);
    ctx.font = `22px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P to keep running', FIELD.width / 2, 376);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    const turkey = state.turkey;
    sky(state.stage);
    hills(state.stage);
    const running = screen === SCREEN_PLAY && state.over === null;
    // Obstacles and corn, behind the turkey.
    for (const o of state.obstacles) {
      if (o.kind === KIND_FENCE) drawFence(o);
      else if (o.kind === KIND_HAY) drawHay(o);
      else if (o.kind === KIND_OVEN) drawOven(o);
      else if (o.kind === KIND_KNIFE) drawKnife(o, state.time);
    }
    for (const c of state.corns) {
      if (!c.taken) drawCorn(c);
    }
    // The farmer, closing in as lives are lost.
    const farmerX = TURKEY.x - 100 - state.farmerGap * 55;
    drawFarmer(Math.max(30, farmerX), FIELD.groundY, state.time);
    drawTurkey(
      TURKEY.x,
      FIELD.groundY - turkey.y,
      state.time,
      running,
      turkey.invuln > 0 && state.over === null,
    );
    if (turkey.invuln > 1.3 && state.over === null) {
      ctx.strokeStyle = 'rgba(229, 83, 75, 0.6)';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, FIELD.width - 10, FIELD.height - 10);
    }
    drawHud(state, best);
    if (screen === SCREEN_TITLE) titleScreen(best);
    else if (screen === SCREEN_PAUSED) pausedScreen();
    else if (screen === SCREEN_OVER) overScreen(state, best);
  }

  return { draw };
}
