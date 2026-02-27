import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

export const Stoichiometry: React.FC = () => {
  const [nA, setNA] = useState(3);
  const [nB, setNB] = useState(2);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  // Reaction: 2A + 3B → 2AB₃
  const coeffA = 2;
  const coeffB = 3;
  const coeffP = 2;

  const limitingReactant = nA / coeffA <= nB / coeffB ? "A" : "B";
  const molesLimiting = Math.min(nA / coeffA, nB / coeffB);
  const nA_reacted = molesLimiting * coeffA;
  const nB_reacted = molesLimiting * coeffB;
  const nProduct = molesLimiting * coeffP;

  const nA_remaining = nA - nA_reacted;
  const nB_remaining = nB - nB_reacted;

  // Données pour le graphique avec couleurs spécifiques
  const chartData = [
    { name: "A initial", moles: nA, color: "#2563eb" },
    { name: "B initial", moles: nB, color: "#dc2626" },
    { name: "AB₃ produit", moles: nProduct, color: "#16a34a" },
    { name: "A reste", moles: nA_remaining, color: "#93c5fd" },
    { name: "B reste", moles: nB_remaining, color: "#fca5a5" },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Fond
      ctx.fillStyle = "#fafaf9";
      ctx.fillRect(0, 0, width, height);

      // --- ÉQUATION ---
      ctx.fillStyle = "#1c1917";
      ctx.font = "bold 20px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("2A + 3B → 2AB₃", width / 2, 40);

      // --- RÉACTIFS ---
      const drawParticles = (
        x: number,
        y: number,
        count: number,
        reacted: number,
        color: string,
        label: string,
      ) => {
        const w = 120,
          h = 160;
        ctx.strokeStyle = "#d6d3d1";
        ctx.strokeRect(x, y, w, h);

        for (let i = 0; i < Math.ceil(count); i++) {
          const px = x + 25 + (i % 3) * 35;
          const py = y + 25 + Math.floor(i / 3) * 35;
          const isReacted = i < reacted;

          ctx.beginPath();
          ctx.arc(px, py, 12, 0, Math.PI * 2);
          ctx.fillStyle = isReacted ? `${color}33` : color; // 33 = opacité basse
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.stroke();

          ctx.fillStyle = isReacted ? "#a8a29e" : "white";
          ctx.font = "bold 10px Arial";
          ctx.fillText(label, px, py + 4);
        }
      };

      drawParticles(60, 80, nA, nA_reacted, "#2563eb", "A");
      drawParticles(220, 80, nB, nB_reacted, "#dc2626", "B");

      // --- FLÈCHE ---
      ctx.beginPath();
      ctx.moveTo(350, 160);
      ctx.lineTo(410, 160);
      ctx.lineTo(410, 150);
      ctx.lineTo(430, 160);
      ctx.lineTo(410, 170);
      ctx.lineTo(410, 160);
      ctx.fillStyle = "#57534e";
      ctx.fill();

      // --- PRODUITS ---
      const pX = 460,
        pY = 80,
        pW = 120,
        pH = 160;
      ctx.strokeStyle = "#16a34a";
      ctx.strokeRect(pX, pY, pW, pH);

      for (let i = 0; i < Math.floor(nProduct); i++) {
        const px = pX + 30 + (i % 2) * 60;
        const py = pY + 30 + Math.floor(i / 2) * 45;
        // Dessin simplifié de AB3 (un gros vert, trois petits rouges)
        ctx.fillStyle = "#16a34a";
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "bold 9px Arial";
        ctx.fillText("AB₃", px, py + 3);
      }

      // --- INDICATEUR LIMITANT ---
      ctx.fillStyle = "#fef2f2";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      const lx = 60,
        ly = height - 60;
      ctx.fillRect(lx, ly, width - 120, 40);
      ctx.strokeRect(lx, ly, width - 120, 40);
      ctx.fillStyle = "#991b1b";
      ctx.font = "bold 14px Arial";
      ctx.fillText(
        `Réactif limitant : ${limitingReactant} (Ratio ${limitingReactant === "A" ? (nA / coeffA).toFixed(2) : (nB / coeffB).toFixed(2)})`,
        width / 2,
        ly + 25,
      );

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current!);
  }, [nA, nB, nA_reacted, nB_reacted, nProduct, limitingReactant]);

  return (
    <SimulationLayout
      title="Stoechiométrie & Réactif Limitant"
      description="Visualisez la consommation des molécules selon les coefficients."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold underline">La règle du limitant</h3>
          <p>Pour la réaction $2A + 3B \rightarrow 2AB_3$ :</p>
          <ul className="list-disc ml-5">
            <li>Il faut 1.5 fois plus de B que de A ($3/2 = 1.5$).</li>
            <li>
              Le réactif limitant est celui qui produit le **moins** de moles de
              produit.
            </li>
          </ul>
          <div className="p-3 bg-amber-50 border-l-4 border-amber-400">
            Calcul : On compare $n(A)/2$ et $n(B)/3$. Le plus petit résultat
            désigne le limitant.
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Metric label="A disponible" value={nA} unit="mol" />
          <Metric label="B disponible" value={nB} unit="mol" />
        </div>

        <Slider
          label="Quantité de A"
          value={nA}
          onChange={setNA}
          min={0}
          max={12}
          step={1}
          unit=" mol"
        />
        <Slider
          label="Quantité de B"
          value={nB}
          onChange={setNB}
          min={0}
          max={12}
          step={1}
          unit=" mol"
        />

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full bg-white border border-slate-200 rounded-xl"
        />

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="moles">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SimulationLayout>
  );
};
