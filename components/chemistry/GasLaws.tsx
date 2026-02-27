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
  ResponsiveContainer,
} from "recharts";

export const GasLaws: React.FC = () => {
  // États de base : on ne contrôle plus la pression directement
  const [volume, setVolume] = useState(12);
  const [temperature, setTemperature] = useState(300);
  const [moles, setMoles] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [data, setData] = useState<Array<{ P: number; V: number; T: number }>>(
    [],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number }>
  >([]);
  const R = 0.0821;

  // Calcul de la pression comme conséquence physique
  const pressure = (moles * R * temperature) / volume;

  // Initialisation/Mise à jour des particules
  useEffect(() => {
    const count = Math.max(10, Math.round(moles * 15));
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * (volume * 10) + 50,
      y: Math.random() * 100 + 50,
      vx: (Math.random() - 0.5) * (temperature / 50),
      vy: (Math.random() - 0.5) * (temperature / 50),
    }));
  }, [moles]);

  // Enregistrement des données pour le graph
  useEffect(() => {
    const timer = setInterval(() => {
      setData((prev) => {
        const newData = [
          ...prev,
          { P: Number(pressure.toFixed(2)), V: volume, T: temperature },
        ];
        return newData.slice(-40);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [pressure, volume, temperature]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      // Conversion position X -> Volume (entre 5 et 25 L)
      const newVol = Math.max(5, Math.min(25, (x - 50) / 15));
      setVolume(newVol);
    };

    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    const animate = () => {
      const { width, height } = canvas;
      const boxX = 50,
        boxY = 60;
      const boxW = volume * 15;
      const boxH = 150;

      ctx.clearRect(0, 0, width, height);

      // --- DESSIN DU RÉCIPIENT (Style Schéma) ---
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      // --- LE PISTON INTERACTIF ---
      ctx.fillStyle = isDragging ? "#3b82f6" : "#64748b";
      ctx.fillRect(boxX + boxW - 5, boxY - 10, 15, boxH + 20);
      ctx.strokeRect(boxX + boxW - 5, boxY - 10, 15, boxH + 20);

      // Poignée du piston
      ctx.beginPath();
      ctx.moveTo(boxX + boxW + 10, boxY + boxH / 2);
      ctx.lineTo(boxX + boxW + 50, boxY + boxH / 2);
      ctx.stroke();

      // Texte indicateur sur le piston
      if (!isDragging) {
        ctx.fillStyle = "#64748b";
        ctx.font = "12px Arial";
        ctx.fillText("◄ GLISSER ►", boxX + boxW - 15, boxY - 20);
      }

      // --- MISE À JOUR ET DESSIN PARTICULES ---
      const speedFactor = temperature / 200;
      particlesRef.current.forEach((p) => {
        p.x += p.vx * speedFactor;
        p.y += p.vy * speedFactor;

        // Collisions simples
        if (p.x < boxX) {
          p.x = boxX;
          p.vx *= -1;
        }
        if (p.x > boxX + boxW) {
          p.x = boxX + boxW;
          p.vx *= -1;
        }
        if (p.y < boxY) {
          p.y = boxY;
          p.vy *= -1;
        }
        if (p.y > boxY + boxH) {
          p.y = boxY + boxH;
          p.vy *= -1;
        }

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // --- INDICATEUR DE PRESSION VISUEL ---
      const pressureIntensity = Math.min(pressure * 20, 150);
      ctx.fillStyle = `rgb(${150 + pressureIntensity}, ${150 - pressureIntensity}, 100)`;
      ctx.fillRect(20, boxY + boxH - pressureIntensity, 10, pressureIntensity);
      ctx.font = "bold 12px Arial";
      ctx.fillText("P", 20, boxY - 10);

      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      cancelAnimationFrame(animationId);
    };
  }, [volume, temperature, isDragging, pressure]);

  return (
    <SimulationLayout
      title="Laboratoire de Gaz"
      description="Manipulez directement le piston pour observer les changements de pression."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold">Loi d'état : $PV = nRT$</h3>
          <p>
            En poussant le piston, vous diminuez le <strong>Volume (V)</strong>,
            ce qui augmente la fréquence des chocs des particules (la{" "}
            <strong>Pression P</strong>).
          </p>
          <p>
            En chauffant, vous augmentez l'<strong>Énergie Cinétique</strong> :
            les particules vont plus vite.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
            <Slider
              label="Chauffer le gaz (T)"
              value={temperature}
              onChange={setTemperature}
              min={100}
              max={600}
              unit="K"
            />
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <Slider
              label="Ajouter de la matière (n)"
              value={moles}
              onChange={setMoles}
              min={0.1}
              max={5}
              step={0.1}
              unit="mol"
            />
          </div>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={700}
            height={300}
            onMouseDown={() => setIsDragging(true)}
            className="w-full bg-slate-50 border-2 border-slate-300 rounded cursor-grab active:cursor-grabbing"
          />
          <div className="absolute top-4 right-4 flex gap-4">
            <Metric label="Pression" value={pressure.toFixed(2)} unit="atm" />
            <Metric label="Volume" value={volume.toFixed(1)} unit="L" />
          </div>
        </div>

        <Divider />

        <div className="`h-[250px] w-full">
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="V"
                label={{
                  value: "Volume",
                  position: "insideBottom",
                  offset: -5,
                }}
              />
              <YAxis
                label={{
                  value: "Pression",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="P"
                stroke="#ef4444"
                strokeWidth={2}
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
