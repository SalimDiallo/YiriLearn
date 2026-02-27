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
  ComposedChart,
  Bar,
} from "recharts";

export const Resonance: React.FC = () => {
  const [naturalFreq, setNaturalFreq] = useState(1); // Hz - natural frequency ω₀
  const [dampingRatio, setDampingRatio] = useState(0.1); // ζ (zeta)
  const [driveFreq, setDriveFreq] = useState(1); // Hz - driving frequency ω
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; response: number; drive: number }>
  >([]);
  const [freqResponseData, setFreqResponseData] = useState<
    Array<{ f: number; amplitude: number }>
  >([]);

  const w0 = naturalFreq * 2 * Math.PI; // Convert to rad/s
  const w = driveFreq * 2 * Math.PI;
  const c = 2 * dampingRatio * w0; // Damping coefficient

  // Calculate amplitude at resonance
  const amplitude =
    1 / (2 * dampingRatio * Math.sqrt(1 - dampingRatio * dampingRatio));
  const Q = 1 / (2 * dampingRatio); // Quality factor

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.01;
        if (newTime > 20) {
          setIsRunning(false);
          return 20;
        }
        return newTime;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    // Forced damped oscillator: m*x'' + c*x' + k*x = F*cos(ωt)
    // Steady-state response (ignoring transients)
    const denominator = Math.sqrt((w0 * w0 - w * w) ** 2 + (c * w) ** 2);
    const responseAmplitude = 1 / denominator;
    const phase = Math.atan2(c * w, w0 * w0 - w * w);

    const driving = Math.cos(w * time);
    const response = responseAmplitude * Math.cos(w * time - phase);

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
          response: Math.round(response * 100) / 100,
          drive: Math.round(driving * 100) / 100,
        },
      ];
    });
  }, [time, w0, w, c]);

  // Calculate frequency response curve
  useEffect(() => {
    const curve = Array.from({ length: 50 }, (_, i) => {
      const f = (i * 3) / 50; // 0 to 3 Hz
      const omega = f * 2 * Math.PI;
      const denom = Math.sqrt(
        (w0 * w0 - omega * omega) ** 2 + (c * omega) ** 2,
      );
      const amp = 1 / Math.max(denom, 0.001);
      return {
        f: Math.round(f * 100) / 100,
        amplitude: Math.round(amp * 100) / 100,
      };
    });
    setFreqResponseData(curve);
  }, [w0, c]);

  return (
    <SimulationLayout
      title="Résonance d'un Oscillateur Amorti"
      subtitle="Réponse forcée d'un système masse-ressort-amortisseur"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Fréquence naturelle f₀: {naturalFreq.toFixed(2)} Hz
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={naturalFreq}
                onChange={(e) => setNaturalFreq(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Amortissement (ζ): {dampingRatio.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.01"
                max="1"
                step="0.05"
                value={dampingRatio}
                onChange={(e) => setDampingRatio(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
              <p className="text-xs text-slate-500 mt-1">
                {dampingRatio < 0.1
                  ? "Très faiblement amorti"
                  : dampingRatio < 0.5
                    ? "Faiblement amorti"
                    : dampingRatio < 1
                      ? "Amorti"
                      : "Sur-amorti"}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Fréquence d'excitation f: {driveFreq.toFixed(2)} Hz
              </label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={driveFreq}
                onChange={(e) => setDriveFreq(Number(e.target.value))}
                disabled={isRunning}
                className="w-full"
              />
            </div>
          </Controls>

          {/* System info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Facteur de qualité Q:</strong> {Q.toFixed(1)}
            </p>
            <p>
              <strong>Fréquence de résonance:</strong> ≈{" "}
              {naturalFreq.toFixed(2)} Hz
            </p>
            <p
              className={`font-semibold ${Math.abs(driveFreq - naturalFreq) < 0.2 ? "text-red-700" : "text-slate-700"}`}
            >
              {Math.abs(driveFreq - naturalFreq) < 0.2
                ? "⚠ À la résonance!"
                : "Hors résonance"}
            </p>
          </div>
        </div>

        {/* Frequency response */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Courbe de résonance
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={freqResponseData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="f"
                tick={{ fontSize: 10 }}
                label={{ value: "Fréquence (Hz)", fontSize: 10 }}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                label={{
                  value: "Amplitude",
                  angle: -90,
                  position: "insideLeft",
                  fontSize: 10,
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="amplitude"
                stroke="#ef4444"
                dot={false}
                name="Amplitude"
              />
              {/* Marking current frequency */}
              <Line
                x1={`${(driveFreq / 3) * 100}%`}
                y1="0"
                x2={`${(driveFreq / 3) * 100}%`}
                y2="100%"
                stroke="#3b82f6"
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-600 mt-2">Pic = résonance à f₀</p>
        </div>
      </div>

      {/* Time domain response */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Réponse du système (résonance instantanée)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.slice(-200)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="drive"
                stroke="#94a3b8"
                dot={false}
                name="Excitation"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="response"
                stroke="#ef4444"
                dot={false}
                name="Réponse"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm space-y-2">
            <p className="font-semibold text-blue-900">
              À la résonance (f = f₀):
            </p>
            <p>Amplitude maximale: {amplitude.toFixed(2)}</p>
            <p>Déphasage: 90°</p>
          </div>

          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-sm space-y-2">
            <p className="font-semibold">Applications réelles:</p>
            <ul className="list-disc list-inside text-xs space-y-1">
              <li>Vibrations dans les bâtiments</li>
              <li>Circuits RLC</li>
              <li>Instruments de musique</li>
              <li>Systèmes d'amortissement</li>
            </ul>
          </div>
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
