"use client";

import { useState, useRef, useEffect } from "react";

type Lap = {
  id: number;
  time: number;
  delta: number;
};

function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

export default function Home() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startRef = useRef<number | null>(null);
  const baseRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (running) {
      startRef.current = performance.now();
      const tick = () => {
        setElapsed(baseRef.current + (performance.now() - startRef.current!));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      baseRef.current = elapsed;
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const handleStartStop = () => setRunning((r) => !r);

  const handleLap = () => {
    if (!running) return;
    setLaps((prev) => {
      const lastLapTime = prev.length > 0 ? prev[0].time : 0;
      return [{ id: prev.length + 1, time: elapsed, delta: elapsed - lastLapTime }, ...prev];
    });
  };

  const handleReset = () => {
    setRunning(false);
    setElapsed(0);
    baseRef.current = 0;
    setLaps([]);
  };

  const bestLap = laps.length > 1 ? Math.min(...laps.map((l) => l.delta)) : null;
  const worstLap = laps.length > 1 ? Math.max(...laps.map((l) => l.delta)) : null;

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-start py-16 px-4">
      <h1 className="text-3xl font-bold tracking-widest uppercase text-gray-400 mb-12">
        Stopwatch
      </h1>

      {/* Timer display */}
      <div className="relative mb-10">
        <div className="w-72 h-72 rounded-full border-4 border-gray-700 bg-gray-900 flex items-center justify-center shadow-2xl">
          <span className="font-mono text-5xl font-light tracking-tight tabular-nums">
            {formatTime(elapsed)}
          </span>
        </div>
        {running && (
          <span className="absolute top-4 right-4 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-6 mb-12">
        <button
          onClick={handleLap}
          disabled={!running}
          className="w-20 h-20 rounded-full bg-gray-700 text-gray-200 font-semibold text-sm uppercase tracking-wide hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Lap
        </button>

        <button
          onClick={handleStartStop}
          className={`w-20 h-20 rounded-full font-semibold text-sm uppercase tracking-wide transition-colors shadow-lg ${
            running
              ? "bg-red-600 hover:bg-red-500 text-white"
              : "bg-green-600 hover:bg-green-500 text-white"
          }`}
        >
          {running ? "Stop" : "Start"}
        </button>

        <button
          onClick={handleReset}
          disabled={running || elapsed === 0}
          className="w-20 h-20 rounded-full bg-gray-700 text-gray-200 font-semibold text-sm uppercase tracking-wide hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Lap list */}
      {laps.length > 0 && (
        <div className="w-full max-w-sm">
          <div className="flex justify-between text-xs uppercase tracking-widest text-gray-500 px-4 mb-2">
            <span>Lap</span>
            <span>Split</span>
            <span>Total</span>
          </div>
          <ul className="divide-y divide-gray-800 rounded-xl overflow-hidden">
            {laps.map((lap) => {
              const isBest = bestLap !== null && lap.delta === bestLap;
              const isWorst = worstLap !== null && lap.delta === worstLap;
              return (
                <li
                  key={lap.id}
                  className={`flex justify-between items-center px-4 py-3 bg-gray-900 text-sm font-mono tabular-nums ${
                    isBest ? "text-green-400" : isWorst ? "text-red-400" : "text-gray-300"
                  }`}
                >
                  <span className="w-16">
                    {isBest && <span className="mr-1 text-xs">▲</span>}
                    {isWorst && <span className="mr-1 text-xs">▼</span>}
                    Lap {lap.id}
                  </span>
                  <span>{formatTime(lap.delta)}</span>
                  <span className="text-gray-500">{formatTime(lap.time)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
