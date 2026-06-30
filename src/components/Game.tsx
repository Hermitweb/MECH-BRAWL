import { useRef, useEffect } from 'react';
import { GameCanvas } from './GameCanvas';
import { GameHUD } from './GameHUD';
import { StartScreen } from './StartScreen';
import { GameOverScreen } from './GameOverScreen';
import { useGameStore } from '../store/gameStore';
import type { GameEngine } from '../game/GameEngine';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/types';

export function Game() {
  const engineRef = useRef<GameEngine | null>(null);
  const { phase } = useGameStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter') {
        if (phase === 'start') {
          engineRef.current?.startBattle();
        } else if (phase === 'gameover') {
          engineRef.current?.restart();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  const handleStart = () => {
    engineRef.current?.startBattle();
  };

  const handleRestart = () => {
    engineRef.current?.restart();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#05050f] p-4">
      <div
        className="relative"
        style={{
          width: GAME_WIDTH,
          height: GAME_HEIGHT,
        }}
      >
        <div
          className="absolute inset-0 border-4 border-cyan-500/30"
          style={{
            boxShadow: '0 0 30px rgba(0, 217, 255, 0.2), inset 0 0 30px rgba(0, 217, 255, 0.05)',
          }}
        />
        <div className="absolute -top-2 -left-2 w-4 h-4 border-t-4 border-l-4 border-cyan-400" />
        <div className="absolute -top-2 -right-2 w-4 h-4 border-t-4 border-r-4 border-cyan-400" />
        <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-4 border-l-4 border-cyan-400" />
        <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-4 border-r-4 border-cyan-400" />

        <GameCanvas engineRef={engineRef} />

        {phase === 'playing' && <GameHUD />}
        {phase === 'start' && <StartScreen onStart={handleStart} />}
        {phase === 'gameover' && <GameOverScreen onRestart={handleRestart} />}
      </div>
    </div>
  );
}
