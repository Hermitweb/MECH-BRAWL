import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, COLORS } from '../types';

interface Star {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  phase: number;
}

interface Building {
  x: number;
  width: number;
  height: number;
  color: string;
  windows: { x: number; y: number; lit: boolean }[];
}

export class BattleScene {
  private stars: Star[] = [];
  private buildings: Building[] = [];
  private time: number = 0;

  constructor() {
    this.generateStars();
    this.generateBuildings();
  }

  private generateStars(): void {
    for (let i = 0; i < 80; i++) {
      this.stars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * (GROUND_Y - 100),
        size: Math.random() < 0.8 ? 1 : 2,
        twinkleSpeed: 0.02 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private generateBuildings(): void {
    const buildingColors = ['#0d0d1a', '#15152a', '#1a1a30', '#0f0f20'];
    let x = -20;

    while (x < GAME_WIDTH + 20) {
      const width = 40 + Math.floor(Math.random() * 60);
      const height = 80 + Math.floor(Math.random() * 150);
      const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];

      const windows: { x: number; y: number; lit: boolean }[] = [];
      const cols = Math.floor(width / 12);
      const rows = Math.floor(height / 16);
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          if (Math.random() < 0.5) {
            windows.push({
              x: 6 + cx * 12,
              y: 10 + cy * 16,
              lit: Math.random() < 0.6,
            });
          }
        }
      }

      this.buildings.push({ x, width, height, color, windows });
      x += width + 2 + Math.floor(Math.random() * 8);
    }
  }

  public update(deltaTime: number): void {
    this.time += deltaTime * 0.001;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    this.drawBackground(ctx);
    this.drawStars(ctx);
    this.drawBuildings(ctx);
    this.drawGround(ctx);
    this.drawGrid(ctx);
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    gradient.addColorStop(0, '#050510');
    gradient.addColorStop(0.5, '#0a0a20');
    gradient.addColorStop(1, '#151535');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);
  }

  private drawStars(ctx: CanvasRenderingContext2D): void {
    for (const star of this.stars) {
      const brightness = 0.4 + 0.6 * Math.abs(Math.sin(this.time * star.twinkleSpeed + star.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.fillRect(Math.floor(star.x), Math.floor(star.y), star.size, star.size);
    }
  }

  private drawBuildings(ctx: CanvasRenderingContext2D): void {
    for (const building of this.buildings) {
      const y = GROUND_Y - building.height;

      ctx.fillStyle = building.color;
      ctx.fillRect(building.x, y, building.width, building.height);

      ctx.fillStyle = '#000000';
      ctx.fillRect(building.x, y, 2, building.height);
      ctx.fillRect(building.x + building.width - 2, y, 2, building.height);

      for (const win of building.windows) {
        if (win.lit) {
          ctx.fillStyle = '#ffee88';
        } else {
          ctx.fillStyle = '#222244';
        }
        ctx.fillRect(building.x + win.x, y + win.y, 5, 7);
      }

      ctx.fillStyle = '#ff3366';
      const blinkOn = Math.sin(this.time * 3 + building.x * 0.1) > 0;
      if (blinkOn) {
        ctx.fillRect(building.x + building.width / 2 - 1, y - 4, 2, 4);
      }
    }
  }

  private drawGround(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createLinearGradient(0, GROUND_Y, 0, GAME_HEIGHT);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#0d0d1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

    ctx.fillStyle = '#2a2a4e';
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 2);

    ctx.fillStyle = '#3a3a5e';
    ctx.fillRect(0, GROUND_Y + 2, GAME_WIDTH, 1);
  }

  private drawGrid(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = 'rgba(100, 100, 200, 0.15)';
    ctx.lineWidth = 1;

    const horizonY = GROUND_Y + 2;
    const vpX = GAME_WIDTH / 2;

    for (let i = -10; i <= 10; i++) {
      const x = vpX + i * 80;
      ctx.beginPath();
      ctx.moveTo(vpX, horizonY - 60);
      ctx.lineTo(x, GROUND_Y + 90);
      ctx.stroke();
    }

    for (let i = 0; i < 8; i++) {
      const y = horizonY + i * 12;
      const width = (i + 1) * 120;
      ctx.beginPath();
      ctx.moveTo(vpX - width, y);
      ctx.lineTo(vpX + width, y);
      ctx.stroke();
    }
  }
}
