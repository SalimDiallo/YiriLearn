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
      <h2>Ideal Gas Law</h2>
      <p>The Ideal Gas Law is the equation of state of a hypothetical ideal gas.</p>
      
      <h3>Equation</h3>
      <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-3xl font-bold text-slate-800">
        PV = nRT
      </div>
      <p>Where:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>P</strong> = Pressure</li>
        <li><strong>V</strong> = Volume</li>
        <li><strong>n</strong> = Amount of substance (moles)</li>
        <li><strong>R</strong> = Ideal Gas Constant</li>
        <li><strong>T</strong> = Absolute Temperature (Kelvin)</li>
      </ul>

      <h3>Key Relationships</h3>
      <ul className="list-disc pl-5 mt-4 space-y-2">
        <li><strong>Boyle's Law:</strong> If T is constant, P is inversely proportional to V (P ∝ 1/V).</li>
        <li><strong>Charles's Law:</strong> If P is constant, V is directly proportional to T (V ∝ T).</li>
        <li><strong>Gay-Lussac's Law:</strong> If V is constant, P is directly proportional to T (P ∝ T).</li>
      </ul>
    </div>
  );

  return (
    <SimulationLayout
        title="Ideal Gas Law"
        description="Explore the relationship between Pressure, Volume, and Temperature."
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
             <h3 className="font-bold text-slate-800 mb-4">Gas Properties</h3>
             
             <div className="space-y-6">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-2">Temperature (T): {temperature} K</label>
                 <input 
                   type="range" min="50" max="600" value={temperature} 
                   onChange={(e) => setTemperature(parseInt(e.target.value))}
                   className="w-full h-2 bg-red-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                 />
               </div>
               
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-2">Volume (V): {volume}%</label>
                 <input 
                   type="range" min="20" max="95" value={volume} 
                   onChange={(e) => setVolume(parseInt(e.target.value))}
                   className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                 />
               </div>

               <div className="p-4 bg-slate-100 rounded-lg">
                  <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Calculated Pressure</div>
                  <div className="text-3xl font-bold text-slate-800 font-mono">{pressure.toFixed(2)} <span className="text-lg text-slate-500">atm</span></div>
               </div>
             </div>
           </div>
        </div>
        <AIChat 
          topic="Ideal Gas Law" 
          context="Particles in a container with adjustable volume and temperature."
          getParams={() => ({ temperature, volume, estimatedPressure: pressure.toFixed(2), relationship: "PV = nRT" })}
        />
      </div>
    </SimulationLayout>
  );
};
