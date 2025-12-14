import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AIChat } from '../AIChat';
import { ControlPanel, Slider } from '../shared/Controls';
import { SimulationLayout } from '../shared/SimulationLayout';

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    type: 'A' | 'B' | 'Product';
}

export const ReactionRate: React.FC = () => {
    const [temp, setTemp] = useState(300); // Kelvin
    const [concentration, setConcentration] = useState(20); // Number of particles
    const [particles, setParticles] = useState<Particle[]>([]);
    const [productCount, setProductCount] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [history, setHistory] = useState<{ t: number, product: number }[]>([]);
    const [time, setTime] = useState(0);

    const reset = () => {
        const initParticles: Particle[] = [];
        for (let i = 0; i < concentration; i++) {
            initParticles.push({
                id: i,
                x: Math.random() * 90 + 5,
                y: Math.random() * 90 + 5,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                type: Math.random() > 0.5 ? 'A' : 'B'
            });
        }
        setParticles(initParticles);
        setProductCount(0);
        setTime(0);
        setHistory([{ t: 0, product: 0 }]);
        setIsPlaying(false);
    };

    // Init on load
    useEffect(() => { reset(); }, []);

    useEffect(() => {
        if (!isPlaying) return;

        const interval = setInterval(() => {
            setTime(t => t + 1);
            setProductCount(prev => {
                setHistory(h => [...h, { t: time, product: prev }]);
                return prev;
            });

            setParticles(prev => {
                const speedFactor = temp / 200; // Temperature affects speed
                const activationEnergy = 500; // Threshold for reaction

                // Move particles
                let newParticles = prev.map(p => {
                    let nextX = p.x + p.vx * speedFactor;
                    let nextY = p.y + p.vy * speedFactor;

                    // Wall bounce
                    if (nextX <= 0 || nextX >= 100) p.vx *= -1;
                    if (nextY <= 0 || nextY >= 100) p.vy *= -1;

                    return {
                        ...p,
                        x: Math.max(0, Math.min(100, nextX)),
                        y: Math.max(0, Math.min(100, nextY))
                    };
                });

                // Check collisions
                for (let i = 0; i < newParticles.length; i++) {
                    for (let j = i + 1; j < newParticles.length; j++) {
                        const p1 = newParticles[i];
                        const p2 = newParticles[j];

                        // Distance Check (simple collision)
                        const dx = p1.x - p2.x;
                        const dy = p1.y - p2.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < 5) {
                            // Reaction Logic: A + B -> Product
                            if (
                                (p1.type === 'A' && p2.type === 'B') ||
                                (p1.type === 'B' && p2.type === 'A')
                            ) {
                                // Probability of reaction increases with Temp
                                if (temp > Math.random() * activationEnergy + 100) {
                                    newParticles[i].type = 'Product';
                                    newParticles[j].type = 'Product';
                                }
                            }

                            // Elastic bounce
                            const tempVx = newParticles[i].vx;
                            newParticles[i].vx = newParticles[j].vx;
                            newParticles[j].vx = tempVx;
                            const tempVy = newParticles[i].vy;
                            newParticles[i].vy = newParticles[j].vy;
                            newParticles[j].vy = tempVy;
                        }
                    }
                }

                // Count products
                setProductCount(newParticles.filter(p => p.type === 'Product').length);
                return newParticles;
            });

        }, 50);

        return () => clearInterval(interval);
    }, [isPlaying, temp, time]);


    const TheoryContent = (
        <div>
            <h2>Cinétique des Réactions & Théorie des Collisions</h2>
            <p>Pour qu'une réaction chimique se produise, les particules réactives doivent entrer en collision avec :</p>
            <ul className="list-disc pl-5 space-y-2">
                <li><strong>Orientation correcte :</strong> Les atomes doivent être orientés de manière à pouvoir former des liaisons.</li>
                <li><strong>Énergie suffisante :</strong> L'énergie de collision doit dépasser l'<em>Énergie d'Activation (Ea)</em>.</li>
            </ul>

            <h3>Facteurs Affectant la Vitesse</h3>
            <ul className="list-disc pl-5 mt-2 space-y-2">
                <li><strong>Température :</strong> Une température plus élevée augmente la vitesse des particules et leur énergie cinétique, conduisant à des collisions plus fréquentes et énergétiques.</li>
                <li><strong>Concentration :</strong> Plus de particules dans un volume donné augmente la fréquence des collisions.</li>
                <li><strong>Catalyseur :</strong> Abaisse l'énergie d'activation sans être consommé.</li>
                <li><strong>Surface de contact :</strong> Une surface plus grande favorise les collisions.</li>
            </ul>

            <h3>Loi d'Arrhenius</h3>
            <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center">
                k = A × e^(-Ea/RT)
            </div>
            <p className="text-sm text-slate-500">La constante de vitesse k augmente exponentiellement avec la température.</p>
        </div>
    );

    return (
        <SimulationLayout
            title="Vitesse de Réaction"
            description="Observez comment la température affecte la vitesse des réactions chimiques via la théorie des collisions."
            theoryContent={TheoryContent}
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 h-full">
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-slate-900 rounded-xl relative h-[350px] overflow-hidden border-4 border-slate-700">
                        {particles.map((p, i) => (
                            <div
                                key={i}
                                className={`absolute w-3 h-3 rounded-full shadow-sm transition-transform duration-75`}
                                style={{
                                    left: `${p.x}%`,
                                    top: `${p.y}%`,
                                    backgroundColor: p.type === 'A' ? '#3b82f6' : p.type === 'B' ? '#ef4444' : '#22c55e',
                                    transform: 'translate(-50%, -50%)',
                                    boxShadow: p.type === 'Product' ? '0 0 10px #22c55e' : 'none'
                                }}
                            />
                        ))}
                        <div className="absolute top-2 right-2 bg-slate-800/80 text-white text-xs p-2 rounded">
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Réactif A</div>
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> Réactif B</div>
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></div> Produit</div>
                        </div>
                    </div>

                    <div className="h-[200px] bg-white rounded-xl border border-slate-200 p-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="t" hide />
                                <YAxis domain={[0, concentration]} />
                                <CartesianGrid strokeDasharray="3 3" />
                                <Tooltip />
                                <Area type="monotone" dataKey="product" stroke="#22c55e" fillOpacity={1} fill="url(#colorProd)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <ControlPanel
                        title="Conditions de réaction"
                        isPlaying={isPlaying}
                        setIsPlaying={setIsPlaying}
                        onReset={reset}
                    >
                        <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 mb-4">
                            <span className="text-sm text-orange-800 font-bold">Progression : {((productCount / particles.length) * 100).toFixed(0)}%</span>
                            <div className="w-full bg-orange-200 h-2 rounded-full mt-2">
                                <div className="bg-orange-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(productCount / particles.length) * 100}%` }}></div>
                            </div>
                        </div>

                        <Slider label="Température" value={temp} min={100} max={600} unit="K" onChange={setTemp} />
                        <p className="text-xs text-slate-500 mt-1 mb-4">Temp. élevée = particules rapides = + de réactions.</p>

                        <div className="opacity-50 pointer-events-none grayscale">
                            {/* Placeholder to show potential future complexity */}
                            <Slider label="Concentration (Réinitialiser pour modifier)" value={concentration} min={10} max={50} unit="" onChange={() => { }} />
                        </div>
                    </ControlPanel>
                </div>

                <AIChat
                    topic="Théorie des collisions"
                    context="Particules réagissant lors de collisions avec suffisamment d'énergie."
                    getParams={() => ({ temperature: temp, reactantCount: particles.length - productCount, productCount })}
                />
            </div>
        </SimulationLayout>
    );
};
