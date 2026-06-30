import type { MechState, InputState, PlayerId, Facing, Effect } from '../types';
import { MECH_CONFIG, GAME_WIDTH, GROUND_Y } from '../types';

let effectIdCounter = 0;

export function createMech(id: PlayerId, x: number): MechState {
  return {
    id,
    x,
    y: GROUND_Y - MECH_CONFIG.height,
    velocityX: 0,
    velocityY: 0,
    health: MECH_CONFIG.maxHealth,
    maxHealth: MECH_CONFIG.maxHealth,
    energy: MECH_CONFIG.maxEnergy,
    maxEnergy: MECH_CONFIG.maxEnergy,
    facing: id === 'player1' ? 'right' : 'left',
    state: 'idle',
    attackCooldown: 0,
    invincibleTimer: 0,
    animFrame: 0,
    animTimer: 0,
    isOnGround: true,
  };
}

export function updateMech(
  mech: MechState,
  input: InputState,
  opponent: MechState,
  deltaTime: number,
): { mech: MechState; newEffects: Effect[] } {
  const newEffects: Effect[] = [];
  let m = { ...mech };

  const dt = Math.min(deltaTime, 32) / 16.67;

  if (m.state === 'dead') {
    m = updateAnimation(m);
    return { mech: m, newEffects };
  }

  if (m.attackCooldown > 0) {
    m.attackCooldown -= dt;
    if (m.attackCooldown < 0) m.attackCooldown = 0;
  }

  if (m.invincibleTimer > 0) {
    m.invincibleTimer -= dt;
    if (m.invincibleTimer < 0) m.invincibleTimer = 0;
  }

  const isDefending = input.defend && m.energy > 0 && m.state !== 'attack' && m.state !== 'hurt';
  const canAct = m.state !== 'hurt' && m.state !== 'attack';

  if (isDefending) {
    m.state = 'defend';
    m.energy -= MECH_CONFIG.defendEnergyCost * dt;
    if (m.energy < 0) m.energy = 0;
    m.velocityX = 0;
  } else if (m.state === 'defend' && !isDefending) {
    m.state = 'idle';
  }

  if (m.state !== 'defend' && m.state !== 'attack' && m.state !== 'hurt') {
    m.energy += MECH_CONFIG.energyRegen * dt;
    if (m.energy > m.maxEnergy) m.energy = m.maxEnergy;
  }

  if (canAct && !isDefending) {
    let moving = false;

    if (input.left) {
      m.velocityX = -MECH_CONFIG.moveSpeed;
      m.facing = 'left';
      moving = true;
    } else if (input.right) {
      m.velocityX = MECH_CONFIG.moveSpeed;
      m.facing = 'right';
      moving = true;
    } else {
      m.velocityX *= 0.7;
      if (Math.abs(m.velocityX) < 0.1) m.velocityX = 0;
    }

    if (input.up && m.isOnGround) {
      m.velocityY = MECH_CONFIG.jumpForce;
      m.isOnGround = false;
    }

    if (input.attack && m.attackCooldown <= 0) {
      m.state = 'attack';
      m.attackCooldown = MECH_CONFIG.attackCooldown;
      m.animFrame = 0;
      m.animTimer = 0;
      m.velocityX = 0;
    } else if (moving && m.isOnGround) {
      m.state = 'walk';
    } else if (!m.isOnGround) {
      m.state = 'walk';
    } else {
      m.state = 'idle';
    }
  }

  m.velocityY += MECH_CONFIG.gravity * dt;

  m.x += m.velocityX * dt;
  m.y += m.velocityY * dt;

  const halfWidth = MECH_CONFIG.width / 2;
  if (m.x - halfWidth < 20) m.x = 20 + halfWidth;
  if (m.x + halfWidth > GAME_WIDTH - 20) m.x = GAME_WIDTH - 20 - halfWidth;

  if (m.y >= GROUND_Y - MECH_CONFIG.height) {
    m.y = GROUND_Y - MECH_CONFIG.height;
    m.velocityY = 0;
    m.isOnGround = true;
  }

  const dx = opponent.x - m.x;
  if (Math.abs(dx) < MECH_CONFIG.width * 0.9) {
    const pushBack = (MECH_CONFIG.width * 0.9 - Math.abs(dx)) / 2;
    if (dx > 0) {
      m.x -= pushBack;
    } else {
      m.x += pushBack;
    }
  }

  m = updateAnimation(m);

  return { mech: m, newEffects };
}

