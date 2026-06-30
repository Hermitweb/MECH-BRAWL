import type { GameState, Effect } from './types';
import { GAME_WIDTH, GAME_HEIGHT } from './types';
import { InputManager } from './InputManager';
import { createMech, updateMech, checkAttack, applyDamage, createEffect, updateEffects } from './entities/Mech';
import { BattleScene } from './scene/BattleScene';
import { drawMech, drawEffect } from './sprites/mechSprites';

export type GamePhaseChangeCallback = (phase: GameState['phase'], winner?: GameState['winner']) => void;
export type GameStateUpdateCallback = (state: GameState) => void;

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private inputManager: InputManager;
  private scene: BattleScene;
  private state: GameState;

  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private running: boolean = false;

  private onPhaseChange: GamePhaseChangeCallback | null = null;
  private onStateUpdate: GameStateUpdateCallback | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    this.inputManager = new InputManager();
    this.scene = new BattleScene();
    this.state = this.createInitialState();
  }

  private createInitialState(): GameState {
    return {
      phase: 'start',
      winner: null,
      player1: createMech('player1', 250),
      player2: createMech('player2', 710),
      time: 0,
      effects: [],
    };
  }

  public setPhaseChangeCallback(callback: GamePhaseChangeCallback): void {
    this.onPhaseChange = callback;
  }

  public setStateUpdateCallback(callback: GameStateUpdateCallback): void {
    this.onStateUpdate = callback;
  }

  public start(): void {
    if (this.running) return;

    this.state = this.createInitialState();
    this.inputManager.attach();
    this.inputManager.reset();
    this.running = true;
    this.lastTime = performance.now();

    this.setPhase('start');
    this.gameLoop();
  }

  public startBattle(): void {
    this.state = this.createInitialState();
    this.state.phase = 'playing';
    this.inputManager.reset();
    this.setPhase('playing');
  }

  public stop(): void {
    this.running = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.inputManager.detach();
  }

  public getState(): GameState {
    return this.state;
  }

  private setPhase(phase: GameState['phase'], winner?: GameState['winner']): void {
    this.state.phase = phase;
    if (winner !== undefined) {
      this.state.winner = winner;
    }
    if (this.onPhaseChange) {
      this.onPhaseChange(phase, this.state.winner);
    }
  }

  private gameLoop = (): void => {
    if (!this.running) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    if (this.onStateUpdate) {
      this.onStateUpdate(this.state);
    }

    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  private update(deltaTime: number): void {
    this.scene.update(deltaTime);

    if (this.state.phase !== 'playing') {
      return;
    }

    this.state.time += deltaTime;

    const p1Result = updateMech(
      this.state.player1,
      this.inputManager.player1Input,
      this.state.player2,
      deltaTime,
    );
    this.state.player1 = p1Result.mech;

    const p2Result = updateMech(
      this.state.player2,
      this.inputManager.player2Input,
      this.state.player1,
      deltaTime,
    );
    this.state.player2 = p2Result.mech;

    const p1Attack = checkAttack(this.state.player1, this.state.player2);
    if (p1Attack.hit) {
      this.state.player2 = applyDamage(this.state.player2, p1Attack.damage);
      this.state.effects.push(createEffect('hit', p1Attack.hitX, p1Attack.hitY, 20));
      this.state.effects.push(createEffect('spark', p1Attack.hitX, p1Attack.hitY, 15));
    }

    const p2Attack = checkAttack(this.state.player2, this.state.player1);
    if (p2Attack.hit) {
      this.state.player1 = applyDamage(this.state.player1, p2Attack.damage);
      this.state.effects.push(createEffect('hit', p2Attack.hitX, p2Attack.hitY, 20));
      this.state.effects.push(createEffect('spark', p2Attack.hitX, p2Attack.hitY, 15));
    }

    this.state.effects = updateEffects(this.state.effects);

    if (this.state.player1.health <= 0) {
      this.setPhase('gameover', 'player2');
    } else if (this.state.player2.health <= 0) {
      this.setPhase('gameover', 'player1');
    }
  }

  private render(): void {
    const ctx = this.ctx;

    ctx.imageSmoothingEnabled = false;

    this.scene.draw(ctx);

    if (this.state.phase === 'playing' || this.state.phase === 'gameover') {
      drawMech(ctx, this.state.player1);
      drawMech(ctx, this.state.player2);

      for (const effect of this.state.effects) {
        drawEffect(ctx, effect);
      }
    }
  }

  public restart(): void {
    this.state = this.createInitialState();
    this.inputManager.reset();
    this.setPhase('start');
  }
}
