import React, { useState, useMemo } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export const FunctionsExplorer: React.FC = () => {
  const [funcType, setFuncType] = useState<
    "affine" | "square" | "inv" | "exp" | "sin"
  >("square");
  const [a, setA] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);

  const data = useMemo(() => {
    const points = [];
    for (let x = -10; x <= 10; x += 0.2) {
      let y = 0;
      const xAdj = x - h;

      switch (funcType) {
        case "affine":
          y = a * xAdj + k;
          break;
        case "square":
          y = a * Math.pow(xAdj, 2) + k;
          break;
        case "inv":
          y = xAdj !== 0 ? a * (1 / xAdj) + k : null;
          break;
        case "exp":
          y = a * Math.exp(xAdj * 0.5) + k;
          break;
        case "sin":
          y = a * Math.sin(xAdj) + k;
          break;
      }

      if (y !== null && y < 20 && y > -20) {
        points.push({
          x: parseFloat(x.toFixed(1)),
          y: parseFloat(y.toFixed(2)),
        });
      }
    }
    return points;
  }, [funcType, a, h, k]);

  return (
    <SimulationLayout
      title="Analyse de Fonctions"
      description="Étude des transformations (translations et homothéties)."
      theoryContent={
        <div className="space-y-4">
          <h3 className="font-bold">Transformations</h3>
          <p className="text-sm">Soit $g(x) = a \cdot f(x - h) + k$ :</p>
          <ul className="text-sm list-disc ml-5">
            <li>
              <strong>$a$</strong> : Dilatation/Réflexion.
            </li>
            <li>
              <strong>$h$</strong> : Translation horizontale.
            </li>
            <li>
              <strong>$k$</strong> : Translation verticale.
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {["affine", "square", "inv", "exp", "sin"].map((t) => (
            <button
              key={t}
              onClick={() => setFuncType(t as any)}
              className={`px-3 py-1 rounded border font-medium transition-colors ${
                funcType === t
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Ajout de unit="" pour corriger l'erreur TypeScript */}
          <Slider
            label="Amplitude (a)"
            value={a}
            onChange={setA}
            min={-5}
            max={5}
            step={0.1}
            unit=""
          />
          <Slider
            label="Horiz. (h)"
            value={h}
            onChange={setH}
            min={-5}
            max={5}
            step={0.1}
            unit=""
          />
          <Slider
            label="Vert. (k)"
            value={k}
            onChange={setK}
            min={-5}
            max={5}
            step={0.1}
            unit=""
          />
        </div>

        <div className="h-80 bg-white rounded-xl border border-gray-200 p-2 shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />
              <XAxis
                dataKey="x"
                type="number"
                domain={[-10, 10]}
                stroke="#9ca3af"
              />
              <YAxis type="number" domain={[-10, 10]} stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "none",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <ReferenceLine y={0} stroke="#374151" strokeWidth={1.5} />
              <ReferenceLine x={0} stroke="#374151" strokeWidth={1.5} />
              <Line
                type="monotone"
                dataKey="y"
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Metric
            label="Image de x=0"
            value={data.find((d) => d.x === 0)?.y ?? "N/A"}
            unit=""
          />
          <Metric label="Type" value={funcType.toUpperCase()} unit="" />
        </div>
      </div>
    </SimulationLayout>
  );
};
export default FunctionsExplorer;
