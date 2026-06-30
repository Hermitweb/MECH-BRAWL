interface StartScreenProps {
  onStart: () => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="text-center mb-8">
        <h1
          className="text-5xl font-bold mb-2 tracking-widest"
          style={{
            fontFamily: 'monospace',
            color: '#00d9ff',
            textShadow: '0 0 20px #00d9ff, 0 0 40px #00d9ff, 3px 3px 0 #ff6b35',
            animation: 'titleGlow 2s ease-in-out infinite',
          }}
        >
          MECH BRAWL
        </h1>
        <p className="text-gray-400 font-mono text-sm tracking-widest">
          像素机甲对战
        </p>
      </div>

      <div className="flex gap-12 mb-10">
        <div className="text-center">
          <div className="text-cyan-400 font-mono text-lg mb-3 tracking-wider">
            玩家 1
          </div>
          <div className="bg-gray-900/80 border-2 border-cyan-600 p-4 space-y-2">
            <KeyRow label="移动" keys={['W', 'A', 'S', 'D']} color="cyan" />
            <KeyRow label="攻击" keys={['F']} color="cyan" />
            <KeyRow label="防御" keys={['G']} color="cyan" />
          </div>
        </div>

        <div className="flex items-center">
          <span className="text-gray-500 font-mono text-2xl">VS</span>
        </div>

        <div className="text-center">
          <div className="text-orange-400 font-mono text-lg mb-3 tracking-wider">
            玩家 2
          </div>
          <div className="bg-gray-900/80 border-2 border-orange-600 p-4 space-y-2">
            <KeyRow label="移动" keys={['↑', '←', '↓', '→']} color="orange" />
            <KeyRow label="攻击" keys={['K']} color="orange" />
            <KeyRow label="防御" keys={['L']} color="orange" />
          </div>
        </div>
      </div>

      <button
        onClick={onStart}
        className="relative group px-12 py-4 bg-transparent border-4 border-cyan-400 
                   hover:border-cyan-300 transition-all duration-200
                   hover:scale-105 active:scale-95"
        style={{
          boxShadow: '0 0 15px rgba(0, 217, 255, 0.5), inset 0 0 15px rgba(0, 217, 255, 0.1)',
        }}
      >
        <span
          className="font-mono text-xl tracking-widest text-cyan-400 group-hover:text-cyan-300"
          style={{
            textShadow: '0 0 10px rgba(0, 217, 255, 0.8)',
          }}
        >
          开始战斗
        </span>
        <div
          className="absolute -bottom-1 -right-1 w-3 h-3 border-b-4 border-r-4 border-cyan-400"
        />
        <div
          className="absolute -top-1 -left-1 w-3 h-3 border-t-4 border-l-4 border-cyan-400"
        />
      </button>

      <p className="mt-8 text-gray-500 font-mono text-xs tracking-wider">
        按 ENTER 键也可以开始游戏
      </p>

      <style>{`
        @keyframes titleGlow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}

function KeyRow({
  label,
  keys,
  color,
}: {
  label: string;
  keys: string[];
  color: 'cyan' | 'orange';
}) {
  const borderColor = color === 'cyan' ? 'border-cyan-500' : 'border-orange-500';
  const textColor = color === 'cyan' ? 'text-cyan-300' : 'text-orange-300';
  const bgColor = color === 'cyan' ? 'bg-cyan-900/30' : 'bg-orange-900/30';

  return (
    <div className="flex items-center gap-3">
      <span className={`font-mono text-xs ${textColor} w-12`}>{label}</span>
      <div className="flex gap-1">
        {keys.map((key) => (
          <span
            key={key}
            className={`w-7 h-7 flex items-center justify-center
                       border-2 ${borderColor} ${bgColor} ${textColor}
                       font-mono text-xs`}
          >
            {key}
          </span>
        ))}
      </div>
    </div>
  );
}
