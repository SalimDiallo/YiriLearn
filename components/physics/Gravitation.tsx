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

export const Gravitation: React.FC = () => {
  const [mass1, setMass1] = useState(1e6); // kg
  const [mass2, setMass2] = useState(1); // kg
  const [distance, setDistance] = useState(10); // meters
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<Array<{ t: number; r: number; F: number }>>(
    [],
  );

  const G = 6.674e-11; // Gravitational constant
  const force = (G * mass1 * mass2) / (distance * distance);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.1;
        if (newTime > 100) {
          setIsRunning(false);
          return 100;
        }
        return newTime;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    const r = Math.max(1, distance - 0.01 * time);
    const F = (G * mass1 * mass2) / (r * r);

    setData((prev) => {
      if (
        prev.length > 0 &&
        prev[prev.length - 1].t === Math.round(time * 10) / 10
      ) {
        return prev;
      }
      return [
        ...prev,
        {
          t: Math.round(time * 10) / 10,
          r: Math.round(r * 100) / 100,
          F:
            F.toExponential(2).split("e").length > 1
              ? parseFloat(F.toExponential(2))
              : F,
        },
      ];
    });
  }, [time, mass1, mass2, distance]);

  return (
    <SimulationLayout
      title="Loi de la Gravitation Universelle"
      subtitle="F = G·m₁·m₂/r²"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Masse 1: {(mass1 / 1e6).toFixed(1)} × 10⁶ kg
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={mass1 / 1e6}
                onChange={(e) => setMass1(Number(e.target.value) * 1e6)}
                disabled={isRunning}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Masse 2: {mass2.toFixed(1)} kg
              </label>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={mass2}
                onChange={(e) => setMass2(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Distance: {distance.toFixed(1)} m
              </label>
              <input
                type="range"
                min="1"
                max="50"
                step="0.5"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Constante G:</strong> 6.674×10⁻¹¹
            </p>
            <p>
              <strong>Force:</strong>{" "}
              {force instanceof Number
                ? force.toExponential(3)
                : force.toExponential(3)}{" "}
              N
            </p>
            <p className="text-xs text-blue-700 mt-2">
              Très petite force - observable avec masses énormes (planètes,
              étoiles)
            </p>
          </div>
        </div>

        {/* Visualization */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Systèmes planétaires
            </h3>
            <svg
              viewBox="0 0 200 300"
              className="w-full border border-slate-200 rounded"
            >
              {/* Sun */}
              <circle cx="50" cy="150" r="20" fill="#fbbf24" />
              <text x="50" y="185" textAnchor="middle" fontSize="12">
                M₁
              </text>

              {/* Distance line */}
              <line
                x1="70"
                y1="150"
                x2="170"
                y2="150"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Planet */}
              <circle
                cx={Math.min(170, 70 + (distance / 50) * 100)}
                cy="150"
                r="8"
                fill="#3b82f6"
              />
              <text
                x={Math.min(170, 70 + (distance / 50) * 100)}
                y="175"
                textAnchor="middle"
                fontSize="12"
              >
                m₂
              </text>

              {/* Distance label */}
              <text
                x="110"
                y="140"
                textAnchor="middle"
                fontSize="11"
                fill="#64748b"
              >
                {distance.toFixed(1)} m
              </text>

              {/* Force arrow */}
              <line
                x1={Math.min(170, 70 + (distance / 50) * 100) - 15}
                y1="150"
                x2={Math.min(170, 70 + (distance / 50) * 100) - 5}
                y2="150"
                stroke="#ef4444"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
            </svg>
          </div>

          {/* Force comparison */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Force en fonction de la distance
            </h3>
            <div className="space-y-2 text-sm">
              <p>F ∝ 1/r²</p>
              <p>Doubler la distance → Force ÷ 4</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Force vs Distance
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.slice(-50)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="r"
                tick={{ fontSize: 10 }}
                label={{ value: "Distance (m)", fontSize: 10 }}
              />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="F"
                stroke="#ef4444"
                dot={false}
                isAnimationActive={false}
                name="F (N)"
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
          Variation distance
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
