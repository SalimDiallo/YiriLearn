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

export const SolutionConcentration: React.FC = () => {
  const [soluteAmount, setSoluteAmount] = useState(58.5);
  const [waterAmount, setWaterAmount] = useState(500);
  const [data, setData] = useState<Array<{ vol: number; C: number }>>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  const soluteMolarMass = 58.5;
  const moles = soluteAmount / soluteMolarMass;
  const volumeLiters = waterAmount / 1000;
  const concentration = volumeLiters > 0 ? moles / volumeLiters : 0;
  const osmolarity = concentration * 1000;

  useEffect(() => {
    setData((prev) => {
      const newData = [
        ...prev,
        {
          vol: parseFloat(volumeLiters.toFixed(2)),
          C: parseFloat(concentration.toFixed(2)),
        },
      ];
      return newData.slice(-30); // Garde les 30 derniers points
    });
  }, [volumeLiters, concentration]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Fond
      ctx.fillStyle = "#f0fdf4";
      ctx.fillRect(0, 0, width, height);

      // --- VISUALISATION DU BÉCHER ---
      const bx = 80,
        by = 80,
        bw = 140,
        bh = 180;
      const fillRatio = waterAmount / 1000;
      const fillHeight = bh * fillRatio;

      // Dessin du liquide (couleur selon concentration)
      // On passe du bleu clair au rouge/rose selon l'intensité
      const intensity = Math.min(concentration / 4, 1);
      const r = Math.floor(150 + 105 * intensity);
      const g = Math.floor(200 - 150 * intensity);
      const b = Math.floor(255 - 100 * intensity);

      ctx.save();
      // Forme du bécher pour le clip
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx, by + bh);
      ctx.clip();

      // Liquide
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
      ctx.fillRect(bx, by + bh - fillHeight, bw, fillHeight);

      // Particules (soluté)
      const particleCount = Math.min(Math.round(moles * 50), 200);
      ctx.fillStyle = "#dc2626";
      for (let i = 0; i < particleCount; i++) {
        const px = bx + 10 + (Math.sin(i * 13.5) * 0.5 + 0.5) * (bw - 20);
        const py =
          by +
          bh -
          fillHeight +
          10 +
          (Math.cos(i * 7.2) * 0.5 + 0.5) * (fillHeight - 20);
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Contour Bécher
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);

      // Graduations
      ctx.fillStyle = "#334155";
      ctx.font = "10px Arial";
      [250, 500, 750, 1000].forEach((v) => {
        const y = by + bh - (v / 1000) * bh;
        ctx.beginPath();
        ctx.moveTo(bx + bw, y);
        ctx.lineTo(bx + bw - 10, y);
        ctx.stroke();
        ctx.fillText(`${v}ml`, bx + bw + 5, y + 3);
      });

      // --- PANNEAU DE DROITE : EFFET DILUTION ---
      const dx = 320,
        dy = 100;
      ctx.textAlign = "left";
      ctx.font = "bold 14px Arial";
      ctx.fillText("État de la solution :", dx, dy - 20);

      const status =
        concentration > 2
          ? "Très concentrée"
          : concentration > 0.5
            ? "Normale"
            : "Diluée";
      ctx.fillStyle = concentration > 2 ? "#991b1b" : "#166534";
      ctx.fillText(status, dx + 140, dy - 20);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current!);
  }, [soluteAmount, waterAmount, concentration, moles]);

  return (
    <SimulationLayout
      title="Concentration & Dilution"
      description="Comprendre le rapport entre mole, masse et volume."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold underline">Formules Clés</h3>
          <p>
            La molarité (C) exprime le nombre de moles par litre de solution :
          </p>
          <div className="p-3 bg-blue-50 rounded border border-blue-200 font-mono text-center">
            C = n / V
          </div>
          <p>Pour le NaCl (Sel de table) :</p>
          <ul className="list-disc ml-5">
            <li>Masse molaire $\approx$ 58.5 g/mol</li>
            <li>Une solution 1 M contient 58.5g dans 1 litre.</li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Metric label="Masse (NaCl)" value={soluteAmount} unit="g" />
          <Metric
            label="Concentration"
            value={concentration.toFixed(2)}
            unit="mol/L"
          />
        </div>

        <Slider
          label="Masse de soluté"
          value={soluteAmount}
          onChange={setSoluteAmount}
          min={0}
          max={300}
          step={5}
          unit="g"
        />
        <Slider
          label="Volume d'eau"
          value={waterAmount}
          onChange={setWaterAmount}
          min={100}
          max={1000}
          step={50}
          unit="mL"
        />

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full bg-white border border-slate-200 rounded-xl shadow-inner"
        />

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="vol"
                label={{
                  value: "Volume (L)",
                  position: "insideBottom",
                  offset: -5,
                }}
              />
              <YAxis
                label={{
                  value: "C (mol/L)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="C"
                stroke="#16a34a"
                strokeWidth={3}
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
