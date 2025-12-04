import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw, Plus, Minus, Microscope } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AIChat } from '../AIChat';

// --- 1. Ideal Gas Law ---
export const IdealGas: React.FC = () => {
  const [temperature, setTemperature] = useState(300); // Kelvin
  const [pressure, setPressure] = useState(1); // Atm (visual proxy)
  const [volume, setVolume] = useState(100); // Container width %
  const [particles, setParticles] = useState<any[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize particles
  useEffect(() => {
    const initialParticles = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
      vx: (Math.random() - 0.5) * (temperature / 100),
      vy: (Math.random() - 0.5) * (temperature / 100),
      color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`
    }));
    setParticles(initialParticles);
  }, []);

  // Update loop
  useEffect(() => {
    let animationFrameId: number;
    
    const update = () => {
      setParticles(prev => prev.map(p => {
        let { x, y, vx, vy } = p;
        
        // Speed relates to temperature
        const speedMultiplier = Math.sqrt(temperature / 300); 
        
        // Move
        x += vx * speedMultiplier;
        y += vy * speedMultiplier;

        // Bounce walls (Volume adjusts width)
        // Container coordinate space is roughly 0-100 relative units
        if (x <= 0 || x >= volume) vx *= -1;
        if (y <= 0 || y >= 100) vy *= -1;

        // Keep inside
        x = Math.max(0, Math.min(x, volume));
        y = Math.max(0, Math.min(y, 100));

        return { ...p, x, y, vx, vy };
      }));
      
      // Calculate simplistic pressure: proportional to Temp / Volume
      setPressure((temperature / (volume + 10)) * 0.5);

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [temperature, volume]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
         <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 h-[400px] relative overflow-hidden flex items-center justify-start p-4">
            {/* Piston/Wall */}
            <div 
              className="absolute top-0 bottom-0 bg-slate-600 border-l-4 border-slate-400 transition-all duration-300 ease-out z-10 shadow-xl"
              style={{ left: `${volume}%`, width: '10px' }}
            >
              <div className="absolute top-1/2 -left-3 transform -translate-y-1/2 -rotate-90 text-white font-mono text-xs">PISTON</div>
            </div>

            {/* Particles */}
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
                <div className="text-xs text-slate-500 mt-1">PV = nRT relationship</div>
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
  );
};

// --- 2. Atom Builder ---
export const AtomBuilder: React.FC = () => {
    const [protons, setProtons] = useState(1);
    const [neutrons, setNeutrons] = useState(0);
    const [electrons, setElectrons] = useState(1);

    const getElementName = (p: number) => {
        const elements = ["", "Hydrogen", "Helium", "Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen", "Fluorine", "Neon"];
        return elements[p] || "Unknown";
    };

    const getStability = () => {
        const ratio = neutrons / protons;
        if(protons === 1) return neutrons < 2 ? "Stable" : "Unstable";
        if(ratio >= 1 && ratio <= 1.5) return "Stable";
        return "Unstable (Radioactive)";
    };

    const getCharge = () => protons - electrons;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center h-full">
            <div className="bg-slate-900 rounded-full aspect-square relative flex items-center justify-center overflow-hidden shadow-2xl border-4 border-slate-800">
                {/* Orbitals */}
                {[1, 2].map(shell => (
                    <div key={shell} className="absolute rounded-full border border-slate-700/50" 
                        style={{ width: `${shell * 40 + 20}%`, height: `${shell * 40 + 20}%` }} 
                    />
                ))}

                {/* Nucleus */}
                <div className="relative z-10 flex flex-wrap content-center justify-center w-16 h-16 bg-white/10 rounded-full animate-pulse">
                    {Array.from({length: protons}).map((_, i) => (
                        <div key={`p-${i}`} className="w-4 h-4 rounded-full bg-red-500 shadow-lg m-0.5 border border-red-300"></div>
                    ))}
                    {Array.from({length: neutrons}).map((_, i) => (
                        <div key={`n-${i}`} className="w-4 h-4 rounded-full bg-slate-400 shadow-lg m-0.5 border border-slate-300"></div>
                    ))}
                </div>

                {/* Electrons */}
                {Array.from({length: electrons}).map((_, i) => {
                    const shell = i < 2 ? 1 : 2;
                    const offset = i * (360/electrons);
                    const radius = shell * 40 + 10; // %
                    return (
                        <div 
                            key={`e-${i}`} 
                            className="absolute w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(96,165,250,0.8)]"
                            style={{
                                top: '50%', left: '50%',
                                transform: `rotate(${offset + Date.now()/50}deg) translate(${shell * 140}px) rotate(-${offset}deg)`,
                                animation: `orbit ${5 + shell * 2}s linear infinite`
                            }}
                        />
                    );
                })}
                 <style>{`
                    @keyframes orbit {
                        from { transform: rotate(0deg) translateX(100px) rotate(0deg); }
                        to { transform: rotate(360deg) translateX(100px) rotate(-360deg); }
                    }
                `}</style>
            </div>

            <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 text-center">
                    <h2 className="text-4xl font-bold text-slate-800 mb-2">{getElementName(protons)}</h2>
                    <div className="flex justify-center gap-4 text-sm font-mono text-slate-500">
                        <span className={`px-2 py-1 rounded ${getStability() === 'Stable' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {getStability()}
                        </span>
                        <span className="px-2 py-1 rounded bg-slate-100 text-slate-700">
                            Charge: {getCharge() > 0 ? '+' : ''}{getCharge()}
                        </span>
                        <span className="px-2 py-1 rounded bg-slate-100 text-slate-700">
                             Mass: {protons + neutrons}
                        </span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
                    <Counter label="Protons" color="bg-red-500" value={protons} onChange={setProtons} max={10} />
                    <Counter label="Neutrons" color="bg-slate-400" value={neutrons} onChange={setNeutrons} max={12} />
                    <Counter label="Electrons" color="bg-blue-400" value={electrons} onChange={setElectrons} max={10} />
                </div>
            </div>
            <AIChat 
                topic="Atomic Structure" 
                context="Building an atom with protons, neutrons, and electrons."
                getParams={() => ({ element: getElementName(protons), protons, neutrons, electrons, netCharge: getCharge(), stability: getStability() })}
            />
        </div>
    );
};

const Counter = ({ label, color, value, onChange, max }: any) => (
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${color}`}></div>
            <span className="font-medium text-slate-700">{label}</span>
        </div>
        <div className="flex items-center gap-3">
            <button onClick={() => onChange(Math.max(0, value - 1))} className="p-1 rounded bg-slate-100 hover:bg-slate-200"><Minus size={16}/></button>
            <span className="w-8 text-center font-bold">{value}</span>
            <button onClick={() => onChange(Math.min(max, value + 1))} className="p-1 rounded bg-slate-100 hover:bg-slate-200"><Plus size={16}/></button>
        </div>
    </div>
);

// --- 3. pH Scale ---
export const PhScale: React.FC = () => {
    const [ph, setPh] = useState(7);
    
    const getSubstance = (phVal: number) => {
        if(phVal <= 1) return { name: "Battery Acid", color: "#ef4444" };
        if(phVal <= 2) return { name: "Lemon Juice", color: "#f97316" };
        if(phVal <= 4) return { name: "Tomato Juice", color: "#eab308" };
        if(phVal <= 6) return { name: "Milk", color: "#84cc16" };
        if(phVal === 7) return { name: "Pure Water", color: "#22c55e" };
        if(phVal <= 9) return { name: "Egg", color: "#10b981" };
        if(phVal <= 11) return { name: "Stomach Tablets", color: "#06b6d4" };
        if(phVal <= 13) return { name: "Bleach", color: "#3b82f6" };
        return { name: "Drain Cleaner", color: "#6366f1" };
    };

    const currentSubstance = getSubstance(ph);
    
    // H3O+ concentration calculation (logarithmic visual)
    const h3o = Math.pow(10, -ph);
    const oh = Math.pow(10, -(14-ph));
    
    // Create random particles based on concentration for visualization
    // We cap the visual number for performance, but the ratio matters
    const totalVisualParticles = 50;
    const h3oCount = Math.round((h3o / (h3o + oh)) * totalVisualParticles);
    const ohCount = totalVisualParticles - h3oCount;

    return (
        <div className="flex flex-col gap-6 h-full">
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative flex flex-col">
                <div className="absolute inset-0 z-0 opacity-20 transition-colors duration-500" style={{ backgroundColor: currentSubstance.color }}></div>
                
                {/* Beaker View */}
                <div className="relative z-10 flex-1 flex items-center justify-center">
                    <div className="w-64 h-80 border-b-4 border-x-4 border-slate-300 rounded-b-xl relative bg-white/30 backdrop-blur-sm overflow-hidden">
                        <div className="absolute bottom-0 left-0 right-0 h-[80%] transition-colors duration-500 flex items-end justify-center pb-4 opacity-80" style={{ backgroundColor: currentSubstance.color }}>
                            {/* Particles */}
                            <div className="absolute inset-0 overflow-hidden">
                                {Array.from({length: h3oCount}).map((_, i) => (
                                    <div key={`h-${i}`} className="absolute w-2 h-2 rounded-full bg-red-600 animate-bounce" style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, animationDuration: `${Math.random()*2+1}s` }}></div>
                                ))}
                                {Array.from({length: ohCount}).map((_, i) => (
                                    <div key={`oh-${i}`} className="absolute w-3 h-3 rounded-full bg-blue-600 animate-bounce" style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, animationDuration: `${Math.random()*3+2}s` }}></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                     <label className="block text-lg font-bold text-slate-800 mb-2">pH Level: {ph}</label>
                     <input 
                       type="range" min="0" max="14" step="0.1" value={ph} 
                       onChange={(e) => setPh(parseFloat(e.target.value))}
                       className="w-full h-4 rounded-full appearance-none cursor-pointer"
                       style={{ background: 'linear-gradient(to right, #ef4444, #eab308, #22c55e, #3b82f6, #6366f1)' }}
                     />
                     <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                         <span>0 (Acidic)</span>
                         <span>7 (Neutral)</span>
                         <span>14 (Basic)</span>
                     </div>
                </div>

                <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <h3 className="text-xl font-bold text-slate-900">{currentSubstance.name}</h3>
                    <div className="flex justify-center gap-4 mt-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-600"></div>
                            <span>H₃O⁺ (Acid)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                            <span>OH⁻ (Base)</span>
                        </div>
                    </div>
                </div>
            </div>
            <AIChat 
                topic="pH Scale" 
                context="Visualizing acidity and basicity."
                getParams={() => ({ pH: ph, substance: currentSubstance.name, ionRatio: ph < 7 ? "More H3O+" : ph > 7 ? "More OH-" : "Balanced" })}
            />
        </div>
    );
};
