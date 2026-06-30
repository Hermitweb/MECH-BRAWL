import type { MechState } from '../types';
import { MECH_CONFIG, COLORS } from '../types';

type Pixel = [number, number, string];

function drawPixels(
  ctx: CanvasRenderingContext2D,
  pixels: Pixel[],
  baseX: number,
  baseY: number,
  scale: number,
  flip: boolean,
): void {
  for (const [px, py, color] of pixels) {
    ctx.fillStyle = color;
    const x = flip ? baseX - px * scale : baseX + px * scale;
    ctx.fillRect(x, baseY + py * scale, scale, scale);
  }
}

function rectPixels(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): Pixel[] {
  const pixels: Pixel[] = [];
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < h; j++) {
      pixels.push([x + i, y + j, color]);
    }
  }
  return pixels;
}

function outlinePixels(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): Pixel[] {
  const pixels: Pixel[] = [];
  for (let i = 0; i < w; i++) {
    pixels.push([x + i, y, color]);
    pixels.push([x + i, y + h - 1, color]);
  }
  for (let j = 0; j < h; j++) {
    pixels.push([x, y + j, color]);
    pixels.push([x + w - 1, y + j, color]);
  }
  return pixels;
}

function getMechColors(playerId: 'player1' | 'player2') {
  return COLORS[playerId];
}

export function drawMech(
  ctx: CanvasRenderingContext2D,
  mech: MechState,
): void {
  const colors = getMechColors(mech.id);
  const scale = 2;
  const flip = mech.facing === 'left';
  const baseX = Math.floor(mech.x);
  const baseY = Math.floor(mech.y);

  if (mech.invincibleTimer > 0 && Math.floor(mech.invincibleTimer / 2) % 2 === 0) {
    return;
  }

  const pixels = buildMechPixels(mech, colors);
  drawPixels(ctx, pixels, baseX, baseY, scale, flip);

  if (mech.state === 'defend') {
    drawShield(ctx, mech, colors);
  }

  if (mech.state === 'attack' && mech.animFrame === 1) {
    drawAttackEffect(ctx, mech, colors);
  }
}

function buildMechPixels(mech: MechState, colors: typeof COLORS.player1): Pixel[] {
  const pixels: Pixel[] = [];
  const { state, animFrame } = mech;

  const headY = 0;
  const bodyY = 8;
  const armY = 10;
  const legY = 24;

  pixels.push(...rectPixels(6, headY, 12, 8, colors.primary));
  pixels.push(...rectPixels(8, headY + 2, 3, 3, '#ffffff'));
  pixels.push(...rectPixels(13, headY + 2, 3, 3, '#ffffff'));
  pixels.push(...rectPixels(9, headY + 3, 1, 1, '#000000'));
  pixels.push(...rectPixels(14, headY + 3, 1, 1, '#000000'));
  pixels.push(...rectPixels(5, headY + 7, 14, 1, colors.dark));

  pixels.push(...rectPixels(4, bodyY, 16, 14, colors.primary));
  pixels.push(...rectPixels(6, bodyY + 2, 12, 2, colors.light));
  pixels.push(...rectPixels(8, bodyY + 6, 8, 4, colors.secondary));
  pixels.push(...rectPixels(10, bodyY + 7, 4, 2, colors.light));
  pixels.push(...rectPixels(4, bodyY + 13, 16, 1, colors.dark));

  let armOffsetX = 0;
  let armOffsetY = 0;
  if (state === 'walk') {
    armOffsetY = animFrame === 0 || animFrame === 2 ? 0 : 1;
  } else if (state === 'attack') {
    armOffsetX = animFrame === 1 ? 6 : (animFrame === 2 ? 2 : 0);
    armOffsetY = animFrame === 1 ? -2 : 0;
  }

  pixels.push(...rectPixels(0 + armOffsetX, armY + armOffsetY, 5, 10, colors.primary));
  pixels.push(...rectPixels(19 - armOffsetX, armY + armOffsetY, 5, 10, colors.primary));
  pixels.push(...rectPixels(0 + armOffsetX, armY + 9 + armOffsetY, 5, 2, colors.dark));
  pixels.push(...rectPixels(19 - armOffsetX, armY + 9 + armOffsetY, 5, 2, colors.dark));

  if (state === 'attack' && animFrame === 1) {
    pixels.push(...rectPixels(21, armY - 2, 10, 4, colors.light));
    pixels.push(...rectPixels(29, armY - 1, 4, 2, '#ffffff'));
  }

  let legLeftOffset = 0;
  let legRightOffset = 0;
  if (state === 'walk') {
    if (animFrame === 0) { legLeftOffset = -1; legRightOffset = 1; }
    else if (animFrame === 1) { legLeftOffset = 0; legRightOffset = 0; }
    else if (animFrame === 2) { legLeftOffset = 1; legRightOffset = -1; }
    else { legLeftOffset = 0; legRightOffset = 0; }
  } else if (state === 'idle') {
    legLeftOffset = animFrame === 0 ? 0 : 1;
    legRightOffset = animFrame === 0 ? 1 : 0;
  } else if (state === 'hurt') {
    legLeftOffset = animFrame === 0 ? 0 : -1;
    legRightOffset = animFrame === 0 ? 0 : 1;
  }

  pixels.push(...rectPixels(5 + legLeftOffset, legY, 5, 8, colors.primary));
  pixels.push(...rectPixels(14 - legRightOffset, legY, 5, 8, colors.primary));
  pixels.push(...rectPixels(4 + legLeftOffset, legY + 7, 7, 2, colors.dark));
  pixels.push(...rectPixels(13 - legRightOffset, legY + 7, 7, 2, colors.dark));

  if (state === 'defend') {
    pixels.push(...rectPixels(3, bodyY + 4, 2, 8, colors.light));
    pixels.push(...rectPixels(19, bodyY + 4, 2, 8, colors.light));
  }

  if (state === 'dead') {
    pixels.push(...rectPixels(8, headY + 3, 2, 1, '#000000'));
    pixels.push(...rectPixels(14, headY + 3, 2, 1, '#000000'));
  }

  return pixels;
}

