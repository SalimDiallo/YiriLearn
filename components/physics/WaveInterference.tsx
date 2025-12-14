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
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;
        const centerY = height / 2;

        ctx.clearRect(0, 0, width, height);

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
        for (let x = 0; x < width; x++) {
            const k = 0.05; // wave number
            const y = amp1 * 20 * Math.sin(k * x - freq1 * t);
            if (x === 0) ctx.moveTo(x, centerY + y);
            else ctx.lineTo(x, centerY + y);
        }
        ctx.stroke();

        // Draw Wave 2 (Blue)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)'; // Blue
        ctx.lineWidth = 2;
        for (let x = 0; x < width; x++) {
            const k = 0.05;
            const y = amp2 * 20 * Math.sin(k * x - freq2 * t + phase2);
            if (x === 0) ctx.moveTo(x, centerY + y);
            else ctx.lineTo(x, centerY + y);
        }
        ctx.stroke();

        // Draw Superposition (Purple/Black)
        ctx.beginPath();
        ctx.strokeStyle = '#7c3aed'; // Violet
        ctx.lineWidth = 4;
        for (let x = 0; x < width; x++) {
            const k = 0.05;
            const y1 = amp1 * 20 * Math.sin(k * x - freq1 * t);
            const y2 = amp2 * 20 * Math.sin(k * x - freq2 * t + phase2);
            const ySum = y1 + y2;
            if (x === 0) ctx.moveTo(x, centerY + ySum);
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
        if (isPlaying) requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if (isPlaying) requestRef.current = requestAnimationFrame(animate);
        else {
            cancelAnimationFrame(requestRef.current!);
            draw(time);
        }
        return () => cancelAnimationFrame(requestRef.current!);
    }, [isPlaying]);

    useEffect(() => { draw(time) }, [freq1, amp1, freq2, amp2, phase2]);

    const TheoryContent = (
        <div>
            <h2>Interférence & Superposition des Ondes</h2>
            <p>Le <strong>Principe de Superposition</strong> stipule que lorsque deux ondes ou plus se chevauchent, le déplacement résultant en tout point est la somme algébrique des déplacements des ondes individuelles.</p>

            <h3>Interférence Constructive vs Destructive</h3>
            <ul className="list-disc pl-5 space-y-2">
                <li><strong>Interférence constructive :</strong> Se produit lorsque les ondes sont en phase (les crêtes s'alignent avec les crêtes). L'amplitude augmente.</li>
                <li><strong>Interférence destructive :</strong> Se produit lorsque les ondes sont en opposition de phase (les crêtes s'alignent avec les creux). L'amplitude diminue ou s'annule.</li>
            </ul>

            <h3>Représentation Mathématique</h3>
            <p>Si y₁(x,t) = A₁sin(kx - ω₁t) et y₂(x,t) = A₂sin(kx - ω₂t + φ), alors :</p>
            <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center text-lg">
                y_total = y₁ + y₂
            </div>
            <p className="text-sm text-slate-500 mt-2">Dans cette simulation, les lignes rouge et bleue représentent les ondes individuelles, et la ligne violette est la somme résultante.</p>

            <h3>Applications</h3>
            <ul className="list-disc pl-5 space-y-2">
                <li><strong>Acoustique :</strong> Battements sonores, annulation de bruit</li>
                <li><strong>Optique :</strong> Interférences lumineuses, holographie</li>
                <li><strong>Radio :</strong> Antennes à réseau phasé</li>
            </ul>
        </div>
    );

    return (
        <SimulationLayout
            title="Interférence des Ondes"
            description="Visualisez la superposition de deux ondes se propageant dans la même direction."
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
                            <span className="text-xs text-slate-500">Onde 1</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-1 bg-blue-400 opacity-50"></div>
                            <span className="text-xs text-slate-500">Onde 2</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-1 bg-violet-600"></div>
                            <span className="text-xs font-bold text-slate-700">Résultante</span>
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-1 space-y-4">
                    <ControlPanel
                        title="Contrôles des ondes"
                        isPlaying={isPlaying}
                        setIsPlaying={setIsPlaying}
                        onReset={() => setTime(0)}
                    >
                        <div className="space-y-4 border-b border-slate-100 pb-4">
                            <h4 className="text-sm font-bold text-red-500">Onde 1</h4>
                            <Slider label="Fréquence" value={freq1} min={1} max={10} step={0.5} unit="Hz" onChange={setFreq1} />
                            <Slider label="Amplitude" value={amp1} min={0} max={3} step={0.1} unit="" onChange={setAmp1} />
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-blue-500">Onde 2</h4>
                            <Slider label="Fréquence" value={freq2} min={1} max={10} step={0.5} unit="Hz" onChange={setFreq2} />
                            <Slider label="Amplitude" value={amp2} min={0} max={3} step={0.1} unit="" onChange={setAmp2} />
                            <Slider label="Déphasage" value={phase2} min={0} max={6.28} step={0.1} unit="rad" onChange={setPhase2} />
                        </div>
                    </ControlPanel>
                </div>
                <AIChat
                    topic="Superposition des ondes"
                    context="Addition de deux ondes sinusoïdales."
                    getParams={() => ({ freq1, amp1, freq2, amp2, phaseDifference: phase2.toFixed(2) })}
                />
            </div>
        </SimulationLayout>
    );
};