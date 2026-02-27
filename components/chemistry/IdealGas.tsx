import React, { useState, useEffect, useRef } from "react";
import { AIChat } from "../AIChat";
import { SimulationLayout } from "../shared/SimulationLayout";

export const IdealGas: React.FC = () => {
  const [temperature, setTemperature] = useState(300);
  const [volume, setVolume] = useState(80);
  const [pressure, setPressure] = useState(1);
  const [particles, setParticles] = useState<any[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialisation des particules
  useEffect(() => {
    const initialParticles = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      x: Math.random() * (volume - 5) + 2,
      y: Math.random() * 90 + 5,
      // Direction aléatoire, la magnitude sera gérée par la température
      angle: Math.random() * Math.PI * 2,
    }));
    setParticles(initialParticles);
  }, []);

  // Boucle d'animation
  useEffect(() => {
    let animationFrameId: number;

    const update = () => {
      setParticles((prev) =>
        prev.map((p) => {
          let { x, y, angle } = p;
          // Vitesse basée sur sqrt(T) pour être physiquement cohérent
          const speed = Math.sqrt(temperature) * 0.05;

          x += Math.cos(angle) * speed;
          y += Math.sin(angle) * speed;

          // Collisions avec rebonds
          let newAngle = angle;
          if (x <= 1) newAngle = Math.PI - angle;
          if (x >= volume - 2) newAngle = Math.PI - angle;
          if (y <= 2 || y >= 98) newAngle = -angle;

          // Contrainte pour ne pas sortir si le volume change brutalement
          x = Math.max(1, Math.min(x, volume - 2));
          y = Math.max(2, Math.min(y, 98));

          return { ...p, x, y, angle: newAngle };
        }),
      );

      // Pression = T / V (simplifié)
      setPressure((temperature / volume) * 0.25);
      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [temperature, volume]);

  // Gestion du glisser-déposer du piston
  const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e instanceof MouseEvent ? e.clientX : e.clientX;
    const relativeX = ((x - rect.left) / rect.width) * 100;
    setVolume(Math.max(15, Math.min(95, relativeX)));
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", () => setIsDragging(false));
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isDragging]);

  return (
    <SimulationLayout
      title="Loi des Gaz Parfaits"
      description="Poussez le piston manuellement pour ressentir la pression."
      theoryContent={
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Loi d'état : $PV = nRT$</h2>
          <p>
            En <strong>poussant le piston</strong>, vous réduisez l'espace
            disponible. Les particules frappent les parois plus souvent : la
            pression monte.
          </p>
          <div className="bg-slate-100 p-4 rounded-lg font-mono text-center text-2xl font-bold text-slate-800">
            P ∝ T / V
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
        <div className="lg:col-span-2">
          {/* Conteneur principal */}
          <div
            ref={containerRef}
            className="bg-slate-900 rounded-xl shadow-2xl border-4 border-slate-700 `h-[400px] relative overflow-hidden flex items-center"
          >
            {/* Le Piston Interactif */}
            <div
              onMouseDown={() => setIsDragging(true)}
              className={`absolute top-0 bottom-0 z-20 cursor-ew-resize flex items-center justify-center transition-shadow ${isDragging ? "bg-blue-500" : "bg-slate-500"}`}
              style={{
                left: `${volume}%`,
                width: "20px",
                boxShadow: isDragging
                  ? "0 0 20px rgba(59, 130, 246, 0.5)"
                  : "none",
                // Petit tremblement si la pression est haute
                transform: `translateX(${pressure > 1.5 ? (Math.random() - 0.5) * (pressure * 2) : 0}px)`,
              }}
            >
              <div className="w-1 h-12 bg-slate-300 rounded-full opacity-50" />
              <div className="absolute -top-8 bg-slate-800 text-white text-[10px] px-2 py-1 rounded border border-slate-600 font-bold whitespace-nowrap">
                POUSSEZ ICI
              </div>
            </div>

            {/* Zone du Gaz */}
            <div
              className="relative h-full transition-all duration-75"
              style={{
                width: `${volume}%`,
                backgroundColor: "rgba(30, 41, 59, 0.5)",
              }}
            >
              {particles.map((p) => (
                <div
                  key={p.id}
                  className="absolute rounded-full"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: "10px",
                    height: "10px",
                    backgroundColor: `hsl(${200 + temperature / 10}, 80%, 60%)`, // La couleur change avec T
                    boxShadow: `0 0 ${temperature / 50}px currentColor`,
                    transform: "translate(-50%, -50%)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Contrôles */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-6">
              Paramètres Physiques
            </h3>

            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-bold text-slate-600">
                    TEMPÉRATURE
                  </label>
                  <span className="font-mono font-bold text-red-500">
                    {temperature} K
                  </span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="600"
                  value={temperature}
                  onChange={(e) => setTemperature(parseInt(e.target.value))}
                  className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                <div className="text-xs text-slate-400 uppercase font-black mb-1">
                  Pression Interne
                </div>
                <div className="text-5xl font-black text-slate-800 font-mono tracking-tighter">
                  {pressure.toFixed(2)}
                  <span className="text-xl ml-2 text-slate-400">atm</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 italic">
                Note : Vous pouvez aussi ajuster le volume en glissant le piston
                bleu directement.
              </p>
            </div>
          </div>
        </div>

        <AIChat
          topic="Loi des gaz parfaits"
          context={`Volume: ${volume}%, Température: ${temperature}K, Pression: ${pressure.toFixed(2)}atm`}
          getParams={() => ({
            temperature,
            volume,
            pressure: pressure.toFixed(2),
            relationship: "PV = nRT",
          })}
        />
      </div>
    </SimulationLayout>
  );
};
