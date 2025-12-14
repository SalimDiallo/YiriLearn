import React, { useState, useEffect, useRef } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

export const IdealGas: React.FC = () => {
  const [temperature, setTemperature] = useState(300);
  const [pressure, setPressure] = useState(1);
  const [volume, setVolume] = useState(100);
  const [particles, setParticles] = useState<any[]>([]);

  // Initialize particles
  useEffect(() => {
    const initialParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
      vx: (Math.random() - 0.5) * (temperature / 100),
      vy: (Math.random() - 0.5) * (temperature / 100),
      color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`
    }));
    setParticles(initialParticles);
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    const update = () => {
      setParticles(prev => prev.map(p => {
        let { x, y, vx, vy } = p;
        const speedMultiplier = Math.sqrt(temperature / 300);
        x += vx * speedMultiplier;
        y += vy * speedMultiplier;

        if (x <= 0 || x >= volume) vx *= -1;
        if (y <= 0 || y >= 100) vy *= -1;

        x = Math.max(0, Math.min(x, volume));
        y = Math.max(0, Math.min(y, 100));

        return { ...p, x, y, vx, vy };
      }));
      setPressure((temperature / (volume + 10)) * 0.5);
      animationFrameId = requestAnimationFrame(update);
    };
    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [temperature, volume]);

  const TheoryContent = (
    <div>
      <h2>Loi des Gaz Parfaits</h2>
      <p>La loi des gaz parfaits est l'équation d'état d'un gaz idéal hypothétique.</p>

      <h3>Équation</h3>
      <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-3xl font-bold text-slate-800">
        PV = nRT
      </div>
      <p>Où :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>P</strong> = Pression</li>
        <li><strong>V</strong> = Volume</li>
        <li><strong>n</strong> = Quantité de matière (moles)</li>
        <li><strong>R</strong> = Constante des gaz parfaits</li>
        <li><strong>T</strong> = Température absolue (Kelvin)</li>
      </ul>

      <h3>Relations Importantes</h3>
      <ul className="list-disc pl-5 mt-4 space-y-2">
        <li><strong>Loi de Boyle :</strong> Si T est constante, P est inversement proportionnelle à V (P ∝ 1/V).</li>
        <li><strong>Loi de Charles :</strong> Si P est constante, V est directement proportionnel à T (V ∝ T).</li>
        <li><strong>Loi de Gay-Lussac :</strong> Si V est constant, P est directement proportionnelle à T (P ∝ T).</li>
      </ul>

      <h3>Application</h3>
      <p className="mt-4">Observez comment les particules se déplacent plus rapidement à température élevée, augmentant ainsi les collisions avec les parois et donc la pression.</p>
    </div>
  );

  return (
    <SimulationLayout
      title="Loi des Gaz Parfaits"
      description="Explorez la relation entre Pression, Volume et Température."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
        <div className="lg:col-span-2">
          <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 h-[400px] relative overflow-hidden flex items-center justify-start p-4">
            <div
              className="absolute top-0 bottom-0 bg-slate-600 border-l-4 border-slate-400 transition-all duration-300 ease-out z-10 shadow-xl"
              style={{ left: `${volume}%`, width: '10px' }}
            >
              <div className="absolute top-1/2 -left-3 transform -translate-y-1/2 -rotate-90 text-white font-mono text-xs">PISTON</div>
            </div>

            <div className="relative w-full h-full">
              {particles.map(p => (
                <div
                  key={p.id}
                  className="absolute rounded-full shadow-sm"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: '12px',
                    height: '12px',
                    backgroundColor: p.color,
                    transform: 'translate(-50%, -50%)'
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4">Propriétés du gaz</h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Température (T) : {temperature} K</label>
                <input
                  type="range" min="50" max="600" value={temperature}
                  onChange={(e) => setTemperature(parseInt(e.target.value))}
                  className="w-full h-2 bg-red-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Volume (V) : {volume}%</label>
                <input
                  type="range" min="20" max="95" value={volume}
                  onChange={(e) => setVolume(parseInt(e.target.value))}
                  className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="p-4 bg-slate-100 rounded-lg">
                <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Pression calculée</div>
                <div className="text-3xl font-bold text-slate-800 font-mono">{pressure.toFixed(2)} <span className="text-lg text-slate-500">atm</span></div>
              </div>
            </div>
          </div>
        </div>
        <AIChat
          topic="Loi des gaz parfaits"
          context="Particules dans un conteneur avec volume et température ajustables."
          getParams={() => ({ temperature, volume, estimatedPressure: pressure.toFixed(2), relationship: "PV = nRT" })}
        />
      </div>
    </SimulationLayout>
  );
};
