import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";

export const SolubilityAndPrecipitation: React.FC = () => {
  // On utilise pConc (-log10(C)) pour pouvoir manipuler des petites concentrations
  const [pConc, setPConc] = useState(5); // Défaut: 10^-5 M
  const [temperature, setTemperature] = useState(25);

  const concentration = Math.pow(10, -pConc);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  // AgCl Ksp adjustment with temperature (Van 't Hoff approximation)
  const Ksp_ref = 1.8e-10;
  const Ksp = Ksp_ref * Math.exp((temperature - 25) * 0.05);

  // Q = [Ag+][Cl-]
  const Q = concentration * concentration;
  const isSaturated = Q > Ksp;
  const precipitateAmount = isSaturated ? concentration - Math.sqrt(Ksp) : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Fond de cuve
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, width, height);

      // --- LE BÉCHER ---
      const bx = 100,
        by = 80,
        bw = 180,
        bh = 200;

      // Dessin de l'eau
      const waterColor = isSaturated ? "#e2e8f0" : "#f0f9ff";
      ctx.fillStyle = waterColor;
      ctx.fillRect(bx, by, bw, bh);

      // Dessin du précipité au fond
      if (isSaturated) {
        const pHeight = Math.min(bh - 10, pConc < 5 ? 30 : 10);
        ctx.fillStyle = "#cbd5e1"; // Couleur grisâtre pour AgCl solide
        ctx.beginPath();
        ctx.moveTo(bx, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw - 5, by + bh - pHeight);
        ctx.lineTo(bx + 5, by + bh - pHeight);
        ctx.fill();

        ctx.fillStyle = "#475569";
        ctx.font = "bold 10px Arial";
        ctx.fillText("AgCl(s)", bx + bw / 2 - 20, by + bh - 5);
      }

      // Contour bécher
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);

      // --- DIAGRAMME LOGARITHMIQUE ---
      const dx = 350,
        dy = 80,
        dw = 300,
        dh = 200;

      // Axes log
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(dx, dy + dh);
      ctx.lineTo(dx + dw, dy + dh);
      ctx.moveTo(dx, dy + dh);
      ctx.lineTo(dx, dy);
      ctx.stroke();

      // Zone de précipitation (rouge/vert)
      const kspPos = ((Math.log10(Ksp) + 12) / 10) * dw; // Échelle de -12 à -2
      ctx.fillStyle = "#fef2f2";
      ctx.fillRect(dx + kspPos, dy, dw - kspPos, dh);
      ctx.fillStyle = "#f0fdf4";
      ctx.fillRect(dx, dy, kspPos, dh);

      // Ligne Ksp
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(dx + kspPos, dy);
      ctx.lineTo(dx + kspPos, dy + dh);
      ctx.stroke();
      ctx.setLineDash([]);

      // Point Q actuel
      const qPos = ((Math.log10(Q) + 12) / 10) * dw;
      ctx.fillStyle = isSaturated ? "#ef4444" : "#22c55e";
      ctx.beginPath();
      ctx.arc(dx + qPos, dy + dh / 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px Arial";
      ctx.fillText("Q", dx + qPos - 5, dy + dh / 2 - 15);
      ctx.fillText("Ksp", dx + kspPos - 10, dy - 10);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current!);
  }, [concentration, Ksp, Q, isSaturated, pConc]);

  return (
    <SimulationLayout
      title="Précipitation de l'AgCl"
      description="Observez l'équilibre entre les ions dissous et le solide."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold underline">Le produit de solubilité</h3>

          {/* Utilise du texte pur ici, pas d'accolades autour des formules chimiques */}
          <p>L'équilibre s'écrit : AgCl(s) ⇌ Ag+(aq) + Cl-(aq)</p>

          <p>
            Le produit ionique est <strong>Q = [Ag+][Cl-]</strong>.
          </p>

          <ul className="list-disc ml-5">
            <li>
              <strong>Q &lt; Ksp</strong> : Pas de précipité (Solution limpide).
            </li>
            <li>
              <strong>Q &gt; Ksp</strong> : Formation d'un solide blanc
              (Précipité).
            </li>
          </ul>

          <div className="p-2 bg-amber-50 border-l-4 border-amber-400">
            Note : La solubilité augmente généralement avec la température.
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Metric
            label="[Ag⁺]"
            value={concentration.toExponential(2)}
            unit="M"
          />
          <Metric label="Ksp" value={Ksp.toExponential(2)} unit="" />
        </div>

        <Slider
          label="Concentration (pC = -log[C])"
          value={pConc}
          onChange={setPConc}
          min={1}
          max={10}
          step={0.1}
          unit=""
        />
        <p className="text-xs text-slate-500 -mt-4 italic">
          Note: Plus pC est petit, plus la concentration est élevée.
        </p>

        <Slider
          label="Température"
          value={temperature}
          onChange={setTemperature}
          min={0}
          max={100}
          unit="°C"
        />

        <canvas
          ref={canvasRef}
          width={700}
          height={350}
          className="w-full bg-white rounded-xl border border-slate-200 shadow-inner"
        />

        <div
          className={`p-4 rounded-lg border-2 text-center font-bold ${isSaturated ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}
        >
          {isSaturated
            ? "⚠️ ÉTAT SURSATURÉ : PRÉCIPITATION"
            : "✅ ÉTAT SOUS-SATURÉ : SOLUTION LIMPIDE"}
        </div>
      </div>
    </SimulationLayout>
  );
};
