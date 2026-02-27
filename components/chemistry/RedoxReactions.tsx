import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Bar,
  BarChart,
} from "recharts";

export const RedoxReactions: React.FC = () => {
  const [reactionProgress, setReactionProgress] = useState(0);
  const [data, setData] = useState<
    Array<{ step: string; oxidationFe: number; oxidationCu: number }>
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const electronAnimRef = useRef<number>(0);

  // Valeurs calculées pour l'affichage
  const Fe_finalOxidation = 3 * reactionProgress;
  const Cu_finalOxidation = 2 * (1 - reactionProgress);

  // Mise à jour du graphique (on limite pour éviter la surcharge)
  useEffect(() => {
    const stepLabel = `${Math.round(reactionProgress * 100)}%`;
    setData([
      {
        step: "Initial",
        oxidationFe: 0,
        oxidationCu: 2,
      },
      {
        step: "Actuel",
        oxidationFe: parseFloat(Fe_finalOxidation.toFixed(2)),
        oxidationCu: parseFloat(Cu_finalOxidation.toFixed(2)),
      },
      {
        step: "Final",
        oxidationFe: 3,
        oxidationCu: 0,
      },
    ]);
  }, [reactionProgress, Fe_finalOxidation, Cu_finalOxidation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      electronAnimRef.current = (electronAnimRef.current + 2) % 360;

      // Background
      ctx.fillStyle = "#faf5ff";
      ctx.fillRect(0, 0, width, height);

      // --- COMPARTIMENTS ---
      const drawBox = (
        x: number,
        y: number,
        w: number,
        h: number,
        color: string,
        label: string,
        formula: string,
      ) => {
        ctx.fillStyle = `${color}11`;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        ctx.fillStyle = color;
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText(label, x + w / 2, y - 15);
        ctx.font = "italic 12px Arial";
        ctx.fillText(formula, x + w / 2, y + h + 25);
      };

      drawBox(
        50,
        80,
        150,
        180,
        "#dc2626",
        "Anode (Oxydation)",
        "Fe → Fe³⁺ + 3e⁻",
      );
      drawBox(
        width - 200,
        80,
        150,
        180,
        "#2563eb",
        "Cathode (Réduction)",
        "Cu²⁺ + 2e⁻ → Cu",
      );

      // --- ÉLECTRONS ANIMÉS ---
      const startX = 125;
      const endX = width - 125;
      const topY = 40;

      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.moveTo(startX, 80);
      ctx.quadraticCurveTo(width / 2, -10, endX, 80);
      ctx.strokeStyle = "#fbbf24";
      ctx.stroke();
      ctx.setLineDash([]);

      // Dessin des petits électrons qui circulent
      if (reactionProgress > 0 && reactionProgress < 1) {
        for (let i = 0; i < 3; i++) {
          const t = (electronAnimRef.current / 360 + i / 3) % 1;
          const ex = startX + t * (endX - startX);
          const ey = 80 + t * (endX - startX) * (t - 1) * 4 * 0.5; // Parabole simplifiée

          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(ex, ey, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#000";
          ctx.font = "bold 8px Arial";
          ctx.fillText("e⁻", ex, ey + 3);
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current!);
  }, [reactionProgress]);

  return (
    <SimulationLayout
      title="Réactions Redox"
      description="Visualisation du transfert de charge et des nombres d'oxydation."
      theoryContent={
        <div className="space-y-4 text-sm">
          <p>
            Une réaction <strong>Redox</strong> est un échange d'électrons :
          </p>
          <ul className="list-disc ml-5">
            <li>
              <strong>Oxydation</strong> : $Fe \rightarrow Fe^3+ + 3e^-$ (le fer
              perd des électrons).
            </li>
            <li>
              <strong>Réduction</strong> : $Cu^2+ + 2e^- \rightarrow Cu$ (le
              cuivre gagne des électrons).
            </li>
          </ul>
          <div className="p-3 bg-purple-100 rounded border border-purple-200 mt-2">
            Moyen mnémotechnique : <strong>OIL RIG</strong> (Oxidation Is Loss,
            Reduction Is Gain).
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <Slider
          label="Avancement de la réaction"
          value={reactionProgress}
          onChange={setReactionProgress}
          min={0}
          max={1}
          step={0.01}
          unit=""
        />

        <div className="grid grid-cols-3 gap-4">
          <Metric
            label="n.o. (Fe)"
            value={Fe_finalOxidation.toFixed(2)}
            unit=""
          />
          <Metric
            label="e- transférés"
            value={(reactionProgress * 6).toFixed(1)}
            unit="mol"
          />
          <Metric
            label="n.o. (Cu)"
            value={Cu_finalOxidation.toFixed(2)}
            unit=""
          />
        </div>

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full border border-purple-200 rounded-xl bg-white shadow-inner"
        />

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="step" />
              <YAxis domain={[0, 3]} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="oxidationFe"
                name="Nombre d'oxydation Fe"
                fill="#dc2626"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="oxidationCu"
                name="Nombre d'oxydation Cu"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SimulationLayout>
  );
};
