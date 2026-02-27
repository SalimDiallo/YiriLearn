import React, { useState, useEffect, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
// @ts-ignore (Si AIChat n'est pas encore typé)
import { AIChat } from "../AIChat";
import { ControlPanel, Slider } from "../shared/Controls";
import { SimulationLayout } from "../shared/SimulationLayout";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: "A" | "B" | "Product";
}

export const ReactionRate: React.FC = () => {
  const [temp, setTemp] = useState(300);
  const [concentration, setConcentration] = useState(20);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<{ t: number; product: number }[]>([]);
  const [time, setTime] = useState(0);

  const reset = useCallback(() => {
    const initParticles: Particle[] = [];
    for (let i = 0; i < concentration; i++) {
      initParticles.push({
        id: i,
        x: Math.random() * 90 + 5,
        y: Math.random() * 90 + 5,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        type: Math.random() > 0.5 ? "A" : "B",
      });
    }
    setParticles(initParticles);
    setProductCount(0);
    setTime(0);
    setHistory([{ t: 0, product: 0 }]);
    setIsPlaying(false);
  }, [concentration]);

  useEffect(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // 1. Incrémenter le temps
      setTime((t) => t + 1);

      setParticles((prev) => {
        const speedFactor = temp / 200;
        const activationEnergy = 500;

        let newParticles = prev.map((p) => {
          let nextX = p.x + p.vx * speedFactor;
          let nextY = p.y + p.vy * speedFactor;

          let newVx = p.vx;
          let newVy = p.vy;

          if (nextX <= 0 || nextX >= 100) newVx *= -1;
          if (nextY <= 0 || nextY >= 100) newVy *= -1;

          return {
            ...p,
            vx: newVx,
            vy: newVy,
            x: Math.max(0, Math.min(100, nextX)),
            y: Math.max(0, Math.min(100, nextY)),
          };
        });

        // 2. Collisions et Réactions
        for (let i = 0; i < newParticles.length; i++) {
          for (let j = i + 1; j < newParticles.length; j++) {
            const p1 = newParticles[i];
            const p2 = newParticles[j];

            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 4) {
              // Rayon de collision
              if (
                (p1.type === "A" && p2.type === "B") ||
                (p1.type === "B" && p2.type === "A")
              ) {
                // Seuil Arrhenius simplifié
                if (temp > Math.random() * activationEnergy + 100) {
                  newParticles[i].type = "Product";
                  newParticles[j].type = "Product";
                }
              }
              // Rebond simple
              [newParticles[i].vx, newParticles[j].vx] = [
                newParticles[j].vx,
                newParticles[i].vx,
              ];
              [newParticles[i].vy, newParticles[j].vy] = [
                newParticles[j].vy,
                newParticles[i].vy,
              ];
            }
          }
        }

        // 3. Mise à jour de l'historique (basée sur le nouvel état)
        const currentProducts = newParticles.filter(
          (p) => p.type === "Product",
        ).length;
        setProductCount(currentProducts);
        setHistory((h) => [
          ...h.slice(-50),
          { t: Date.now(), product: currentProducts },
        ]);

        return newParticles;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, temp]); // Retrait de 'time' des dépendances pour éviter le spam

  return (
    <SimulationLayout
      title="Théorie des Collisions"
      description="Lien entre température, énergie cinétique et vitesse de réaction."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="text-lg font-semibold">Loi d'Arrhenius</h3>
          <div className="bg-slate-800 text-green-400 p-3 rounded font-mono text-center">
            k = A · exp(-Ea / RT)
          </div>
          <ul className="list-disc ml-4 space-y-2">
            <li>
              <strong>T (Température) :</strong> Augmente l'agitation.
            </li>
            <li>
              <strong>Ea (Activation) :</strong> Barrière d'énergie à franchir.
            </li>
            <li>
              <strong>R :</strong> Constante universelle des gaz parfaits.
            </li>
          </ul>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Container de réaction */}
          <div className="bg-slate-900 rounded-xl relative `h-[350px] overflow-hidden border-4 border-slate-700 shadow-2xl">
            {particles.map((p) => (
              <div
                key={p.id}
                className="absolute w-3 h-3 rounded-full transition-transform duration-75 ease-linear"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  backgroundColor:
                    p.type === "A"
                      ? "#3b82f6"
                      : p.type === "B"
                        ? "#ef4444"
                        : "#22c55e",
                  transform: "translate(-50%, -50%)",
                  boxShadow: p.type === "Product" ? "0 0 12px #22c55e" : "none",
                  zIndex: p.type === "Product" ? 10 : 1,
                }}
              />
            ))}
          </div>

          {/* Graphique de progression */}
          <div className="`h-[200px] bg-white rounded-xl border border-slate-200 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="t" hide />
                <YAxis domain={[0, concentration]} />
                <Tooltip labelFormatter={() => "Progression"} />
                <Area
                  type="monotone"
                  dataKey="product"
                  stroke="#22c55e"
                  fill="#dcfce7"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Panneau de contrôle */}
        <div className="lg:col-span-1">
          <ControlPanel
            title="Paramètres"
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            onReset={reset}
          >
            <div className="mb-6">
              <div className="flex justify-between mb-1">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Rendement
                </span>
                <span className="text-xs font-bold text-green-600">
                  {((productCount / concentration) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-green-500 h-full transition-all duration-500"
                  style={{ width: `${(productCount / concentration) * 100}%` }}
                ></div>
              </div>
            </div>

            <Slider
              label="Température"
              value={temp}
              min={100}
              max={600}
              unit="K"
              onChange={setTemp}
            />

            <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-blue-700 border border-blue-100">
              <strong>Note :</strong> À {temp}K, les particules ont une énergie
              cinétique moyenne de $E_c = \frac{3}
              {2} k_B T$.
            </div>
          </ControlPanel>
        </div>
      </div>
    </SimulationLayout>
  );
};
