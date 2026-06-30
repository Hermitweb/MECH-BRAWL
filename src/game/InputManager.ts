import type { InputState } from './types';

export class InputManager {
  private player1Keys: Record<string, keyof InputState> = {
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
    KeyF: 'attack',
    KeyG: 'defend',
  };

  private player2Keys: Record<string, keyof InputState> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    KeyK: 'attack',
    KeyL: 'defend',
  };

  public player1Input: InputState = this.createEmptyInput();
  public player2Input: InputState = this.createEmptyInput();

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;

  constructor() {
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
  }

  private createEmptyInput(): InputState {
    return {
      left: false,
      right: false,
      up: false,
      down: false,
      attack: false,
      defend: false,
    };
  }

  public attach(): void {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
  }

  public detach(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const p1Action = this.player1Keys[e.code];
    if (p1Action) {
      e.preventDefault();
      this.player1Input[p1Action] = true;
      return;
    }

    const p2Action = this.player2Keys[e.code];
    if (p2Action) {
      e.preventDefault();
      this.player2Input[p2Action] = true;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    const p1Action = this.player1Keys[e.code];
    if (p1Action) {
      e.preventDefault();
      this.player1Input[p1Action] = false;
      return;
    }

    const p2Action = this.player2Keys[e.code];
    if (p2Action) {
      e.preventDefault();
      this.player2Input[p2Action] = false;
    }
  }

  public reset(): void {
    this.player1Input = this.createEmptyInput();
    this.player2Input = this.createEmptyInput();
  }
}
