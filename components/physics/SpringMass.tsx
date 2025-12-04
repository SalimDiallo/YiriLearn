import React, { useState, useEffect } from 'react';
import { AIChat } from '../AIChat';
import { ControlPanel, Slider } from '../shared/Controls';
import { SimulationLayout } from '../shared/SimulationLayout';

export const SpringMass: React.FC = () => {
    const [k, setK] = useState(50);
    const [mass, setMass] = useState(2);
    const [displacement, setDisplacement] = useState(2);
    const [isPlaying, setIsPlaying] = useState(false);
    const [time, setTime] = useState(0);

    const getX = (t: number) => {
        const omega = Math.sqrt(k / mass);
        return displacement * Math.cos(omega * t);
    };

    const EffectLoop = ({ isPlaying, setTime }: any) => {
        useEffect(() => {
            let handle: number;
            const loop = () => {
                setTime((t: number) => t + 0.02);
                handle = requestAnimationFrame(loop);
            };
            if(isPlaying) handle = requestAnimationFrame(loop);
            return () => cancelAnimationFrame(handle);
        }, [isPlaying, setTime]);
        return null;
    };

    const TheoryContent = (
      <div>
        <h2>Hooke's Law & Simple Harmonic Motion</h2>
        <p>A mass attached to a spring executes Simple Harmonic Motion (SHM) when displaced from its equilibrium position.</p>
        
        <h3>Hooke's Law</h3>
        <p>The restoring force exerted by the spring is proportional to the displacement:</p>
        <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-lg">
          F = -kx
        </div>
        
        <h3>Angular Frequency & Period</h3>
        <p>The system oscillates with an angular frequency <em>ω</em>:</p>
        <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center">
          ω = √(k / m)
        </div>
        <p>The period <em>T</em> is given by:</p>
        <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center">
          T = 2π √(m / k)
        </div>
      </div>
    );

    return (
      <SimulationLayout
        title="Mass-Spring System"
        description="Visualize Hooke's Law and simple harmonic oscillation."
        theoryContent={TheoryContent}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-slate-300 border-r border-slate-400">
                    {Array.from({length: 20}).map((_, i) => (
                        <div key={i} className="w-full h-px bg-slate-400 my-4 transform -skew-y-12"></div>
                    ))}
                </div>

                <div className="w-full h-full flex items-center pl-8">
                     <svg width="100%" height="100" className="overflow-visible">
                        {(() => {
                            const currentX = getX(isPlaying ? time : 0);
                            const baseX = 200; 
                            const visualX = baseX + (currentX * 50); 
                            
                            const segments = 20;
                            const widthPerSeg = visualX / segments;
                            let path = `M 0 50 `;
                            for(let i=1; i<=segments; i++) {
                                path += `L ${i * widthPerSeg} ${i % 2 === 0 ? 30 : 70} `;
                            }

                            return (
                                <g>
                                    <path d={path} stroke="#475569" strokeWidth="4" fill="none" />
                                    <rect x={visualX} y={20} width={60} height={60} fill="#3b82f6" rx="4" stroke="#1d4ed8" strokeWidth="2" />
                                    <text x={visualX + 30} y={55} textAnchor="middle" fill="white" fontSize="12">{mass}kg</text>
                                </g>
                            );
                        })()}
                     </svg>
                </div>
                
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-slate-500 font-mono text-sm">
                    Time: {time.toFixed(2)}s
                </div>
            </div>

            <div className="lg:col-span-1">
                <ControlPanel 
                    title="Spring System" 
                    isPlaying={isPlaying} 
                    setIsPlaying={setIsPlaying}
                    onReset={() => setTime(0)}
                >
                    <Slider label="Spring Constant (k)" value={k} min={10} max={200} unit="N/m" onChange={setK} />
                    <Slider label="Mass" value={mass} min={0.5} max={10} unit="kg" onChange={setMass} />
                    <Slider label="Initial Displacement" value={displacement} min={-3} max={3} unit="m" onChange={setDisplacement} />
                </ControlPanel>
            </div>
            
            <div className="hidden lg:block lg:col-span-3">
                 <EffectLoop isPlaying={isPlaying} setTime={setTime} />
            </div>
            <AIChat 
                topic="Hooke's Law & Simple Harmonic Motion" 
                context="Mass on a spring simulation."
                getParams={() => ({ springConstant: k, mass, amplitude: displacement, period: (2 * Math.PI * Math.sqrt(mass/k)).toFixed(2) })}
            />
        </div>
      </SimulationLayout>
    );
};
