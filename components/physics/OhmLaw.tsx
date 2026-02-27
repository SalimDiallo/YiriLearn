import React, { useState } from "react";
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

export const OhmLaw: React.FC = () => {
  const [voltage, setVoltage] = useState(12); // Volts
  const [resistance, setResistance] = useState(100); // Ohms
  const [displayMode, setDisplayMode] = useState<"I" | "P" | "all">("all");

  const current = voltage / resistance;
  const power = voltage * current;

  // Generate characteristic curve data
  const curveData = Array.from({ length: 11 }, (_, i) => {
    const v = i * 2;
    const i_val = v / resistance;
    return {
      V: v,
      I: Math.round(i_val * 1000) / 1000,
      P: Math.round(v * i_val * 100) / 100,
    };
  });

  return (
    <SimulationLayout
      title="Loi d'Ohm: U = R × I"
      subtitle="Relation entre Tension, Résistance et Courant"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Tension: {voltage} V
              </label>
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Résistance: {resistance} Ω
              </label>
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={resistance}
                onChange={(e) => setResistance(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Results */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3 text-sm">
            <div>
              <p className="text-blue-700 font-semibold">Courant (I)</p>
              <p className="text-2xl font-bold text-blue-900">
                {(current * 1000).toFixed(0)} mA
              </p>
              <p className="text-xs text-blue-600">ou {current.toFixed(3)} A</p>
            </div>

            <div className="border-t border-blue-200 pt-3">
              <p className="text-blue-700 font-semibold">Puissance (P)</p>
              <p className="text-2xl font-bold text-blue-900">
                {(power * 1000).toFixed(0)} mW
              </p>
              <p className="text-xs text-blue-600">ou {power.toFixed(3)} W</p>
            </div>

            <div className="border-t border-blue-200 pt-3 bg-white/50 rounded p-2">
              <p className="text-xs">
                <strong>Formules:</strong>
                <br />
                I = U / R<br />P = U × I = U² / R
              </p>
            </div>
          </div>

          {/* Applications */}
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-sm space-y-2">
            <p className="font-semibold">Exemples courants:</p>
            <div className="text-xs space-y-1">
              <p>• LED: 20 mA @ 3.3V</p>
              <p>• Motor: 500 mA @ 12V</p>
              <p>• Ampoule: 500 mA @ 110V</p>
            </div>
          </div>
        </div>

        {/* Circuit visualization */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Circuit simple
            </h3>
            <svg
              viewBox="0 0 200 200"
              className="w-full border border-slate-200 rounded"
            >
              {/* Battery */}
              <rect
                x="30"
                y="30"
                width="40"
                height="60"
                fill="none"
                stroke="#000"
                strokeWidth="2"
              />
              <line
                x1="40"
                y1="35"
                x2="40"
                y2="50"
                stroke="#000"
                strokeWidth="4"
              />
              <line
                x1="55"
                y1="35"
                x2="55"
                y2="50"
                stroke="#000"
                strokeWidth="2"
              />
              <text x="55" y="110" fontSize="12" textAnchor="middle">
                {voltage}V
              </text>

              {/* Wires */}
              <line
                x1="50"
                y1="30"
                x2="50"
                y2="20"
                stroke="#000"
                strokeWidth="2"
              />
              <line
                x1="50"
                y1="20"
                x2="160"
                y2="20"
                stroke="#000"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="20"
                x2="160"
                y2="80"
                stroke="#000"
                strokeWidth="2"
              />

              {/* Resistor */}
              <g transform="translate(160, 80)">
                <rect
                  x="-25"
                  y="-8"
                  width="50"
                  height="16"
                  fill="none"
                  stroke="#000"
                  strokeWidth="2"
                />
                <text x="0" y="5" textAnchor="middle" fontSize="10">
                  {resistance}Ω
                </text>
              </g>

              <line
                x1="160"
                y1="110"
                x2="160"
                y2="160"
                stroke="#000"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="160"
                x2="50"
                y2="160"
                stroke="#000"
                strokeWidth="2"
              />
              <line
                x1="50"
                y1="160"
                x2="50"
                y2="90"
                stroke="#000"
                strokeWidth="2"
              />

              {/* Current indicator */}
              <circle cx="100" cy="20" r="4" fill="#3b82f6" />
              <text
                x="100"
                y="10"
                textAnchor="middle"
                fontSize="11"
                fill="#3b82f6"
                fontWeight="bold"
              >
                {(current * 1000).toFixed(0)}mA
              </text>
            </svg>
          </div>

          {/* Power diagram */}
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Puissance vs Résistance
            </h3>
            <div className="space-y-2 text-sm">
              <p>P = U² / R</p>
              <div className="bg-slate-100 p-2 rounded">
                <p className="text-xs">
                  P = {voltage}² / {resistance}
                </p>
                <p className="font-semibold text-blue-700">
                  {power.toFixed(3)} W
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Characteristic curve */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Courbe caractéristique U(I)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="I"
                tick={{ fontSize: 10 }}
                label={{ value: "I (A)", fontSize: 10 }}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                label={{ value: "U (V)", angle: -90, position: "insideLeft" }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="V"
                stroke="#3b82f6"
                dot={false}
                name="U(I)"
              />
              {/* Current point */}
              <Line type="monotone" dataKey="V" stroke="#3b82f6" name="U(I)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SimulationLayout>
  );
};
