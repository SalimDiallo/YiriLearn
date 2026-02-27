import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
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

export const ChemicalEquilibrium: React.FC = () => {
  const [time, setTime] = useState(0);
  const [perturbation, setPerturbation] = useState("none");
  const [data, setData] = useState<
    Array<{ t: number; reactants: number; products: number; Q: number }>
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const K = 2.0;
  let initialReactants = 100;
  let initialProducts = 0;

  if (perturbation === "addReactants") initialReactants = 140;
  else if (perturbation === "addProducts") initialProducts = 40;
  else if (perturbation === "heat") initialReactants = 90;

  const progress = Math.min(time / 40, 1);
  const reactants = Math.max(10, initialReactants * (1 - progress * 0.55));
  const products = initialProducts + initialReactants * progress * 0.55;
  const Q = products / (reactants + 0.1);

  useEffect(() => {
    setData((prev) => {
      if (prev.length > 50) prev.shift();
      return [
        ...prev,
        {
          t: Math.round(time * 10) / 10,
          reactants: Math.round(reactants * 10) / 10,
          products: Math.round(products * 10) / 10,
          Q: Math.round(Q * 100) / 100,
        },
      ];
    });
  }, [time, reactants, products, Q]);

  useEffect(() => {
    if (time < 50) {
      const timer = setTimeout(() => setTime(time + 0.5), 80);
      return () => clearTimeout(timer);
    }
  }, [time]);

  const handleReset = () => {
    setTime(0);
    setData([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;

      // Gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#faf8f3");
      bgGrad.addColorStop(1, "#f5ede3");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#7c2d12";
      ctx.font = "bold 20px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Équilibre Chimique: A ⇌ B", width / 2, 35);

      const centerX = width / 2;
      const centerY = height / 2;
      const spacing = 120;

      // Left - Reactants
      const aX = centerX - spacing;
      const moleculeCount = Math.round(reactants / 5);
      for (let i = 0; i < Math.min(moleculeCount, 15); i++) {
        const x = aX - 60 + (i % 5) * 25;
        const y = centerY - 40 + Math.floor(i / 5) * 30;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, 10);
        grad.addColorStop(0, "#ef5350");
        grad.addColorStop(1, "#c62828");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.fillText("A", x, y + 3);
      }

      ctx.fillStyle = "#d32f2f";
      ctx.font = "bold 14px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(`[A] = ${reactants.toFixed(1)}`, aX, centerY + 80);

      // Center - Equilibrium arrow
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(centerX - 90, centerY);
      ctx.lineTo(centerX - 40, centerY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(centerX + 40, centerY);
      ctx.lineTo(centerX + 90, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#666";
      ctx.font = "bold 11px Arial";
      ctx.fillText("k₁", centerX - 65, centerY - 15);
      ctx.fillText("k₋₁", centerX + 65, centerY - 15);

      // Right - Products
      const bX = centerX + spacing;
      const productCount = Math.round(products / 5);
      for (let i = 0; i < Math.min(productCount, 15); i++) {
        const x = bX - 60 + (i % 5) * 25;
        const y = centerY - 40 + Math.floor(i / 5) * 30;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, 10);
        grad.addColorStop(0, "#42a5f5");
        grad.addColorStop(1, "#1565c0");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.fillText("B", x, y + 3);
      }

      ctx.fillStyle = "#1565c0";
      ctx.font = "bold 14px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(`[B] = ${products.toFixed(1)}`, bX, centerY + 80);

      // K vs Q comparison
      ctx.fillStyle = "#fff";
      ctx.fillRect(width - 280, height - 110, 260, 100);
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 2;
      ctx.strokeRect(width - 280, height - 110, 260, 100);

      ctx.fillStyle = "#333";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "left";
      ctx.fillText("Constante d'équilibre:", width - 270, height - 90);
      ctx.font = "bold 14px Courier New";
      ctx.fillText(`K = ${K.toFixed(2)}`, width - 270, height - 70);
      ctx.fillText(`Q = ${Q.toFixed(2)}`, width - 270, height - 50);

      // Direction indication
      let direction = "";
      let color = "";
      if (Q < K * 0.95) {
        direction = "→ Réaction vers droite";
        color = "#4caf50";
      } else if (Q > K * 1.05) {
        direction = "← Réaction vers gauche";
        color = "#ff6f00";
      } else {
        direction = "⇌ Équilibre atteint";
        color = "#9c27b0";
      }

      ctx.fillStyle = color;
      ctx.font = "bold 13px Arial";
      ctx.fillText(direction, width - 270, height - 20);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [reactants, products, Q, K]);

  return (
    <SimulationLayout
      title="Équilibre Chimique"
      description="Constante K, quotient réactionnel Q, principe de Le Châtelier"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Équilibre Chimique Dynamique
          </h3>
          <p>
            État où les réactions directe et inverse se produisent à la même
            vitesse.
          </p>
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 space-y-2">
            <p className="font-mono text-sm font-bold">A ⇌ B</p>
            <p className="text-sm">K = [B]/[A]</p>
            <p className="text-sm">Q = produit réactionnel instantané</p>
          </div>
          <h4 className="font-semibold mt-4">Principes:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Si Q &lt; K: réaction va à droite</li>
            <li>Si Q &gt; K: réaction va à gauche</li>
            <li>Si Q = K: équilibre</li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <div className=" `bg-linear-to-r from-orange-50 to-amber-50 p-5 rounded-xl border-2 border-orange-300">
          <h3 className="text-sm font-semibold text-orange-900 mb-3">
            Perturbation
          </h3>
          <select
            value={perturbation}
            onChange={(e) => {
              setPerturbation(e.target.value);
              setTime(0);
              setData([]);
            }}
            className="w-full p-2 border-2 border-orange-300 rounded-lg bg-white font-medium"
          >
            <option value="none">Aucune - Équilibre normal</option>
            <option value="addReactants">Ajouter des réactants A</option>
            <option value="addProducts">Ajouter des produits B</option>
            <option value="heat">Augmenter température</option>
          </select>
        </div>

        <Slider
          label="Temps de réaction"
          value={time}
          onChange={setTime}
          min={0}
          max={50}
          step={0.5}
          unit="s"
        />

        <button
          onClick={handleReset}
          className="w-full py-3 px-4 bg-linear-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 font-bold text-lg shadow-lg"
        >
          🔄 Réinitialiser
        </button>

        <Divider />

        <canvas
          ref={canvasRef}
          width={700}
          height={380}
          className="w-full border-2 border-orange-400 rounded-lg shadow-lg bg-white"
        />

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
            <XAxis dataKey="t" stroke="#666" />
            <YAxis
              yAxisId="left"
              stroke="#666"
              label={{
                value: "Concentration (mM)",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "2px solid #ff6f00",
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="natural"
              dataKey="reactants"
              stroke="#ef5350"
              strokeWidth={2.5}
              name="[A]"
              dot={{ r: 2 }}
            />
            <Line
              yAxisId="left"
              type="natural"
              dataKey="products"
              stroke="#42a5f5"
              strokeWidth={2.5}
              name="[B]"
              dot={{ r: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </SimulationLayout>
  );
};
