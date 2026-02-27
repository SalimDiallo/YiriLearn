import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Controls } from "../shared/Controls";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const EnergyConversion: React.FC = () => {
  const [initialHeight, setInitialHeight] = useState(5); // meters
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; ep: number; ec: number; total: number }>
  >([]);

  const g = 9.81;
  const mass = 1; // kg
  const startTime = 0;

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        // Time to fall from height h: t = sqrt(2h/g)
        const maxTime = Math.sqrt((2 * initialHeight) / g);
        const newTime = prev + 0.02;
        if (newTime > maxTime + 0.5) {
          setIsRunning(false);
          return maxTime + 0.5;
        }
        return newTime;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isRunning, initialHeight]);

  useEffect(() => {
    const height = Math.max(0, initialHeight - 0.5 * g * time * time);
    const velocity = Math.sqrt(2 * g * (initialHeight - height));

    const ep = mass * g * height;
    const ec = 0.5 * mass * velocity * velocity;
    const total = ep + ec;

    setData((prev) => {
      if (
        prev.length > 0 &&
        prev[prev.length - 1].t === Math.round(time * 100) / 100
      ) {
        return prev;
      }
      return [
        ...prev,
        {
          t: Math.round(time * 100) / 100,
          ep: Math.round(ep * 100) / 100,
          ec: Math.round(ec * 100) / 100,
          total: Math.round(total * 100) / 100,
        },
      ];
    });
  }, [time, initialHeight]);

  const height = Math.max(0, initialHeight - 0.5 * g * time * time);
  const velocity = Math.sqrt(2 * g * (initialHeight - height));
  const ep = mass * g * height;
  const ec = 0.5 * mass * velocity * velocity;
  const total = ep + ec;

  return (
    <SimulationLayout
      title="Conversion Énergie Potentielle ↔ Cinétique"
      subtitle="Ep + Ec = Constante (sans frottement)"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Hauteur initiale: {initialHeight.toFixed(1)} m
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={initialHeight}
                onChange={(e) => setInitialHeight(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Energy Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Hauteur actuelle:</strong> {height.toFixed(2)} m
            </p>
            <p>
              <strong>Vitesse:</strong> {velocity.toFixed(2)} m/s
            </p>
            <p className="text-amber-700 font-semibold">
              Énergie potentielle: {ep.toFixed(2)} J
            </p>
            <p className="text-green-700 font-semibold">
              Énergie cinétique: {ec.toFixed(2)} J
            </p>
            <p className="text-indigo-700 font-semibold">
              Énergie totale: {total.toFixed(2)} J
            </p>
          </div>

          {/* Initial energy */}
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-sm">
            <p className="font-semibold">Énergie initiale totale:</p>
            <p>{(mass * g * initialHeight).toFixed(2)} J</p>
          </div>
        </div>

        {/* Visualization */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Chute libre
            </h3>
            <svg
              viewBox="0 0 150 400"
              className="w-full border border-slate-200 rounded"
            >
              {/* Building */}
              <rect
                x="10"
                y="50"
                width="40"
                height={initialHeight * 20}
                fill="#94a3b8"
                opacity="0.3"
              />
              <rect
                x="15"
                y="60"
                width="5"
                height={initialHeight * 20 - 20}
                fill="#64748b"
              />
              <rect
                x="35"
                y="60"
                width="5"
                height={initialHeight * 20 - 20}
                fill="#64748b"
              />

              {/* Ground */}
              <rect
                x="0"
                y={50 + initialHeight * 20}
                width="150"
                height="50"
                fill="#d4a373"
              />
              <pattern
                id="grass"
                x="0"
                y="0"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="10"
                  y2="10"
                  stroke="#000"
                  strokeWidth="0.5"
                />
              </pattern>
              <rect
                x="0"
                y={50 + initialHeight * 20}
                width="150"
                height="30"
                fill="url(#grass)"
              />

              {/* Ball */}
              <circle
                cx="75"
                cy={50 + (initialHeight - height) * 20}
                r="8"
                fill="#ef4444"
              />

              {/* Height indicator */}
              <line
                x1="120"
                y1="50"
                x2="120"
                y2={50 + initialHeight * 20}
                stroke="#3b82f6"
                strokeWidth="2"
              />
              <line
                x1="115"
                y1="50"
                x2="125"
                y2="50"
                stroke="#3b82f6"
                strokeWidth="2"
              />
              <line
                x1="115"
                y1={50 + initialHeight * 20}
                x2="125"
                y2={50 + initialHeight * 20}
                stroke="#3b82f6"
                strokeWidth="2"
              />
              <text
                x="130"
                y={50 + initialHeight * 10}
                fontSize="12"
                fill="#3b82f6"
              >
                {initialHeight.toFixed(1)}m
              </text>
            </svg>
          </div>

          {/* Energy bars */}
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Barre d'énergie
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Ep</span>
                  <span>{ep.toFixed(1)} J</span>
                </div>
                <div
                  className="w-full bg-slate-200 rounded h-6"
                  style={{
                    background: `linear-gradient(to right, #f59e0b ${(ep / total) * 100}%, #e5e7eb 0%)`,
                  }}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Ec</span>
                  <span>{ec.toFixed(1)} J</span>
                </div>
                <div
                  className="w-full bg-slate-200 rounded h-6"
                  style={{
                    background: `linear-gradient(to right, #10b981 ${(ec / total) * 100}%, #e5e7eb 0%)`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Énergie en fonction du temps
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.slice(-100)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="ep"
                stroke="#f59e0b"
                dot={false}
                name="Ep"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="ec"
                stroke="#10b981"
                dot={false}
                name="Ec"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#3b82f6"
                dot={false}
                name="Total"
                isAnimationActive={false}
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {isRunning ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {isRunning ? "Pause" : "Lecture"}
        </button>
        <button
          onClick={() => {
            setTime(0);
            setData([]);
            setIsRunning(false);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
        >
          <RotateCcw className="w-4 h-4" />
          Réinitialiser
        </button>
      </div>
    </SimulationLayout>
  );
};
