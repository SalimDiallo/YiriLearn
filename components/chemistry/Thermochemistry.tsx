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

export const Thermochemistry: React.FC = () => {
  const [mass, setMass] = useState(100);
  const [tempInitial, setTempInitial] = useState(20);
  const [tempFinal, setTempFinal] = useState(50);
  const [specificHeat, setSpecificHeat] = useState(4.18);
  const [history, setHistory] = useState<Array<{ temp: number; heat: number }>>(
    [],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  // Stockage des particules pour éviter qu'elles ne se réinitialisent à chaque rendu
  const particlesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number }>
  >([]);

  // Calculs de base
  const deltaT = tempFinal - tempInitial;
  const Q = mass * specificHeat * deltaT;
  const isEndothermic = Q >= 0;

  // Initialisation des positions des particules au montage
  useEffect(() => {
    particlesRef.current = Array.from({ length: 30 }, () => ({
      x: Math.random() * 100 + 90,
      y: Math.random() * 100 + 140,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
    }));
  }, []);

  // Mise à jour de l'historique pour le graphique
  useEffect(() => {
    const newData = { temp: tempFinal, heat: Math.round(Q) };
    setHistory((prev) => {
      const updated = [...prev, newData];
      return updated.slice(-20); // Garde les 20 derniers points
    });
  }, [tempFinal, Q]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // --- FOND ---
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, isEndothermic ? "#fffafb" : "#f0f9ff");
      bgGrad.addColorStop(1, isEndothermic ? "#fee2e2" : "#e0f2fe");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 20px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Bilan Énergétique (Calorimétrie)", width / 2, 35);

      // --- RÉCIPIENT ET PARTICULES ---
      const cX = 80,
        cY = 80,
        cW = 120,
        cH = 180;

      // Dessin du liquide
      ctx.fillStyle = isEndothermic
        ? "rgba(239, 68, 68, 0.15)"
        : "rgba(59, 130, 246, 0.15)";
      ctx.fillRect(cX + 5, cY + 40, cW - 10, cH - 45);

      // Animation des particules basée sur la température
      const speedFactor = 0.3 + tempFinal / 60;
      particlesRef.current.forEach((p) => {
        p.x += p.vx * speedFactor;
        p.y += p.vy * speedFactor;

        // Rebondissements sur les parois du bécher
        if (p.x < cX + 10 || p.x > cX + cW - 10) p.vx *= -1;
        if (p.y < cY + 50 || p.y > cY + cH - 10) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isEndothermic ? "#ef4444" : "#3b82f6";
        ctx.fill();
      });

      // Contour du bécher
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.strokeRect(cX, cY, cW, cH);

      // --- THERMOMÈTRE ---
      const tX = 240,
        tY = 80,
        tW = 30,
        tH = 180;
      ctx.fillStyle = "white";
      ctx.fillRect(tX, tY, tW, tH);
      ctx.strokeRect(tX, tY, tW, tH);

      const mercuryLevel = (tempFinal / 100) * tH;
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(tX + 4, tY + tH - mercuryLevel, tW - 8, mercuryLevel);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 14px Arial";
      ctx.fillText(`${tempFinal}°C`, tX + tW / 2, tY - 10);

      // --- DIAGRAMME D'ÉNERGIE (ENTHALPIE) ---
      const dX = 420,
        dY = 80,
        dH = 180;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dX, dY + dH);
      ctx.lineTo(dX, dY);
      ctx.stroke(); // Axe Vertical

      const hInit = 40;
      const hFinal = hInit + deltaT * 1.2; // Facteur visuel pour le diagramme

      // Barre État Initial
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(dX + 20, dY + dH - hInit, 50, hInit);
      ctx.font = "12px Arial";
      ctx.fillText("Initial", dX + 45, dY + dH + 20);

      // Barre État Final
      ctx.fillStyle = isEndothermic ? "#ef4444" : "#3b82f6";
      ctx.fillRect(dX + 110, dY + dH - hFinal, 50, hFinal);
      ctx.fillText("Final", dX + 135, dY + dH + 20);

      // Flèche de variation
      ctx.beginPath();
      ctx.moveTo(dX + 75, dY + dH - hInit);
      ctx.lineTo(dX + 105, dY + dH - hFinal);
      ctx.stroke();

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [tempFinal, deltaT, isEndothermic]);

  const handleReset = () => {
    setMass(100);
    setTempInitial(20);
    setTempFinal(50);
    setSpecificHeat(4.18);
    setHistory([]);
  };

  return (
    <SimulationLayout
      title="Thermochimie"
      description="Transferts d'énergie et loi de la calorimétrie."
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Énergie Thermique</h3>
          <p className="text-sm">
            La quantité de chaleur transférée est proportionnelle à la masse, à
            la variation de température et à la capacité thermique du milieu.
          </p>
          <div className="bg-slate-900 text-white p-4 rounded-lg font-mono text-center">
            $$Q = m \cdot c \cdot \Delta T$$
          </div>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>
              <strong>Q &gt; 0 :</strong> Réaction endothermique
            </li>
            <li>
              <strong>Q &lt; 0 :</strong> Réaction exothermique
            </li>
            <li>
              <strong>c (eau) :</strong> 4.18 J/(g·°C)
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Metric label="Variation ΔT" value={deltaT.toFixed(1)} unit=" °C" />
          <Metric
            label="Énergie Q"
            value={Math.abs(Q).toFixed(0)}
            unit=" Joules"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Slider
            label="Masse (m)"
            value={mass}
            onChange={setMass}
            min={10}
            max={500}
            unit=" g"
          />
          <Slider
            label="Capacité (c)"
            value={specificHeat}
            onChange={setSpecificHeat}
            min={0.1}
            max={10}
            step={0.1}
            unit=" J/g°C"
          />
          <Slider
            label="Temp. Initiale"
            value={tempInitial}
            onChange={setTempInitial}
            min={0}
            max={100}
            unit=" °C"
          />
          <Slider
            label="Temp. Finale"
            value={tempFinal}
            onChange={setTempFinal}
            min={0}
            max={100}
            unit=" °C"
          />
        </div>

        <button
          onClick={handleReset}
          className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium border border-slate-300"
        >
          🔄 Réinitialiser les paramètres
        </button>

        <Divider />

        <canvas
          ref={canvasRef}
          width={700}
          height={320}
          className="w-full border-2 border-slate-200 rounded-xl shadow-inner bg-white"
        />

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="temp"
                label={{
                  value: "Temp (°C)",
                  position: "insideBottom",
                  offset: -5,
                }}
              />
              <YAxis
                label={{
                  value: "Joules (Q)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="heat"
                stroke={isEndothermic ? "#ef4444" : "#3b82f6"}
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
