import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

const Counter = ({ label, color, value, onChange, max }: any) => (
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${color}`}></div>
            <span className="font-medium text-slate-700">{label}</span>
        </div>
        <div className="flex items-center gap-3">
            <button onClick={() => onChange(Math.max(0, value - 1))} className="p-1 rounded bg-slate-100 hover:bg-slate-200"><Minus size={16} /></button>
            <span className="w-8 text-center font-bold">{value}</span>
            <button onClick={() => onChange(Math.min(max, value + 1))} className="p-1 rounded bg-slate-100 hover:bg-slate-200"><Plus size={16} /></button>
        </div>
    </div>
);

export const AtomBuilder: React.FC = () => {
    const [protons, setProtons] = useState(1);
    const [neutrons, setNeutrons] = useState(0);
    const [electrons, setElectrons] = useState(1);
    const [showLabels, setShowLabels] = useState(true);
    const [animationSpeed, setAnimationSpeed] = useState(5);

    const getElementName = (p: number) => {
        const elements = ["", "Hydrogène", "Hélium", "Lithium", "Béryllium", "Bore", "Carbone", "Azote", "Oxygène", "Fluor", "Néon", "Sodium", "Magnésium", "Aluminium", "Silicium", "Phosphore", "Soufre", "Chlore", "Argon"];
        return elements[p] || "Inconnu";
    };

    const getStability = () => {
        const ratio = neutrons / protons;
        if (protons === 1) return neutrons < 2 ? "Stable" : "Instable";
        if (ratio >= 1 && ratio <= 1.5) return "Stable";
        return "Instable (Radioactif)";
    };

    const getCharge = () => protons - electrons;

    const getChargeLabel = () => {
        const charge = getCharge();
        if (charge === 0) return "Neutre";
        if (charge > 0) return `Cation (+${charge})`;
        return `Anion (${charge})`;
    };

    const TheoryContent = (
        <div>
            <h2>Structure Atomique</h2>
            <p>Les atomes sont composés de trois particules subatomiques principales :</p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
                <li><strong>Protons :</strong> Particules chargées positivement dans le noyau. Le nombre de protons détermine l'identité de l'élément (Numéro Atomique Z).</li>
                <li><strong>Neutrons :</strong> Particules neutres dans le noyau. Ils ajoutent de la masse et contribuent à la stabilité nucléaire (Isotopes).</li>
                <li><strong>Électrons :</strong> Particules chargées négativement orbitant autour du noyau dans des couches électroniques. Ils déterminent les liaisons chimiques et la charge globale (Ionisation).</li>
            </ul>

            <h3 className="mt-4">Charge Nette</h3>
            <p><code>Charge = Protons - Électrons</code></p>
            <ul className="list-disc pl-5">
                <li>Si Protons = Électrons, l'atome est <strong>Neutre</strong>.</li>
                <li>Si Protons &gt; Électrons, c'est un <strong>Cation (+)</strong>.</li>
                <li>Si Protons &lt; Électrons, c'est un <strong>Anion (-)</strong>.</li>
            </ul>

            <h3 className="mt-4">Stabilité Nucléaire</h3>
            <p>Le rapport neutrons/protons détermine la stabilité :</p>
            <ul className="list-disc pl-5">
                <li>Rapport ≈ 1 pour éléments légers → stable</li>
                <li>Rapport &gt; 1.5 → souvent radioactif</li>
            </ul>
        </div>
    );

    return (
        <SimulationLayout
            title="Constructeur d'Atomes"
            description="Construisez un atome à partir de particules subatomiques et découvrez ses propriétés."
            theoryContent={TheoryContent}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center h-full p-4">
                <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-full aspect-square relative flex items-center justify-center overflow-hidden shadow-2xl border-4 border-purple-500/30 mx-auto w-full max-w-[400px]">
                    {/* Energy Shells/Orbitals */}
                    {[1, 2, 3].map(shell => (
                        <div
                            key={shell}
                            className="absolute rounded-full border-2"
                            style={{
                                width: `${shell * 35 + 15}%`,
                                height: `${shell * 35 + 15}%`,
                                borderColor: `rgba(139, 92, 246, ${0.6 - shell * 0.15})`,
                                boxShadow: `0 0 20px rgba(139, 92, 246, ${0.3 - shell * 0.08})`
                            }}
                        />
                    ))}

                    {/* Nucleus with glow effect */}
                    <div className="relative z-10 flex flex-wrap content-center justify-center w-20 h-20 rounded-full"
                        style={{
                            background: 'radial-gradient(circle, rgba(239,68,68,0.3) 0%, rgba(239,68,68,0.1) 70%)',
                            boxShadow: '0 0 30px rgba(239,68,68,0.5)'
                        }}>
                        {Array.from({ length: protons }).map((_, i) => (
                            <div
                                key={`p-${i}`}
                                className="w-4 h-4 rounded-full bg-red-500 shadow-lg m-0.5 border-2 border-red-300 relative"
                                style={{
                                    boxShadow: '0 0 10px rgba(239, 68, 68, 0.8)',
                                    animation: 'pulse 2s ease-in-out infinite'
                                }}
                            >
                                {showLabels && protons <= 5 && (
                                    <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-white">P</span>
                                )}
                            </div>
                        ))}
                        {Array.from({ length: neutrons }).map((_, i) => (
                            <div
                                key={`n-${i}`}
                                className="w-4 h-4 rounded-full bg-slate-300 shadow-lg m-0.5 border-2 border-slate-400 relative"
                                style={{
                                    boxShadow: '0 0 8px rgba(148, 163, 184, 0.6)'
                                }}
                            >
                                {showLabels && neutrons <= 5 && (
                                    <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-slate-700">N</span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Electrons with dynamic shells */}
                    {Array.from({ length: electrons }).map((_, i) => {
                        const shell = i < 2 ? 1 : i < 10 ? 2 : 3;
                        const electronsInShell = shell === 1 ? Math.min(electrons, 2) : shell === 2 ? Math.min(Math.max(electrons - 2, 0), 8) : electrons - 10;
                        const indexInShell = shell === 1 ? i : shell === 2 ? i - 2 : i - 10;
                        const offset = (indexInShell * 360) / electronsInShell;
                        const orbitRadius = shell * 70;

                        return (
                            <div
                                key={`e-${i}`}
                                className="absolute w-4 h-4 bg-blue-400 rounded-full"
                                style={{
                                    top: '50%',
                                    left: '50%',
                                    boxShadow: '0 0 15px rgba(96, 165, 250, 0.9), 0 0 5px rgba(96, 165, 250, 0.6)',
                                    transform: `rotate(${offset}deg) translate(${orbitRadius}px) rotate(-${offset}deg)`,
                                    animation: `orbit-${shell} ${animationSpeed + shell * 2}s linear infinite`
                                }}
                            >
                                {showLabels && electrons <= 10 && (
                                    <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-white">e</span>
                                )}
                            </div>
                        );
                    })}
                    <style>{`
                    @keyframes orbit-1 {
                        from { transform: rotate(0deg) translateX(70px) rotate(0deg); }
                        to { transform: rotate(360deg) translateX(70px) rotate(-360deg); }
                    }
                    @keyframes orbit-2 {
                        from { transform: rotate(0deg) translateX(140px) rotate(0deg); }
                        to { transform: rotate(360deg) translateX(140px) rotate(-360deg); }
                    }
                    @keyframes orbit-3 {
                        from { transform: rotate(0deg) translateX(210px) rotate(0deg); }
                        to { transform: rotate(360deg) translateX(210px) rotate(-360deg); }
                    }
                    @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.7; }
                    }
                `}</style>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 text-center">
                        <h2 className="text-4xl font-bold text-slate-800 mb-2">{getElementName(protons)}</h2>
                        <div className="flex justify-center gap-4 text-sm font-mono text-slate-500 flex-wrap">
                            <span className={`px-2 py-1 rounded ${getStability() === 'Stable' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {getStability()}
                            </span>
                            <span className="px-2 py-1 rounded bg-slate-100 text-slate-700">
                                {getChargeLabel()}
                            </span>
                            <span className="px-2 py-1 rounded bg-slate-100 text-slate-700">
                                Masse : {protons + neutrons}
                            </span>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
                        <Counter label="Protons" color="bg-red-500" value={protons} onChange={setProtons} max={18} />
                        <Counter label="Neutrons" color="bg-slate-400" value={neutrons} onChange={setNeutrons} max={20} />
                        <Counter label="Électrons" color="bg-blue-400" value={electrons} onChange={setElectrons} max={18} />

                        <div className="pt-4 border-t border-slate-200 space-y-3">
                            <div>
                                <label className="text-sm font-medium text-slate-700 mb-2 block">Vitesse d'animation</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={animationSpeed}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAnimationSpeed(parseInt(e.target.value))}
                                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                />
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={showLabels}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowLabels(e.target.checked)}
                                    className="w-4 h-4 accent-purple-600"
                                />
                                <span className="text-sm text-slate-700">Afficher les lettres des particules</span>
                            </label>
                        </div>
                    </div>
                </div>
                <AIChat
                    topic="Structure atomique"
                    context="Construction d'un atome avec protons, neutrons et électrons."
                    getParams={() => ({ element: getElementName(protons), protons, neutrons, electrons, netCharge: getCharge(), stability: getStability() })}
                />
            </div>
        </SimulationLayout>
    );
};
