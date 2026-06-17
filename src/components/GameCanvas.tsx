"use client";

import { useEffect, useRef } from "react";

type GameResult = {
  score: number;
  level: number;
  survivalTime: number;
  hp: number;
  result: "gameover";
};

type Props = {
  playerName: string;
  onGameOver: (result: GameResult) => void;
};

type CircleItem = {
  x: number;
  y: number;
  r: number;
};

type Enemy = CircleItem & {
  dx: number;
  dy: number;
};

export default function GameCanvas({ playerName, onGameOver }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const gameOverRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const ctx: CanvasRenderingContext2D = context;

    gameOverRef.current = false;

    const canvasWidth = 900;
    const canvasHeight = 560;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const keys: Record<string, boolean> = {};

    const player = {
      x: canvasWidth / 2,
      y: canvasHeight / 2,
      r: 22,
      speed: 4,
      angle: 0,
    };

    let hp = 100;
    let score = 0;
    let startTime = Date.now();
    let lastDamageTime = 0;

    const randomPosition = (radius: number) => ({
      x: Math.random() * (canvasWidth - radius * 2) + radius,
      y: Math.random() * (canvasHeight - radius * 2) + radius,
    });

    const energyBalls: CircleItem[] = Array.from({ length: 18 }, () => ({
      ...randomPosition(7),
      r: 7,
    }));

    const oils: CircleItem[] = Array.from({ length: 3 }, () => ({
      ...randomPosition(10),
      r: 10,
    }));

    const toolboxes: CircleItem[] = Array.from({ length: 3 }, () => ({
      ...randomPosition(11),
      r: 11,
    }));

    const enemies: Enemy[] = Array.from({ length: 6 }, () => ({
      ...randomPosition(18),
      r: 18,
      dx: Math.random() * 2.5 - 1.25,
      dy: Math.random() * 2.5 - 1.25,
    }));

    function getLevel(currentScore: number) {
      if (currentScore >= 600) return 4;
      if (currentScore >= 300) return 3;
      if (currentScore >= 100) return 2;
      return 1;
    }

    function distance(a: CircleItem, b: CircleItem) {
      return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    }

    function isColliding(a: CircleItem, b: CircleItem) {
      return distance(a, b) < a.r + b.r;
    }

    function drawGear(x: number, y: number, r: number, angle: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();

      const teeth = 12;
      for (let i = 0; i < teeth * 2; i++) {
        const currentRadius = i % 2 === 0 ? r + 7 : r;
        const theta = (Math.PI * 2 * i) / (teeth * 2);
        const px = Math.cos(theta) * currentRadius;
        const py = Math.sin(theta) * currentRadius;

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawCircle(item: CircleItem, color: string) {
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function drawToolbox(item: CircleItem) {
      ctx.fillStyle = "#f97316";
      ctx.fillRect(item.x - item.r, item.y - item.r, item.r * 2, item.r * 2);

      ctx.strokeStyle = "#fff7ed";
      ctx.lineWidth = 2;
      ctx.strokeRect(item.x - item.r, item.y - item.r, item.r * 2, item.r * 2);
    }

    function drawHud(level: number, survivalTime: number) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(0, 0, canvasWidth, 58);

      ctx.fillStyle = "#ffffff";
      ctx.font = "16px Arial";
      ctx.fillText(`玩家：${playerName}`, 20, 35);
      ctx.fillText(`HP：${hp}`, 180, 35);
      ctx.fillText(`分數：${score}`, 280, 35);
      ctx.fillText(`Lv.${level}`, 400, 35);
      ctx.fillText(`時間：${survivalTime} 秒`, 480, 35);

      ctx.fillStyle = "#22c55e";
      ctx.fillRect(20, 45, hp * 1.5, 6);

      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(20, 45, 150, 6);
    }

    function updatePlayer() {
      if (keys["w"] || keys["arrowup"]) player.y -= player.speed;
      if (keys["s"] || keys["arrowdown"]) player.y += player.speed;
      if (keys["a"] || keys["arrowleft"]) player.x -= player.speed;
      if (keys["d"] || keys["arrowright"]) player.x += player.speed;

      player.x = Math.max(player.r + 10, Math.min(canvasWidth - player.r - 10, player.x));
      player.y = Math.max(player.r + 10, Math.min(canvasHeight - player.r - 10, player.y));

      player.angle += 0.08;
    }

    function updateEnemies() {
      enemies.forEach((enemy) => {
        enemy.x += enemy.dx;
        enemy.y += enemy.dy;

        if (enemy.x < enemy.r || enemy.x > canvasWidth - enemy.r) enemy.dx *= -1;
        if (enemy.y < enemy.r + 58 || enemy.y > canvasHeight - enemy.r) enemy.dy *= -1;
      });
    }

    function handleItems() {
      energyBalls.forEach((ball) => {
        if (isColliding(player, ball)) {
          score += 10;
          const pos = randomPosition(ball.r);
          ball.x = pos.x;
          ball.y = pos.y;
        }
      });

      oils.forEach((oil) => {
        if (isColliding(player, oil)) {
          hp = Math.min(100, hp + 15);
          const pos = randomPosition(oil.r);
          oil.x = pos.x;
          oil.y = pos.y;
        }
      });

      toolboxes.forEach((box) => {
        if (isColliding(player, box)) {
          score += 30;
          const pos = randomPosition(box.r);
          box.x = pos.x;
          box.y = pos.y;
        }
      });

      enemies.forEach((enemy) => {
        const now = Date.now();

        if (isColliding(player, enemy) && now - lastDamageTime > 800) {
          hp -= 20;
          lastDamageTime = now;
        }
      });
    }

    function drawBackground() {
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.15)";
      ctx.lineWidth = 1;

      for (let x = 0; x < canvasWidth; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 58);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
      }

      for (let y = 58; y < canvasHeight; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }
    }

    function gameLoop() {
      if (gameOverRef.current) return;

      updatePlayer();
      updateEnemies();
      handleItems();

      const survivalTime = Math.floor((Date.now() - startTime) / 1000);
      const level = getLevel(score);

      player.r = 18 + level * 4;
      score += survivalTime > 0 && survivalTime % 10 === 0 ? 0 : 0;

      drawBackground();

      energyBalls.forEach((ball) => drawCircle(ball, "#facc15"));
      oils.forEach((oil) => drawCircle(oil, "#22c55e"));
      toolboxes.forEach((box) => drawToolbox(box));
      enemies.forEach((enemy) => drawCircle(enemy, "#ef4444"));

      drawGear(player.x, player.y, player.r, player.angle);
      drawHud(level, survivalTime);

      if (hp <= 0) {
        gameOverRef.current = true;

        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }

        onGameOver({
          score,
          level,
          survivalTime,
          hp: 0,
          result: "gameover",
        });

        return;
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    gameLoop();

    return () => {
      gameOverRef.current = true;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [playerName, onGameOver]);

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-xl">
      <p className="mb-3 text-sm text-slate-300">
        操作方式：WASD 或方向鍵移動。黃色能量球加分，綠色潤滑油回血，橘色工具箱加分，紅色故障齒輪會扣血。
      </p>

      <canvas
        ref={canvasRef}
        className="w-full rounded-xl border border-slate-700 bg-slate-950"
      />
    </div>
  );
}