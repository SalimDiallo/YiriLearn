import React, { useState, useEffect, useRef } from 'react';
import { AIChat } from '../AIChat';
import { ControlPanel, Slider } from '../shared/Controls';
import { SimulationLayout } from '../shared/SimulationLayout';

export const WaveInterference: React.FC = () => {
    const [freq1, setFreq1] = useState(2);
    const [amp1, setAmp1] = useState(1);
    const [freq2, setFreq2] = useState(3);
    const [amp2, setAmp2] = useState(1);
    const [phase2, setPhase2] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const requestRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const draw = (t: number) => {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const width = canvas.width;
        const height = canvas.height;
        const centerY = height / 2;
        
        ctx.clearRect(0,0,width,height);
        
        // Draw grid
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();

        // Draw Wave 1 (Red)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)'; // Red
        ctx.lineWidth = 2;
        for(let x=0; x<width; x++) {
            const k = 0.05; // wave number
            const y = amp1 * 20 * Math.sin(k*x - freq1*t);
            if(x===0) ctx.moveTo(x, centerY + y);
            else ctx.lineTo(x, centerY + y);
        }
        ctx.stroke();

        // Draw Wave 2 (Blue)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)'; // Blue
        ctx.lineWidth = 2;
        for(let x=0; x<width; x++) {
            const k = 0.05;
            const y = amp2 * 20 * Math.sin(k*x - freq2*t + phase2);
            if(x===0) ctx.moveTo(x, centerY + y);
            else ctx.lineTo(x, centerY + y);
        }
        ctx.stroke();

        // Draw Superposition (Purple/Black)
        ctx.beginPath();
        ctx.strokeStyle = '#7c3aed'; // Violet
        ctx.lineWidth = 4;
        for(let x=0; x<width; x++) {
            const k = 0.05;
            const y1 = amp1 * 20 * Math.sin(k*x - freq1*t);
            const y2 = amp2 * 20 * Math.sin(k*x - freq2*t + phase2);
            const ySum = y1 + y2;
            if(x===0) ctx.moveTo(x, centerY + ySum);
            else ctx.lineTo(x, centerY + ySum);
        }
        ctx.stroke();
    };

    const animate = () => {
        setTime(prev => {
            const dt = 0.05;
            const newTime = prev + dt;
            draw(newTime);
            return newTime;
        });
        if(isPlaying) requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if(isPlaying) requestRef.current = requestAnimationFrame(animate);
        else {
            cancelAnimationFrame(requestRef.current!);
            draw(time);
        }
        return () => cancelAnimationFrame(requestRef.current!);
    }, [isPlaying]);

    useEffect(() => { draw(time) }, [freq1, amp1, freq2, amp2, phase2]);

    const TheoryContent = (
        <div>
            <h2>Wave Interference & Superposition</h2>
            <p>The <strong>Principle of Superposition</strong> states that when two or more waves overlap, the resultant displacement at any point is the algebraic sum of the displacements of the individual waves.</p>
            
            <h3>Constructive vs. Destructive</h3>
            <ul className="list-disc pl-5 space-y-2">
                <li><strong>Constructive Interference:</strong> Occurs when waves are in phase (peaks align with peaks). The amplitude increases.</li>
                <li><strong>Destructive Interference:</strong> Occurs when waves are out of phase (peaks align with troughs). The amplitude decreases or cancels out.</li>
            </ul>

            <h3>Mathematical Representation</h3>
            <p>If y₁(x,t) = A₁sin(kx - ω₁t) and y₂(x,t) = A₂sin(kx - ω₂t + φ), then:</p>
            <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-lg">
                y_total = y₁ + y₂
            </div>
            <p className="text-sm text-slate-500 mt-2">In this simulation, the Red and Blue lines are individual waves, and the Violet line is the resulting sum.</p>
        </div>
    );

    return (
        <SimulationLayout
            title="Wave Interference"
            description="Visualize the superposition of two waves traveling in the same direction."
            theoryContent={TheoryContent}
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 h-full">
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[400px] flex items-center justify-center">
                        <canvas ref={canvasRef} width={800} height={400} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex gap-4 mt-4 justify-center">
                         <div className="flex items-center gap-2">
                            <div className="w-4 h-1 bg-red-400 opacity-50"></div>
                            <span className="text-xs text-slate-500">Wave 1</span>
                         </div>
                         <div className="flex items-center gap-2">
                            <div className="w-4 h-1 bg-blue-400 opacity-50"></div>
                            <span className="text-xs text-slate-500">Wave 2</span>
                         </div>
                         <div className="flex items-center gap-2">
                            <div className="w-4 h-1 bg-violet-600"></div>
                            <span className="text-xs font-bold text-slate-700">Resultant</span>
                         </div>
                    </div>
                </div>
                <div className="lg:col-span-1 space-y-4">
                     <ControlPanel 
                        title="Wave Controls" 
                        isPlaying={isPlaying} 
                        setIsPlaying={setIsPlaying}
                        onReset={() => setTime(0)}
                    >
                        <div className="space-y-4 border-b border-slate-100 pb-4">
                            <h4 className="text-sm font-bold text-red-500">Wave 1</h4>
                            <Slider label="Frequency" value={freq1} min={1} max={10} step={0.5} unit="Hz" onChange={setFreq1} />
                            <Slider label="Amplitude" value={amp1} min={0} max={3} step={0.1} unit="" onChange={setAmp1} />
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-blue-500">Wave 2</h4>
                            <Slider label="Frequency" value={freq2} min={1} max={10} step={0.5} unit="Hz" onChange={setFreq2} />
                            <Slider label="Amplitude" value={amp2} min={0} max={3} step={0.1} unit="" onChange={setAmp2} />
                            <Slider label="Phase Shift" value={phase2} min={0} max={6.28} step={0.1} unit="rad" onChange={setPhase2} />
                        </div>
                    </ControlPanel>
                </div>
                <AIChat 
                    topic="Wave Superposition" 
                    context="Adding two sine waves together."
                    getParams={() => ({ freq1, amp1, freq2, amp2, phaseDifference: phase2.toFixed(2) })}
                />
            </div>
        </SimulationLayout>
    );
};