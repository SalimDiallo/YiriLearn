import React, { useState, useMemo } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Définition du type pour les données du graphique
interface DataPoint {
  n: number;
  arithmetique: number;
  geometrique: number;
}

export const Sequences: React.FC = () => {
  const [u0, setU0] = useState(10);
  const [reason, setReason] = useState(1.2);
  const [iterations, setIterations] = useState(20);

  // Calcul des suites
  const data = useMemo(() => {
    const points: DataPoint[] = [];
    let currentArith = u0;
    let currentGeo = u0;

    for (let i = 0; i <= iterations; i++) {
      points.push({
        n: i,
        arithmetique: parseFloat(currentArith.toFixed(2)),
        geometrique: parseFloat(currentGeo.toFixed(2)),
      });
      currentArith += reason;
      currentGeo *= reason;
    }
    return points;
  }, [u0, reason, iterations]);

  // Récupération des dernières valeurs pour les Metrics
  const lastPoint = data[data.length - 1];

  return (
    <SimulationLayout
      title="Suites Numériques"
      description="Comparaison entre croissance arithmétique et géométrique."
      theoryContent={
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-slate-800">
            Modèles de croissance
          </h3>
          <p className="text-sm text-slate-600">
            <strong>Arithmétique :</strong> {"$u_{n + 1} = u_n + r$"}. La
            progression est constante.
          </p>
          <p className="text-sm text-slate-600">
            <strong>Géométrique :</strong> {"$u_{n + 1} = u_n \times q$"}. La
            progression s'accélère (exponentielle).
          </p>
          <Divider />
          <p className="text-xs italic text-slate-500">
            Observez comment même une petite raison géométrique finit par
            dépasser largement la suite arithmétique.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Metric
            label="Dernier terme Arith."
            value={lastPoint?.arithmetique ?? 0}
            unit=""
          />
          <Metric
            label="Dernier terme Géo."
            value={lastPoint?.geometrique ?? 0}
            unit=""
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <Slider
            label="Premier terme (u₀)"
            value={u0}
            onChange={setU0}
            min={1}
            max={100}
            unit=""
          />
          <Slider
            label="Raison (r ou q)"
            value={reason}
            onChange={setReason}
            min={0.1}
            max={5}
            step={0.1}
            unit=""
          />
          <Slider
            label="Nombre de rangs (n)"
            value={iterations}
            onChange={setIterations}
            min={5}
            max={100}
            unit=""
          />
        </div>

        <div className="h-80 bg-white p-4 border border-slate-200 rounded-xl shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="n"
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "none",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
              />
              <Legend verticalAlign="top" height={36} />
              <Line
                type="monotone"
                dataKey="arithmetique"
                stroke="#10b981"
                strokeWidth={3}
                name="Arithmétique (Linéaire)"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="geometrique"
                stroke="#ef4444"
                strokeWidth={3}
                name="Géométrique (Exp)"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SimulationLayout>
  );
};
