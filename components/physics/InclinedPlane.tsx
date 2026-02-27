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

export const InclinedPlane: React.FC = () => {
  const [angle, setAngle] = useState(30); // degrees
  const [friction, setFriction] = useState(0.2); // coefficient
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; x: number; v: number; f: number }>
  >([]);

  const g = 9.81;
  const mass = 1; // kg

  // Forces along the plane
  const sinAngle = Math.sin((angle * Math.PI) / 180);
  const cosAngle = Math.cos((angle * Math.PI) / 180);
  const normalForce = mass * g * cosAngle;
  const componentDown = mass * g * sinAngle;
  const frictionForce = friction * normalForce;
  const netForce = componentDown - frictionForce;
  const acceleration = netForce / mass;

  const willSlide = componentDown > frictionForce;

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.02;
        if (newTime > 8) {
          setIsRunning(false);
          return 8;
        }
        return newTime;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (!willSlide) {
      setData([]);
      return;
    }

    const x = 0.5 * acceleration * time * time;
    const v = acceleration * time;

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
          x: Math.round(x * 100) / 100,
          v: Math.round(v * 100) / 100,
          f: acceleration,
        },
      ];
    });
  }, [time, angle, friction, acceleration, willSlide]);

  const planeLength = 6;
  const position = willSlide
    ? Math.min(0.5 * acceleration * time * time, planeLength)
    : 0;

  return (
    <SimulationLayout
      title="Plan Incliné avec Frottement"
      subtitle="F_net = mg·sin(θ) - μ·mg·cos(θ)"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Angle: {angle}°
              </label>
              <input
                type="range"
                min="0"
                max="60"
                step="1"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Coefficient de frottement: {friction.toFixed(2)}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={friction}
                onChange={(e) => setFriction(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Forces Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Force poids:</strong> {(mass * g).toFixed(2)} N
            </p>
            <p>
              <strong>Composante tangentielle:</strong>{" "}
              {componentDown.toFixed(2)} N
            </p>
            <p>
              <strong>Force de frottement:</strong> {frictionForce.toFixed(2)} N
            </p>
            <p>
              <strong>Force nette:</strong> {netForce.toFixed(2)} N
            </p>
            <p
              className={
                willSlide
                  ? "text-green-700 font-semibold"
                  : "text-red-700 font-semibold"
              }
            >
              {willSlide ? "✓ Glisse" : "✗ Ne glisse pas"}
            </p>
            {willSlide && (
              <p>
                <strong>Accélération:</strong> {acceleration.toFixed(2)} m/s²
              </p>
            )}
          </div>
        </div>

        {/* Visualization */}
        <div>
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Système
            </h3>
            <svg
              viewBox="0 0 300 250"
              className="w-full border border-slate-200 rounded"
            >
              {/* Plane */}
              <line
                x1="30"
                y1={200 - 30 * Math.tan((angle * Math.PI) / 180)}
                x2="270"
                y2="200"
                stroke="#64748b"
                strokeWidth="3"
              />

              {/* Ground */}
              <line
                x1="30"
                y1="200"
                x2="270"
                y2="200"
                stroke="#000"
                strokeWidth="2"
              />
              <pattern
                id="lines"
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
              <rect x="30" y="200" width="240" height="30" fill="url(#lines)" />

              {/* Block */}
              <rect
                x={30 + position * Math.cos((angle * Math.PI) / 180) - 8}
                y={
                  200 -
                  30 * Math.tan((angle * Math.PI) / 180) -
                  position * Math.sin((angle * Math.PI) / 180) -
                  8
                }
                width="16"
                height="16"
                fill="#3b82f6"
              />

              {/* Force arrows */}
              {/* Weight */}
              <line
                x1={30 + position * Math.cos((angle * Math.PI) / 180)}
                y1={
                  200 -
                  30 * Math.tan((angle * Math.PI) / 180) -
                  position * Math.sin((angle * Math.PI) / 180)
                }
                x2={30 + position * Math.cos((angle * Math.PI) / 180)}
                y2={
                  200 -
                  30 * Math.tan((angle * Math.PI) / 180) -
                  position * Math.sin((angle * Math.PI) / 180) +
                  30
                }
                stroke="#ef4444"
                strokeWidth="2"
              />

              {/* Angle label */}
              <text x="50" y="200" fontSize="14" fill="#64748b">
                {angle}°
              </text>
            </svg>
          </div>
        </div>

        {/* Charts */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-xs font-semibold text-slate-900 mb-2">
              Position x(t)
            </h3>
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={data.slice(-100)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="x"
                  stroke="#3b82f6"
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-xs font-semibold text-slate-900 mb-2">
              Vitesse v(t)
            </h3>
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={data.slice(-100)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="#10b981"
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <button
          onClick={() => {
            if (willSlide) setIsRunning(!isRunning);
          }}
          disabled={!willSlide}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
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
