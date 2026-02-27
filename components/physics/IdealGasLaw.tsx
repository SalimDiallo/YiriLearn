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
  ResponsiveContainer,
} from "recharts";

export const IdealGasLaw: React.FC = () => {
  const [pressure, setPressure] = useState(101.325); // kPa
  const [volume, setVolume] = useState(1); // m³
  const [temperature, setTemperature] = useState(300); // K
  const [moles, setMoles] = useState(1); // mol

  const R = 8.314; // Gas constant J/(mol·K)
  // PV = nRT
  const calculatedPressure = (moles * R * temperature) / (volume * 1000); // Convert to kPa

  // Temperature vs Pressure (isobaric)
  const tempPressure = Array.from({ length: 20 }, (_, i) => {
    const t = 200 + i * 20;
    const p = (moles * R * t) / (volume * 1000);
    return { T: t, P: Math.round(p * 100) / 100 };
  });

  // Volume vs Pressure (isothermal)
  const volPressure = Array.from({ length: 20 }, (_, i) => {
    const v = 0.5 + i * 0.1;
    const p = (moles * R * temperature) / (v * 1000);
    return { V: Math.round(v * 100) / 100, P: Math.round(p * 100) / 100 };
  });

  return (
    <SimulationLayout title="Loi des Gaz Parfaits" subtitle="PV = nRT">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Pression: {pressure.toFixed(1)} kPa
              </label>
              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={pressure}
                onChange={(e) => setPressure(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Volume: {volume.toFixed(2)} m³
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Température: {temperature.toFixed(0)} K (
                {(temperature - 273.15).toFixed(0)}°C)
              </label>
              <input
                type="range"
                min="200"
                max="800"
                step="10"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nombre de moles: {moles.toFixed(1)} mol
              </label>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.1"
                value={moles}
                onChange={(e) => setMoles(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Results */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Pression calculée:</strong>{" "}
              {calculatedPressure.toFixed(1)} kPa
            </p>
            <p>
              <strong>Constante R:</strong> 8.314 J/(mol·K)
            </p>
            <p className="text-xs text-blue-700 mt-2">
              Vérifiez la cohérence entre les paramètres
            </p>
          </div>

          {/* Phase diagram */}
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-sm space-y-2">
            <p className="font-semibold">Transformations importantes:</p>
            <ul className="text-xs space-y-1">
              <li>
                • <strong>Isobare:</strong> P constante
              </li>
              <li>
                • <strong>Isochore:</strong> V constant
              </li>
              <li>
                • <strong>Isotherme:</strong> T constant
              </li>
              <li>
                • <strong>Adiabatique:</strong> Q = 0
              </li>
            </ul>
          </div>
        </div>

        {/* P vs T (Isobaric) */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            P(T) à V constant
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tempPressure}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="T"
                tick={{ fontSize: 10 }}
                label={{ value: "T (K)", fontSize: 10 }}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                label={{
                  value: "P (kPa)",
                  angle: -90,
                  position: "insideLeft",
                  fontSize: 10,
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="P"
                stroke="#3b82f6"
                dot={false}
                name="P(T)"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-600 mt-2">
            Relation linéaire: P ∝ T
          </p>
        </div>

        {/* V vs P (Isothermal) */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            P(V) à T constant
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={volPressure}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="V"
                tick={{ fontSize: 10 }}
                label={{ value: "V (m³)", fontSize: 10 }}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                label={{
                  value: "P (kPa)",
                  angle: -90,
                  position: "insideLeft",
                  fontSize: 10,
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="P"
                stroke="#ef4444"
                dot={false}
                name="P(V)"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-600 mt-2">
            Relation hyperbolique: P ∝ 1/V
          </p>
        </div>
      </div>
    </SimulationLayout>
  );
};
