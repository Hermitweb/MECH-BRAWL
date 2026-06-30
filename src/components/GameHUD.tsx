import { useGameStore } from '../store/gameStore';
import { MECH_CONFIG, COLORS } from '../game/types';

export function GameHUD() {
  const { player1Health, player2Health, player1Energy, player2Energy } = useGameStore();

  const p1HealthPct = (player1Health / MECH_CONFIG.maxHealth) * 100;
  const p2HealthPct = (player2Health / MECH_CONFIG.maxHealth) * 100;
  const p1EnergyPct = (player1Energy / MECH_CONFIG.maxEnergy) * 100;
  const p2EnergyPct = (player2Energy / MECH_CONFIG.maxEnergy) * 100;

  const isLowP1 = p1HealthPct < 30;
  const isLowP2 = p2HealthPct < 30;

  return (
    <div className="absolute top-0 left-0 w-full px-6 pt-4 pointer-events-none">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className="text-cyan-400 font-mono text-sm tracking-wider mb-1">
            P1
          </div>
          <div className="relative w-64 h-6 border-2 border-cyan-500 bg-gray-900">
            <div
              className={`h-full transition-all duration-150 ${isLowP1 ? 'animate-pulse' : ''}`}
              style={{
                width: `${p1HealthPct}%`,
                backgroundColor: isLowP1 ? '#ef4444' : COLORS.player1.primary,
                boxShadow: `0 0 8px ${isLowP1 ? '#ef4444' : COLORS.player1.primary}`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-mono text-xs drop-shadow-lg">
                {Math.ceil(player1Health)} / {MECH_CONFIG.maxHealth}
              </span>
            </div>
          </div>
          <div className="relative w-48 h-3 border border-cyan-700 bg-gray-900">
            <div
              className="h-full transition-all duration-100"
              style={{
                width: `${p1EnergyPct}%`,
                backgroundColor: '#22d3ee',
                boxShadow: '0 0 4px #22d3ee',
              }}
            />
          </div>
          <div className="text-cyan-600 font-mono text-[10px] mt-0.5">
            ENERGY
          </div>
        </div>

        <div className="text-center">
          <div className="text-gray-400 font-mono text-xs tracking-widest">
            VS
          </div>
        </div>

        <div className="flex flex-col gap-1 items-end">
          <div className="text-orange-400 font-mono text-sm tracking-wider mb-1 text-right">
            P2
          </div>
          <div className="relative w-64 h-6 border-2 border-orange-500 bg-gray-900">
            <div
              className={`h-full transition-all duration-150 float-right ${isLowP2 ? 'animate-pulse' : ''}`}
              style={{
                width: `${p2HealthPct}%`,
                backgroundColor: isLowP2 ? '#ef4444' : COLORS.player2.primary,
                boxShadow: `0 0 8px ${isLowP2 ? '#ef4444' : COLORS.player2.primary}`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-mono text-xs drop-shadow-lg">
                {Math.ceil(player2Health)} / {MECH_CONFIG.maxHealth}
              </span>
            </div>
          </div>
          <div className="relative w-48 h-3 border border-orange-700 bg-gray-900">
            <div
              className="h-full transition-all duration-100 float-right"
              style={{
                width: `${p2EnergyPct}%`,
                backgroundColor: '#fb923c',
                boxShadow: '0 0 4px #fb923c',
              }}
            />
          </div>
          <div className="text-orange-600 font-mono text-[10px] mt-0.5 text-right">
            ENERGY
          </div>
        </div>
      </div>
    </div>
  );
}
