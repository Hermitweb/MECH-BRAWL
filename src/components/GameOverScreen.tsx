import { useGameStore } from '../store/gameStore';
import { COLORS } from '../game/types';

interface GameOverScreenProps {
  onRestart: () => void;
}

export function GameOverScreen({ onRestart }: GameOverScreenProps) {
  const { winner } = useGameStore();

  const isPlayer1 = winner === 'player1';
  const winnerColor = isPlayer1 ? COLORS.player1 : COLORS.player2;
  const winnerName = isPlayer1 ? '玩家 1' : '玩家 2';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
      <div
        className="text-center mb-4"
        style={{
          animation: 'fadeInUp 0.5s ease-out',
        }}
      >
        <p className="text-gray-400 font-mono text-sm tracking-widest mb-2">
          GAME OVER
        </p>
        <h2
          className="text-4xl font-bold tracking-wider mb-1"
          style={{
            fontFamily: 'monospace',
            color: winnerColor.primary,
            textShadow: `0 0 20px ${winnerColor.primary}, 0 0 40px ${winnerColor.primary}`,
          }}
        >
          {winnerName} 胜利!
        </h2>
        <p
          className="font-mono text-lg tracking-widest"
          style={{
            color: winnerColor.light,
          }}
        >
          {isPlayer1 ? 'PLAYER 1' : 'PLAYER 2'} WINS
        </p>
      </div>

      <div
        className="w-32 h-1 mb-8"
        style={{
          backgroundColor: winnerColor.primary,
          boxShadow: `0 0 10px ${winnerColor.primary}`,
          animation: 'expandLine 0.8s ease-out',
        }}
      />

      <button
        onClick={onRestart}
        className="relative group px-10 py-3 bg-transparent border-4 transition-all duration-200
                   hover:scale-105 active:scale-95"
        style={{
          borderColor: winnerColor.primary,
          boxShadow: `0 0 15px ${winnerColor.primary}80, inset 0 0 15px ${winnerColor.primary}20`,
          animation: 'fadeIn 1s ease-out 0.5s both',
        }}
      >
        <span
          className="font-mono text-lg tracking-widest"
          style={{
            color: winnerColor.primary,
            textShadow: `0 0 10px ${winnerColor.primary}80`,
          }}
        >
          再来一局
        </span>
        <div
          className="absolute -bottom-1 -right-1 w-3 h-3"
          style={{
            borderBottom: `4px solid ${winnerColor.primary}`,
            borderRight: `4px solid ${winnerColor.primary}`,
          }}
        />
        <div
          className="absolute -top-1 -left-1 w-3 h-3"
          style={{
            borderTop: `4px solid ${winnerColor.primary}`,
            borderLeft: `4px solid ${winnerColor.primary}`,
          }}
        />
      </button>

      <p className="mt-6 text-gray-500 font-mono text-xs tracking-wider">
        按 ENTER 键重新开始
      </p>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes expandLine {
          from {
            width: 0;
            opacity: 0;
          }
          to {
            width: 8rem;
            opacity: 1;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
