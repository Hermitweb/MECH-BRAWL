import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { useGameStore } from '../store/gameStore';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/types';

interface GameCanvasProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
}

export function GameCanvas({ engineRef }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { updateFromEngine, setPhase } = useGameStore();

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    const engine = new GameEngine(canvas);
    engineRef.current = engine;

    engine.setPhaseChangeCallback((phase, winner) => {
      setPhase(phase, winner ?? null);
    });

    engine.setStateUpdateCallback((state) => {
      updateFromEngine(state);
    });

    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [engineRef, setPhase, updateFromEngine]);

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        imageRendering: 'pixelated',
      }}
    />
  );
}
