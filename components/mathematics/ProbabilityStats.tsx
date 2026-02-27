import React, { ReactNode, useState } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Metric, Divider } from "../shared/Controls";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

export const ProbabilityStats: React.FC = () => {
  const [data, setData] = useState<
    {
      percentage: ReactNode;
      name: string;
      value: number;
    }[]
  >([]);
  const [count, setCount] = useState(0);

  const simulateDice = (n: number) => {
    const results = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      results[Math.floor(Math.random() * 6)]++;
    }
    const chartData = results.map((v, i) => ({
      name: `Face ${i + 1}`,
      value: v,
      percentage: n > 0 ? ((v / n) * 100).toFixed(1) : 0,
    }));
    setData(chartData);
    setCount(n);
  };

  return (
    <SimulationLayout
      title="Probabilités & Statistiques"
      description="Simulation de dés et illustration de la Loi des Grands Nombres."
      theoryContent={
        <div className="space-y-4">
          <h3 className="font-bold text-lg">Loi des Grands Nombres</h3>
          <p className="text-sm">
            Cette loi stipule que lorsque le nombre d'expériences augmente, la
            fréquence observée d'un événement se rapproche de sa probabilité
            théorique.
          </p>
          <div className="p-3 bg-indigo-50 border-l-4 border-indigo-500 text-indigo-700 text-sm">
            Pour un dé équilibré : <br />
            <strong>P(Face) = 1/6 ≈ 16,67%</strong>
          </div>
          <p className="text-sm italic">
            Observez comment les barres deviennent plus égales à mesure que vous
            passez de 100 à 10 000 lancers.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Metric label="Total lancers" value={count} unit="" />
          <Metric
            label="Écart max"
            value={
              count > 0
                ? (
                    (Math.max(...data.map((d) => d.value)) / count) * 100 -
                    16.6
                  ).toFixed(1)
                : 0
            }
            unit=" %"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[100, 1000, 10000, 50000].map((n) => (
            <button
              key={n}
              onClick={() => simulateDice(n)}
              className="flex-1 `min-w-[100px] py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all shadow-sm"
            >
              Lancer {n.toLocaleString()}
            </button>
          ))}
        </div>

        <Divider />

        <div className="h-72 bg-white p-2 border border-slate-200 rounded-xl shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value: number) => [
                  `${value} (${((value / count) * 100).toFixed(1)}%)`,
                  "Fréquence",
                ]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index % 2 === 0 ? "#6366f1" : "#818cf8"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {data.map((d) => (
            <div
              key={d.name}
              className="text-center p-2 bg-slate-50 rounded border border-slate-100"
            >
              <div className="text-[10px] uppercase text-slate-500 font-bold">
                {d.name}
              </div>
              <div className="text-sm font-mono font-bold text-indigo-600">
                {d.percentage}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </SimulationLayout>
  );
};
