import React, { useState } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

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
    
    const h3o = Math.pow(10, -ph);
    const oh = Math.pow(10, -(14-ph));
    
    const totalVisualParticles = 50;
    const h3oCount = Math.round((h3o / (h3o + oh)) * totalVisualParticles);
    const ohCount = totalVisualParticles - h3oCount;

    const TheoryContent = (
      <div>
        <h2>The pH Scale</h2>
        <p>pH is a measure of how acidic or basic a water-based solution is.</p>
        
        <h3>Definition</h3>
        <p>pH is defined as the negative logarithm of the hydrogen ion concentration:</p>
        <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-lg">
          pH = -log[H₃O⁺]
        </div>
        
        <h3>Scale Range (0-14)</h3>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li><strong>pH &lt; 7: Acidic</strong> (High concentration of H₃O⁺ ions). Examples: Lemon, Vinegar.</li>
          <li><strong>pH = 7: Neutral</strong> (H₃O⁺ equals OH⁻). Example: Pure Water.</li>
          <li><strong>pH &gt; 7: Basic/Alkaline</strong> (High concentration of OH⁻ ions). Examples: Soap, Bleach.</li>
        </ul>
        <p className="mt-4 text-sm text-slate-500">The scale is logarithmic, meaning a pH change of 1 corresponds to a ten-fold change in ion concentration.</p>
      </div>
    );

    return (
      <SimulationLayout
          title="pH Scale"
          description="Explore acidity and alkalinity in everyday substances."
          theoryContent={TheoryContent}
      >
        <div className="flex flex-col gap-6 h-full p-4">
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative flex flex-col min-h-[300px]">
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
      </SimulationLayout>
    );
};
