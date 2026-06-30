import { create } from 'zustand';
import type { GameState, PlayerId, GamePhase } from '../game/types';
import { MECH_CONFIG } from '../game/types';

interface GameStoreState {
  phase: GamePhase;
  winner: PlayerId | null;
  player1Health: number;
  player2Health: number;
  player1Energy: number;
  player2Energy: number;
  setPhase: (phase: GamePhase, winner?: PlayerId | null) => void;
  updateFromEngine: (state: GameState) => void;
  reset: () => void;
}

const initialState = {
  phase: 'start' as GamePhase,
  winner: null as PlayerId | null,
  player1Health: MECH_CONFIG.maxHealth,
  player2Health: MECH_CONFIG.maxHealth,
  player1Energy: MECH_CONFIG.maxEnergy,
  player2Energy: MECH_CONFIG.maxEnergy,
};

export const useGameStore = create<GameStoreState>((set) => ({
  ...initialState,

  setPhase: (phase, winner = null) =>
    set((state) => ({
      ...state,
      phase,
      winner,
    })),

  updateFromEngine: (engineState) =>
    set({
      phase: engineState.phase,
      winner: engineState.winner,
      player1Health: engineState.player1.health,
      player2Health: engineState.player2.health,
      player1Energy: engineState.player1.energy,
      player2Energy: engineState.player2.energy,
    }),

  reset: () => set(initialState),
}));