function updateAnimation(mech: MechState): MechState {
  const m = { ...mech };
  m.animTimer += 1;

  const frameDurations: Record<string, number> = {
    idle: 20,
    walk: 6,
    attack: 4,
    defend: 15,
    hurt: 5,
    dead: 30,
  };

  const frameCounts: Record<string, number> = {
    idle: 2,
    walk: 4,
    attack: 3,
    defend: 2,
    hurt: 2,
    dead: 1,
  };

  const dur = frameDurations[m.state] || 10;
  const count = frameCounts[m.state] || 1;

  if (m.animTimer >= dur) {
    m.animTimer = 0;
    m.animFrame = (m.animFrame + 1) % count;

    if (m.state === 'attack' && m.animFrame === 0) {
      m.state = 'idle';
    }
  }

  return m;
}

export function checkAttack(
  attacker: MechState,
  defender: MechState,
): { hit: boolean; damage: number; hitX: number; hitY: number } {
  if (attacker.state !== 'attack') {
    return { hit: false, damage: 0, hitX: 0, hitY: 0 };
  }

  if (attacker.animFrame !== 1) {
    return { hit: false, damage: 0, hitX: 0, hitY: 0 };
  }

  if (defender.invincibleTimer > 0 || defender.state === 'dead') {
    return { hit: false, damage: 0, hitX: 0, hitY: 0 };
  }

  const attackX = attacker.facing === 'right'
    ? attacker.x + MECH_CONFIG.width / 2
    : attacker.x - MECH_CONFIG.width / 2;

  const dx = defender.x - attackX;
  const dy = defender.y + MECH_CONFIG.height / 2 - (attacker.y + MECH_CONFIG.height / 2);

  const inRange = attacker.facing === 'right'
    ? dx > 0 && dx < MECH_CONFIG.attackRange
    : dx < 0 && dx > -MECH_CONFIG.attackRange;

  const inHeight = Math.abs(dy) < MECH_CONFIG.height * 0.7;

  if (inRange && inHeight) {
    let damage: number = MECH_CONFIG.attackDamage;
    if (defender.state === 'defend') {
      damage = Math.floor(damage * (1 - MECH_CONFIG.defendDamageReduction));
    }
    return {
      hit: true,
      damage,
      hitX: defender.x,
      hitY: defender.y + MECH_CONFIG.height / 2,
    };
  }

  return { hit: false, damage: 0, hitX: 0, hitY: 0 };
}

export function applyDamage(mech: MechState, damage: number): MechState {
  const m = { ...mech };
  m.health -= damage;
  m.invincibleTimer = MECH_CONFIG.invincibleFrames;

  if (m.health <= 0) {
    m.health = 0;
    m.state = 'dead';
    m.animFrame = 0;
    m.animTimer = 0;
  } else if (m.state !== 'defend') {
    m.state = 'hurt';
    m.animFrame = 0;
    m.animTimer = 0;
  }

  return m;
}

export function createEffect(
  type: Effect['type'],
  x: number,
  y: number,
  maxLife: number,
): Effect {
  return {
    id: effectIdCounter++,
    type,
    x,
    y,
    life: maxLife,
    maxLife,
  };
}

export function updateEffects(effects: Effect[]): Effect[] {
  return effects
    .map((e) => ({ ...e, life: e.life - 1 }))
    .filter((e) => e.life > 0);
}
