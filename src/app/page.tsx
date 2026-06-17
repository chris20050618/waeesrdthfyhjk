"use client";

import { useCallback, useState } from "react";
import GameCanvas from "../components/GameCanvas";

type GameResult = {
  score: number;
  level: number;
  survivalTime: number;
  hp: number;
  result: "gameover";
};

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  const handleGameOver = useCallback((result: GameResult) => {
    setGameResult(result);
    setIsPlaying(false);
  }, []);

  function startGame() {
    if (!playerName.trim()) {
      alert("請先輸入玩家名稱");
      return;
    }

    setGameResult(null);
    setIsPlaying(true);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <p className="mb-2 text-sm font-semibold text-sky-300">
            Next.js + Railway Cloud Game
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Gear.io 雲端齒輪能量競技
          </h1>

          <p className="max-w-3xl text-slate-300">
            玩家控制齒輪在工廠地圖中收集能量球、潤滑油與工具箱，並避開故障齒輪。遊戲結束後可將分數上傳到 Railway PostgreSQL 雲端排行榜。
          </p>
        </div>

        {!isPlaying && !gameResult && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <label className="mb-2 block text-sm text-slate-300">
              玩家名稱
            </label>

            <input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="例如：student01"
              className="mb-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-400"
            />

            <button
              onClick={startGame}
              className="rounded-xl bg-sky-500 px-6 py-3 font-bold text-white hover:bg-sky-400"
            >
              開始遊戲
            </button>
          </div>
        )}

        {isPlaying && (
          <GameCanvas playerName={playerName} onGameOver={handleGameOver} />
        )}

        {gameResult && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-3xl font-bold text-red-300">
              遊戲結束
            </h2>

            <div className="mb-6 grid gap-3 md:grid-cols-4">
              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">玩家</p>
                <p className="text-xl font-bold">{playerName}</p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">最終分數</p>
                <p className="text-xl font-bold">{gameResult.score}</p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">等級</p>
                <p className="text-xl font-bold">Lv.{gameResult.level}</p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">存活時間</p>
                <p className="text-xl font-bold">
                  {gameResult.survivalTime} 秒
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={startGame}
                className="rounded-xl bg-sky-500 px-6 py-3 font-bold hover:bg-sky-400"
              >
                再玩一次
              </button>

              <button
                onClick={() => alert("下一步才會接 Railway PostgreSQL 上傳分數")}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-bold hover:bg-emerald-400"
              >
                上傳分數
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}