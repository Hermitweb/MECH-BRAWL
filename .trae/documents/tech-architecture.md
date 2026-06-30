## 1. 架构设计

```mermaid
graph TB
    A["React 应用层"] --> B["游戏主组件 (Game.tsx)"]
    B --> C["Canvas 渲染引擎"]
    B --> D["游戏状态管理 (Zustand)"]
    B --> E["输入控制系统"]
    C --> F["精灵渲染器"]
    C --> G["动画系统"]
    D --> H["机甲状态"]
    D --> I["游戏流程状态"]
    E --> J["键盘事件监听"]
```

## 2. 技术描述

- 前端：React@18 + TypeScript + Vite
- 样式：TailwindCSS@3
- 状态管理：Zustand
- 游戏渲染：HTML5 Canvas 2D
- 像素风格：通过 Canvas 像素化渲染 + 自定义像素精灵绘制

## 3. 核心模块

### 3.1 游戏引擎模块

| 模块 | 文件 | 职责 |
|------|------|------|
| 游戏主循环 | `src/game/GameEngine.ts` | requestAnimationFrame 驱动，更新 + 渲染 |
| 输入系统 | `src/game/InputManager.ts` | 键盘状态管理，按键映射 |
| 物理系统 | `src/game/physics.ts` | 碰撞检测、位置更新、边界限制 |

### 3.2 游戏实体模块

| 模块 | 文件 | 职责 |
|------|------|------|
| 机甲实体 | `src/game/entities/Mech.ts` | 机甲状态、行为、属性 |
| 精灵渲染 | `src/game/sprites/mechSprites.ts` | 像素机甲各帧绘制函数 |
| 场景 | `src/game/scene/BattleScene.ts` | 背景、地面、装饰元素绘制 |

### 3.3 UI 组件模块

| 组件 | 文件 | 职责 |
|------|------|------|
| 开始界面 | `src/components/StartScreen.tsx` | 标题、操作说明、开始按钮 |
| 游戏画布 | `src/components/GameCanvas.tsx` | Canvas 容器，引擎绑定 |
| HUD界面 | `src/components/GameHUD.tsx` | 血条、能量条、玩家标识 |
| 结算界面 | `src/components/GameOverScreen.tsx` | 胜负展示、重玩按钮 |

### 3.4 状态管理

| Store | 文件 | 状态 |
|-------|------|------|
| 游戏状态 | `src/store/gameStore.ts` | 游戏阶段、玩家数据、胜负结果 |

## 4. 游戏核心数据结构

```typescript
interface MechState {
  id: 'player1' | 'player2';
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  facing: 'left' | 'right';
  state: 'idle' | 'walk' | 'attack' | 'defend' | 'hurt' | 'dead';
  attackCooldown: number;
  defendCooldown: number;
  invincibleTimer: number;
  animFrame: number;
  animTimer: number;
}

interface GameState {
  phase: 'start' | 'playing' | 'gameover';
  winner: 'player1' | 'player2' | null;
  player1: MechState;
  player2: MechState;
  time: number;
}
```

## 5. 核心玩法参数

| 参数 | 值 | 说明 |
|------|-----|------|
| 最大血量 | 100 | 双方初始血量 |
| 最大能量 | 100 | 防御消耗能量 |
| 移动速度 | 3.5 | 水平移动速度（像素/帧） |
| 跳跃力 | -12 | 跳跃初速度 |
| 重力 | 0.6 | 重力加速度 |
| 攻击伤害 | 15 | 每次攻击伤害 |
| 攻击距离 | 60 | 攻击有效范围 |
| 攻击冷却 | 25 | 攻击冷却帧数（约0.4秒） |
| 防御消耗 | 0.8 | 防御每帧消耗能量 |
| 能量恢复 | 0.3 | 非防御状态每帧恢复能量 |
| 无敌时间 | 15 | 受击后无敌帧数 |
| 防御减伤 | 80% | 防御状态下伤害减免 |
