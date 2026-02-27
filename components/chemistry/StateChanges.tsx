import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";

export const StateChanges: React.FC = () => {
  const [temperature, setTemperature] = useState(20);
  const [pressure, setPressure] = useState(1);
  const [substance, setSubstance] = useState<"water" | "ethanol">("water");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  // Données physiques de base
  const baseSubstances = {
    water: { Tm: 0, Tv: 100, name: "Eau" },
    ethanol: { Tm: -114, Tv: 78.4, name: "Éthanol" },
  };

  // Ajustement des points de transition selon la pression (Loi de Clausius-Clapeyron simplifiée)
  // Tv augmente avec la pression, Tm bouge très peu (négligé ici pour la simplicité)
  const currentTv = baseSubstances[substance].Tv + (pressure - 1) * 25;
  const currentTm = baseSubstances[substance].Tm;

  let state = "Gaz";
  let phase = "gaseous";
  if (temperature <= currentTm) {
    state = "Solide";
    phase = "solid";
  } else if (temperature < currentTv) {
    state = "Liquide";
    phase = "liquid";
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // --- DIAGRAMME DE PHASE (HAUT) ---
      const dx = 100,
        dy = 100,
        dw = 500,
        dh = 40;
      // Échelle : -150°C à 200°C (350 degrés de large)
      const getX = (t: number) => dx + ((t + 150) / 350) * dw;

      // Zones
      ctx.fillStyle = "#dbeafe"; // Glace
      ctx.fillRect(dx, dy, getX(currentTm) - dx, dh);
      ctx.fillStyle = "#93c5fd"; // Eau
      ctx.fillRect(getX(currentTm), dy, getX(currentTv) - getX(currentTm), dh);
      ctx.fillStyle = "#fee2e2"; // Gaz
      ctx.fillRect(getX(currentTv), dy, dx + dw - getX(currentTv), dh);

      // Lignes de transition
      ctx.strokeStyle = "#1e40af";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(getX(currentTm), dy - 10);
      ctx.lineTo(getX(currentTm), dy + dh + 10);
      ctx.moveTo(getX(currentTv), dy - 10);
      ctx.lineTo(getX(currentTv), dy + dh + 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Curseur Température
      const tx = getX(temperature);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(tx, dy + dh + 5);
      ctx.lineTo(tx - 8, dy + dh + 20);
      ctx.lineTo(tx + 8, dy + dh + 20);
      ctx.fill();

      // --- REPRÉSENTATION MOLÉCULAIRE (BAS) ---
      const bx = 150,
        by = 220,
        bw = 400,
        bh = 150;
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(bx, by, bw, bh);

      if (phase === "solid") {
        ctx.fillStyle = "#60a5fa";
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 4; j++) {
            ctx.fillRect(bx + 110 + i * 22, by + 50 + j * 22, 18, 18);
          }
        }
      } else if (phase === "liquid") {
        ctx.fillStyle = "#3b82f6";
        const time = Date.now() * 0.002;
        for (let i = 0; i < 40; i++) {
          const px = bx + 20 + (Math.sin(i + time) * 0.5 + 0.5) * (bw - 40);
          const py = by + bh - 20 - (Math.cos(i * 0.8) * 0.5 + 0.5) * 60;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "#94a3b8";
        const time = Date.now() * 0.005;
        for (let i = 0; i < 20; i++) {
          const px =
            bx + 20 + (Math.cos(i * 1.5 + time) * 0.5 + 0.5) * (bw - 40);
          const py =
            by + 20 + (Math.sin(i * 2.1 + time) * 0.5 + 0.5) * (bh - 40);
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current!);
  }, [temperature, substance, pressure, currentTm, currentTv, phase]);

  return (
    <SimulationLayout
      title="Physique des États de la Matière"
      description="Influence de la température et de la pression sur les phases."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold underline">Diagramme de phase</h3>
          <p>
            Le passage d'un état à un autre dépend de l'agitation thermique :
          </p>
          <ul className="list-disc ml-5">
            <li>
              <strong>Solide :</strong> Liaisons fortes, structure ordonnée.
            </li>
            <li>
              <strong>Liquide :</strong> Liaisons faibles, désordre mobile.
            </li>
            <li>
              <strong>Gaz :</strong> Pas de liaisons, désordre total.
            </li>
          </ul>
          <p className="italic">
            Note : À haute pression, il faut plus de chaleur pour vaporiser un
            liquide.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSubstance("water")}
            className={`p-2 rounded border-2 ${substance === "water" ? "border-blue-500 bg-blue-50" : ""}`}
          >
            Eau (H₂O)
          </button>
          <button
            onClick={() => setSubstance("ethanol")}
            className={`p-2 rounded border-2 ${substance === "ethanol" ? "border-amber-500 bg-amber-50" : ""}`}
          >
            Éthanol
          </button>
        </div>

        <Slider
          label="Température"
          value={temperature}
          onChange={setTemperature}
          min={-150}
          max={200}
          unit="°C"
        />
        <Slider
          label="Pression"
          value={pressure}
          onChange={setPressure}
          min={0.1}
          max={5}
          step={0.1}
          unit=" atm"
        />

        <canvas
          ref={canvasRef}
          width={700}
          height={400}
          className="w-full bg-white rounded-xl border border-slate-200 shadow-inner"
        />

        <div className="grid grid-cols-3 gap-4">
          <Metric label="État actuel" value={state} unit="" />
          <Metric label="Fusion" value={currentTm} unit="°C" />
          <Metric label="Ébullition" value={currentTv.toFixed(1)} unit="°C" />
        </div>
      </div>
    </SimulationLayout>
  );
};
