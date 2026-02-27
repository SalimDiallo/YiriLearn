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

export const ReactionKinetics: React.FC = () => {
  const [temperature, setTemperature] = useState(300);
  const [hasCatalyst, setHasCatalyst] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<Array<{ t: number; progress: number }>>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const Ea_normal = 50; // Ajusté pour une simulation plus fluide
  const Ea_catalyst = 25;
  const R = 8.314 / 1000;

  const currentEa = hasCatalyst ? Ea_catalyst : Ea_normal;
  // Facteur de fréquence A arbitraire pour le visuel
  const k = 0.5 * Math.exp(-currentEa / (R * temperature));
  const progress = 100 * (1 - Math.exp(-k * time));

  // Gestion du temps et des données du graphique
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (time < 100) {
      interval = setInterval(() => {
        setTime((prev) => {
          const next = prev + 0.5;
          if (next % 2 === 0) {
            // On enregistre un point toutes les 2s
            setData((d) => [
              ...d.slice(-40),
              { t: next, progress: parseFloat(progress.toFixed(1)) },
            ]);
          }
          return next;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [time, progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // --- 1. DIAGRAMME D'ÉNERGIE (Gauche) ---
      const dX = 50,
        dY = 50,
        dW = 300,
        dH = 200;
      ctx.strokeStyle = "#4b5563";
      ctx.beginPath();
      ctx.moveTo(dX, dY);
      ctx.lineTo(dX, dY + dH);
      ctx.lineTo(dX + dW, dY + dH);
      ctx.stroke();

      // Courbe d'énergie
      ctx.beginPath();
      ctx.moveTo(dX, dY + dH - 50);
      ctx.bezierCurveTo(
        dX + dW / 2,
        dY + dH - 50 - currentEa * 2,
        dX + dW / 2,
        dY + dH - 50 - currentEa * 2,
        dX + dW,
        dY + dH - 80,
      );
      ctx.strokeStyle = hasCatalyst ? "#10b981" : "#ef4444";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#4b5563";
      ctx.font = "12px Arial";
      ctx.fillText("Énergie d'activation (Ea)", dX + 10, dY + 20);

      // --- 2. SIMULATION MOLÉCULAIRE (Droite) ---
      const sX = 400,
        sY = 50,
        sW = 250,
        sH = 200;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(sX, sY, sW, sH);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(sX, sY, sW, sH);

      // Particules (Billes)
      const particleCount = 15;
      const speedScale = temperature / 100;
      for (let i = 0; i < particleCount; i++) {
        const pX = sX + (Math.sin(time * speedScale + i) * 100 + 125);
        const pY = sY + (Math.cos(time * speedScale * 0.8 + i) * 80 + 100);

        ctx.fillStyle =
          i < (progress / 100) * particleCount ? "#10b981" : "#3b82f6";
        ctx.beginPath();
        ctx.arc(pX, pY, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "center";
      ctx.fillText("Chocs moléculaires", sX + sW / 2, sY + sH + 20);
      ctx.font = "italic 11px Arial";
      ctx.fillText(
        `Vitesse ∝ √T (${speedScale.toFixed(1)}x)`,
        sX + sW / 2,
        sY + sH + 35,
      );
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [temperature, hasCatalyst, time, currentEa, progress]);

  return (
    <SimulationLayout
      title="Cinétique Chimique"
      description="Observez comment la température et les catalyseurs modifient la barrière d'énergie."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="text-lg font-semibold">Loi d'Arrhenius</h3>
          <div className="bg-slate-800 text-green-400 p-3 rounded font-mono text-center">
            k = A · exp(-Ea / RT)
          </div>
          <ul className="list-disc ml-4 space-y-2">
            <li>
              <strong>Température (T) :</strong> Augmente l'énergie cinétique
              des molécules.
            </li>
            <li>
              <strong>Catalyseur :</strong> Offre un nouveau chemin avec une{" "}
              <strong>Ea (Énergie d'activation)</strong> plus faible.
            </li>
          </ul>
          <p className="italic text-xs text-slate-500">
            Note : Ea est exprimée ici en kJ/mol.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Slider
            label="Température"
            value={temperature}
            onChange={(v) => {
              setTemperature(v);
              setTime(0);
              setData([]);
            }}
            min={200}
            max={600}
            step={10}
            unit="K"
          />
          <div className="flex flex-col justify-center bg-white p-4 rounded-xl border border-slate-200">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasCatalyst}
                onChange={(e) => {
                  setHasCatalyst(e.target.checked);
                  setTime(0);
                  setData([]);
                }}
                className="form-checkbox h-5 w-5 text-green-500"
              />
              <span className="font-bold text-slate-700">
                Ajouter un Catalyseur
              </span>
            </label>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full bg-white rounded-xl shadow-inner border border-slate-200"
        />

        <div className="grid grid-cols-3 gap-4">
          <Metric label="Constante k" value={k.toFixed(4)} unit="s⁻¹" />
          <Metric
            label="Ea actuelle"
            value={currentEa.toString()}
            unit="kJ/mol"
          />
          <Metric label="Progression" value={progress.toFixed(1)} unit="%" />
        </div>

        <Divider />

        <div className="h-64 w-full">
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="t"
                label={{
                  value: "Temps (s)",
                  position: "insideBottom",
                  offset: -5,
                }}
              />
              <YAxis
                domain={[0, 100]}
                label={{ value: "%", angle: -90, position: "insideLeft" }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="progress"
                stroke="#8b5cf6"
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