function drawShield(
  ctx: CanvasRenderingContext2D,
  mech: MechState,
  colors: typeof COLORS.player1,
): void {
  const x = mech.x;
  const y = mech.y;
  const radius = MECH_CONFIG.height * 0.7;

  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = colors.light;
  ctx.beginPath();
  ctx.arc(x, y + MECH_CONFIG.height / 2, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y + MECH_CONFIG.height / 2, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = colors.light;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y + MECH_CONFIG.height / 2, radius - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawAttackEffect(
  ctx: CanvasRenderingContext2D,
  mech: MechState,
  colors: typeof COLORS.player1,
): void {
  const direction = mech.facing === 'right' ? 1 : -1;
  const startX = mech.x + direction * MECH_CONFIG.width / 2;
  const y = mech.y + MECH_CONFIG.height * 0.4;

  ctx.save();
  ctx.globalAlpha = 0.8;

  for (let i = 0; i < 5; i++) {
    const offsetX = i * 12 * direction;
    const size = 8 - i * 1.2;
    ctx.fillStyle = i % 2 === 0 ? colors.light : '#ffffff';
    ctx.fillRect(startX + offsetX - size / 2, y - size / 2, size, size);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawEffect(
  ctx: CanvasRenderingContext2D,
  effect: import('../types').Effect,
): void {
  const progress = 1 - effect.life / effect.maxLife;

  ctx.save();

  if (effect.type === 'hit') {
    const size = 20 + progress * 30;
    const alpha = 1 - progress;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, size, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ff6600';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, size * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + progress * 2;
      const len = size * 0.8;
      ctx.strokeStyle = i % 2 === 0 ? '#ffff00' : '#ff9900';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(effect.x + Math.cos(angle) * size * 0.3, effect.y + Math.sin(angle) * size * 0.3);
      ctx.lineTo(effect.x + Math.cos(angle) * len, effect.y + Math.sin(angle) * len);
      ctx.stroke();
    }
  } else if (effect.type === 'spark') {
    const alpha = 1 - progress;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + effect.id;
      const dist = progress * 25;
      const px = effect.x + Math.cos(angle) * dist;
      const py = effect.y + Math.sin(angle) * dist;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffff66';
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }
  }

  ctx.restore();
}
