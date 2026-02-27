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
  ReferenceLine,
} from "recharts";

export const AcidBaseTitration: React.FC = () => {
  const [volume, setVolume] = useState(0);
  const [data, setData] = useState<
    Array<{ v: number; pH: number; indicator: string }>
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  const C_HCl = 0.1;
  const V_HCl = 25;
  const C_NaOH = 0.1;
  const n_HCl = C_HCl * V_HCl;
  const n_NaOH_added = C_NaOH * volume;
  const V_total = V_HCl + volume;

  const equivalencePoint = V_HCl;
  let pH = 0;
  let indicator = "";

  if (n_NaOH_added < n_HCl) {
    const n_HCl_remaining = n_HCl - n_NaOH_added;
    const [H] = [n_HCl_remaining / V_total];
    pH = -Math.log10(Math.max(H, 1e-14));
    indicator = "Red (acidic)";
  } else if (n_NaOH_added === n_HCl) {
    pH = 7;
    indicator = "Pink";
  } else {
    const n_NaOH_excess = n_NaOH_added - n_HCl;
    const [OH] = [n_NaOH_excess / V_total];
    const pOH = -Math.log10(Math.max(OH, 1e-14));
    pH = 14 - pOH;
    indicator = "Pink (basic)";
  }

  useEffect(() => {
    setData((prev) => {
      if (prev.length > 80) prev.shift();
      return [
        ...prev,
        {
          v: parseFloat(volume.toFixed(1)),
          pH: parseFloat(pH.toFixed(2)),
          indicator: indicator,
        },
      ];
    });
  }, [volume, pH, indicator]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;

      // Gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#fef3f2");
      bgGrad.addColorStop(1, "#fde8e5");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#7c2d12";
      ctx.font = "bold 21px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Titrage Acide-Base", width / 2, 35);

      // Burette simulation
      const buretteX = 60;
      const buretteY = 80;
      const buretteW = 50;
      const buretteH = 200;

      // Burette body - gradient
      const buretteGrad = ctx.createLinearGradient(
        buretteX,
        buretteY,
        buretteX + buretteW,
        buretteY,
      );
      buretteGrad.addColorStop(0, "#e8e8e8");
      buretteGrad.addColorStop(0.5, "#ffffff");
      buretteGrad.addColorStop(1, "#d0d0d0");
      ctx.fillStyle = buretteGrad;
      ctx.fillRect(buretteX, buretteY, buretteW, buretteH);

      // Burette outline
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.strokeRect(buretteX, buretteY, buretteW, buretteH);

      // NaOH solution level
      const maxVolumeInBurette = 50;
      const volumeRemaining = Math.max(0, maxVolumeInBurette - volume);
      const solutionHeight = (volumeRemaining / maxVolumeInBurette) * buretteH;

      // NaOH solution (gradient blue)
      const solutionGrad = ctx.createLinearGradient(
        buretteX,
        buretteY + buretteH - solutionHeight,
        buretteX,
        buretteY + buretteH,
      );
      solutionGrad.addColorStop(0, "rgba(96, 165, 250, 0.5)");
      solutionGrad.addColorStop(1, "rgba(30, 144, 255, 0.8)");
      ctx.fillStyle = solutionGrad;
      ctx.fillRect(
        buretteX + 2,
        buretteY + buretteH - solutionHeight,
        buretteW - 4,
        solutionHeight,
      );

      // Tip of burette
      ctx.beginPath();
      ctx.moveTo(buretteX + 10, buretteY + buretteH);
      ctx.lineTo(buretteX + buretteW - 10, buretteY + buretteH);
      ctx.lineTo(buretteX + buretteW / 2, buretteY + buretteH + 10);
      ctx.closePath();
      ctx.fillStyle = "#666";
      ctx.fill();

      // DROP indicator at tip
      if (volume % 1 > 0) {
        ctx.fillStyle = "rgba(30, 144, 255, 0.9)";
        ctx.beginPath();
        ctx.arc(
          buretteX + buretteW / 2,
          buretteY + buretteH + 12,
          4,
          0,
          2 * Math.PI,
        );
        ctx.fill();
      }

      // Volume label on burette
      ctx.fillStyle = "#333";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        `${volumeRemaining.toFixed(1)} mL`,
        buretteX + buretteW / 2,
        buretteY + 15,
      );
      ctx.fillText(
        `Added: ${volume.toFixed(1)} mL`,
        buretteX + buretteW / 2,
        buretteY + buretteH + 30,
      );

      // Beaker with HCl
      const beakerX = 200;
      const beakerY = 100;
      const beakerW = 120;
      const beakerH = 150;

      // Beaker outline (trapezoid)
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(beakerX, beakerY);
      ctx.lineTo(beakerX + beakerW, beakerY);
      ctx.lineTo(beakerX + beakerW + 15, beakerY + beakerH);
      ctx.lineTo(beakerX - 15, beakerY + beakerH);
      ctx.closePath();
      ctx.stroke();

      // Beaker content - gradient
      const contentGrad = ctx.createLinearGradient(
        beakerX,
        beakerY,
        beakerX,
        beakerY + beakerH,
      );
      if (pH < 4) {
        contentGrad.addColorStop(0, "rgba(255, 100, 80, 0.3)");
        contentGrad.addColorStop(1, "rgba(255, 60, 40, 0.6)");
      } else if (pH < 10) {
        contentGrad.addColorStop(0, "rgba(255, 200, 100, 0.3)");
        contentGrad.addColorStop(1, "rgba(255, 180, 80, 0.6)");
      } else {
        contentGrad.addColorStop(0, "rgba(100, 150, 255, 0.3)");
        contentGrad.addColorStop(1, "rgba(80, 130, 255, 0.6)");
      }
      ctx.fillStyle = contentGrad;
      ctx.beginPath();
      ctx.moveTo(beakerX, beakerY);
      ctx.lineTo(beakerX + beakerW, beakerY);
      ctx.lineTo(beakerX + beakerW + 15, beakerY + beakerH);
      ctx.lineTo(beakerX - 15, beakerY + beakerH);
      ctx.closePath();
      ctx.fill();

      // pH indicator color circle
      ctx.beginPath();
      ctx.arc(beakerX + beakerW / 2, beakerY + 30, 15, 0, 2 * Math.PI);
      if (pH < 4) {
        ctx.fillStyle = "#FF4444";
      } else if (pH < 14) {
        const hue = 120 * ((pH - 1) / 13);
        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
      } else {
        ctx.fillStyle = "#4444FF";
      }
      ctx.fill();
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#333";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.fillText("HCl 0.1M", beakerX + beakerW / 2, beakerY + beakerH + 30);
      ctx.fillText(
        `V = ${V_HCl} mL`,
        beakerX + beakerW / 2,
        beakerY + beakerH + 45,
      );

      // Info panels
      const infoY = height - 110;
      const panelW = (width - 80) / 2;

      // pH panel
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(20, infoY, panelW, 100);
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 2;
      ctx.strokeRect(20, infoY, panelW, 100);

      ctx.fillStyle = "#7c2d12";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "left";
      ctx.fillText("pH Actuel", 35, infoY + 25);
      ctx.font = "bold 28px Courier New";
      ctx.fillText(pH.toFixed(2), 35, infoY + 65);
      ctx.font = "11px Arial";
      ctx.fillText(indicator, 35, infoY + 85);

      // Status panel
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(20 + panelW + 20, infoY, panelW, 100);
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 2;
      ctx.strokeRect(20 + panelW + 20, infoY, panelW, 100);

      ctx.fillStyle = "#7c2d12";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "left";
      ctx.fillText("État de Titration", 45 + panelW, infoY + 25);

      ctx.font = "11px Arial";
      let status = "";
      if (volume < equivalencePoint) {
        const pct = (volume / equivalencePoint) * 100;
        status = `${pct.toFixed(1)}% de point équivalence`;
        ctx.fillStyle = "#dc2626";
      } else if (Math.abs(volume - equivalencePoint) < 0.2) {
        status = "✓ Point équivalence atteint!";
        ctx.fillStyle = "#16a34a";
      } else {
        const excess = volume - equivalencePoint;
        status = `${excess.toFixed(1)} mL en excès`;
        ctx.fillStyle = "#2563eb";
      }
      ctx.fillText(status, 45 + panelW, infoY + 60);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [volume, pH, equivalencePoint]);

  const handleReset = () => setVolume(0);

  return (
    <SimulationLayout
      title="Titrage Acide-Base"
      description="Courbes de titrage, point équivalence, indicateurs"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Titrage Acide-Base</h3>
          <p>
            Détermination de la concentration d'une solution acide ou basique.
          </p>
          <div className="bg-red-50 p-4 rounded-lg border border-red-300 space-y-2">
            <p className="text-sm">
              <strong>À l'équivalence:</strong> n(acide) = n(base)
            </p>
            <p className="text-sm">n = C × V</p>
          </div>
          <h4 className="font-semibold mt-4">Courbe de titrage HCl/NaOH:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>
              <strong>Début:</strong> pH bas (acidique)
            </li>
            <li>
              <strong>Au cours:</strong> Augmentation lente du pH
            </li>
            <li>
              <strong>Équivalence:</strong> pH = 7 (saut brusque)
            </li>
            <li>
              <strong>Excès:</strong> pH alcalin
            </li>
          </ul>
          <h4 className="font-semibold mt-4">Indicateurs courants:</h4>
          <ul className="text-sm space-y-1">
            <li>
              • <strong>Phénolphtaléine:</strong> Rouge (pH &lt; 8.2) → Rose (pH
              &gt; 8.2)
            </li>
            <li>
              • <strong>Hélianthine:</strong> Rouge (pH &lt; 3.1) → Jaune (pH
              &gt; 4.4)
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <Slider
          label="Volume NaOH ajouté"
          value={volume}
          onChange={setVolume}
          min={0}
          max={50}
          step={0.5}
          unit="mL"
        />

        <button
          onClick={handleReset}
          className="w-full py-3 px-4 bg-linear-to-r from-orange-600 to-red-700 text-white rounded-lg hover:from-orange-700 hover:to-red-800 font-bold text-lg shadow-lg"
        >
          🔄 Réinitialiser le titrage
        </button>

        <Divider />

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full border-2 border-orange-400 rounded-lg shadow-lg bg-white"
        />

        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="v"
              stroke="#666"
              label={{
                value: "Volume NaOH ajouté (mL)",
                position: "insideBottom",
                offset: -5,
              }}
            />
            <YAxis
              stroke="#666"
              domain={[1, 13]}
              label={{ value: "pH", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "2px solid #666",
              }}
            />
            <Legend />
            <ReferenceLine
              y={7}
              stroke="#666"
              strokeDasharray="5 5"
              label="Neutralité"
            />
            <ReferenceLine
              x={equivalencePoint}
              stroke="#ef4444"
              strokeDasharray="5 5"
              label="Point équivalence"
            />
            <Line
              type="monotone"
              dataKey="pH"
              stroke="#dc2626"
              strokeWidth={3}
              name="pH"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </SimulationLayout>
  );
};
