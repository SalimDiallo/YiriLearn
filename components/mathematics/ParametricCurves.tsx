import React, { useState, useRef, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

type CurvePreset = 'circle' | 'ellipse' | 'lissajous' | 'rose' | 'spiral' | 'cycloid' | 'butterfly' | 'custom';

export const ParametricCurves: React.FC = () => {
  const [curveType, setCurveType] = useState<CurvePreset>('lissajous');
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const [customX, setCustomX] = useState('cos(3*t)');
  const [customY, setCustomY] = useState('sin(2*t)');
  const [tMax, setTMax] = useState(2 * Math.PI);
  const [showTrace, setShowTrace] = useState(true);
  const [showDirection, setShowDirection] = useState(true);
  const [animate, setAnimate] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [colorGradient, setColorGradient] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getParametricEquations = (t: number): { x: number; y: number } => {
    try {
      switch (curveType) {
        case 'circle':
          return { x: c * Math.cos(t), y: c * Math.sin(t) };

        case 'ellipse':
          return { x: a * Math.cos(t), y: b * Math.sin(t) };

        case 'lissajous':
          return {
            x: a * Math.sin(b * t + c),
            y: d * Math.sin(t)
          };

        case 'rose':
          const r = a * Math.cos(b * t);
          return { x: r * Math.cos(t), y: r * Math.sin(t) };

        case 'spiral':
          const radius = a * t;
          return {
            x: radius * Math.cos(b * t),
            y: radius * Math.sin(b * t)
          };

        case 'cycloid':
          return {
            x: a * (t - Math.sin(t)),
            y: a * (1 - Math.cos(t))
          };

        case 'butterfly':
          const r2 = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) + Math.pow(Math.sin(t / 12), 5);
          return {
            x: a * r2 * Math.cos(t),
            y: b * r2 * Math.sin(t)
          };

        case 'custom':
          const evalExpr = (expr: string): number => {
            return eval(
              expr
                .replace(/t/g, `(${t})`)
                .replace(/sin/g, 'Math.sin')
                .replace(/cos/g, 'Math.cos')
                .replace(/tan/g, 'Math.tan')
                .replace(/exp/g, 'Math.exp')
                .replace(/sqrt/g, 'Math.sqrt')
                .replace(/abs/g, 'Math.abs')
                .replace(/pi/g, 'Math.PI')
            );
          };
          return {
            x: evalExpr(customX),
            y: evalExpr(customY)
          };

        default:
          return { x: 0, y: 0 };
      }
    } catch {
      return { x: 0, y: 0 };
    }
  };

  useEffect(() => {
    if (animate) {
      const interval = setInterval(() => {
        setAnimationProgress(prev => {
          const next = prev + 0.01;
          if (next >= 1) {
            setAnimate(false);
            return 1;
          }
          return next;
        });
      }, 16);
      return () => clearInterval(interval);
    } else {
      setAnimationProgress(0);
    }
  }, [animate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 40;

    ctx.clearRect(0, 0, width, height);

    // Background gradient
    const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, width / 2);
    bgGradient.addColorStop(0, '#faf5ff');
    bgGradient.addColorStop(1, '#f3e8ff');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(centerX, centerY);

    // Grid
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * scale, -10 * scale);
      ctx.lineTo(i * scale, 10 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-10 * scale, i * scale);
      ctx.lineTo(10 * scale, i * scale);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, 0);
    ctx.lineTo(10 * scale, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -10 * scale);
    ctx.lineTo(0, 10 * scale);
    ctx.stroke();

    // Draw parametric curve
    const steps = 1000;
    const maxT = animate ? tMax * animationProgress : tMax;

    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxT;
      const { x, y } = getParametricEquations(t);

      if (i === 0) {
        ctx.moveTo(x * scale, -y * scale);
      } else {
        ctx.lineTo(x * scale, -y * scale);
      }

      // Color gradient along curve
      if (colorGradient && i > 0) {
        const progress = i / steps;
        const hue = progress * 300 + 200; // 200-500 (purple to red spectrum)
        ctx.strokeStyle = `hsl(${hue % 360}, 70%, 50%)`;
        ctx.stroke();
        if (i < steps) {
          ctx.beginPath();
          ctx.moveTo(x * scale, -y * scale);
        }
      }
    }

    if (!colorGradient) {
      ctx.strokeStyle = '#a855f7';
      ctx.stroke();
    }

    // Draw direction arrows
    if (showDirection && !animate) {
      const arrowSteps = 20;
      for (let i = 0; i < arrowSteps; i++) {
        const t = (i / arrowSteps) * tMax;
        const { x, y } = getParametricEquations(t);

        // Calculate tangent vector
        const dt = 0.01;
        const p1 = getParametricEquations(t);
        const p2 = getParametricEquations(t + dt);
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length > 0.001) {
          const arrowSize = 10;
          const angle = Math.atan2(-dy, dx);

          ctx.save();
          ctx.translate(x * scale, -y * scale);
          ctx.rotate(angle);

          ctx.fillStyle = '#ec4899';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-arrowSize, -arrowSize / 2);
          ctx.lineTo(-arrowSize, arrowSize / 2);
          ctx.closePath();
          ctx.fill();

          ctx.restore();
        }
      }
    }

    // Draw trace (current point)
    if (showTrace && animate) {
      const { x, y } = getParametricEquations(maxT);
      ctx.beginPath();
      ctx.arc(x * scale, -y * scale, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ec4899';
      ctx.fill();
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Glow effect
      ctx.beginPath();
      ctx.arc(x * scale, -y * scale, 15, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.3)';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Draw start and end points
    if (!animate) {
      const start = getParametricEquations(0);
      const end = getParametricEquations(tMax);

      // Start point (green)
      ctx.beginPath();
      ctx.arc(start.x * scale, -start.y * scale, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 2;
      ctx.stroke();

      // End point (red)
      ctx.beginPath();
      ctx.arc(end.x * scale, -end.y * scale, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();

    // Labels
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Start', centerX + getParametricEquations(0).x * scale + 10, centerY - getParametricEquations(0).y * scale);

  }, [curveType, a, b, c, d, customX, customY, tMax, showTrace, showDirection, animate, animationProgress, colorGradient]);

  // Generate data for component graphs
  const getComponentData = () => {
    const data = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * tMax;
      const { x, y } = getParametricEquations(t);
      data.push({ t: t.toFixed(2), x: x.toFixed(2), y: y.toFixed(2) });
    }
    return data;
  };

  const getEquationString = () => {
    switch (curveType) {
      case 'circle':
        return `x = ${c}cos(t), y = ${c}sin(t)`;
      case 'ellipse':
        return `x = ${a}cos(t), y = ${b}sin(t)`;
      case 'lissajous':
        return `x = ${a}sin(${b}t + ${c}), y = ${d}sin(t)`;
      case 'rose':
        return `r = ${a}cos(${b}θ)`;
      case 'spiral':
        return `r = ${a}t, θ = ${b}t`;
      case 'cycloid':
        return `x = ${a}(t - sin(t)), y = ${a}(1 - cos(t))`;
      case 'butterfly':
        return 'Butterfly curve (polar)';
      case 'custom':
        return `x = ${customX}, y = ${customY}`;
      default:
        return '';
    }
  };

  const TheoryContent = (
    <div>
      <h2>Courbes Paramétriques</h2>
      <p>Les équations paramétriques expriment les coordonnées x et y en fonction d'un paramètre t, permettant de décrire élégamment des courbes complexes.</p>

      <h3>Courbes Paramétriques Courantes</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Cercle :</strong> x = r·cos(t), y = r·sin(t)</li>
        <li><strong>Ellipse :</strong> x = a·cos(t), y = b·sin(t)</li>
        <li><strong>Lissajous :</strong> x = A·sin(at + δ), y = B·sin(bt) - mouvement harmonique complexe</li>
        <li><strong>Courbe de Rose :</strong> r = a·cos(kθ) - crée des motifs de pétales</li>
        <li><strong>Cycloïde :</strong> Trajectoire tracée par un point sur un cercle qui roule</li>
      </ul>

      <h3>Concepts Clés</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Paramètre (t) :</strong> Variable indépendante, représentant souvent le temps</li>
        <li><strong>Vecteur Tangent :</strong> (dx/dt, dy/dt) indique la direction du mouvement</li>
        <li><strong>Longueur de Courbe :</strong> ∫√[(dx/dt)² + (dy/dt)²] dt</li>
      </ul>

      <div className="my-4 p-4 bg-purple-50 border-l-4 border-purple-500 text-purple-900 rounded">
        <strong>Avantage :</strong> Les équations paramétriques peuvent décrire des courbes qui ne passent pas le test de la ligne verticale !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Courbes Paramétriques"
      description="Explorez de belles courbes définies par des équations paramétriques."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800">{getEquationString()}</h3>
                <div className="text-sm text-slate-600">
                  t ∈ [0, {tMax.toFixed(2)}]
                </div>
              </div>
            </div>
            <canvas ref={canvasRef} width={600} height={500} className="w-full h-full" />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h3 className="font-bold text-slate-800 mb-4">Fonctions Composantes</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getComponentData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" label={{ value: 't', position: 'insideBottomRight' }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="x" stroke="#8b5cf6" strokeWidth={2} dot={false} name="x(t)" />
                <Line type="monotone" dataKey="y" stroke="#ec4899" strokeWidth={2} dot={false} name="y(t)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de Courbe</label>
              <select
                value={curveType}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCurveType(e.target.value as CurvePreset)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
              >
                <option value="circle">Cercle</option>
                <option value="ellipse">Ellipse</option>
                <option value="lissajous">Courbe de Lissajous</option>
                <option value="rose">Courbe de Rose</option>
                <option value="spiral">Spirale</option>
                <option value="cycloid">Cycloïde</option>
                <option value="butterfly">Courbe Papillon</option>
                <option value="custom">Personnalisée</option>
              </select>
            </div>

            {curveType !== 'custom' && curveType !== 'circle' && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Paramètre a : {a}</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={a}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setA(parseFloat(e.target.value))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
                {(curveType === 'lissajous' || curveType === 'rose' || curveType === 'spiral' || curveType === 'ellipse' || curveType === 'butterfly') && (
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1 block">Paramètre b : {b}</label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={b}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setB(parseFloat(e.target.value))}
                      className="w-full h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-pink-600"
                    />
                  </div>
                )}
                {curveType === 'lissajous' && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1 block">Phase (c) : {c.toFixed(1)}</label>
                      <input
                        type="range"
                        min="0"
                        max={Math.PI * 2}
                        step="0.1"
                        value={c}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setC(parseFloat(e.target.value))}
                        className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1 block">Amplitude (d) : {d}</label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="0.5"
                        value={d}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setD(parseFloat(e.target.value))}
                        className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {curveType === 'circle' && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Rayon : {c}</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={c}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setC(parseFloat(e.target.value))}
                  className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>
            )}

            {curveType === 'custom' && (
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">x(t) - utiliser t, sin, cos, etc :</label>
                  <input
                    type="text"
                    value={customX}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomX(e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">y(t) - utiliser t, sin, cos, etc :</label>
                  <input
                    type="text"
                    value={customY}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomY(e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded text-sm font-mono"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">t max : {tMax.toFixed(2)}</label>
              <input
                type="range"
                min={Math.PI}
                max={Math.PI * 4}
                step="0.1"
                value={tMax}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTMax(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-600"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDirection}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowDirection(e.target.checked)}
                  className="w-4 h-4 accent-purple-600"
                />
                <span className="text-sm text-slate-700">Afficher les Flèches de Direction</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={colorGradient}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setColorGradient(e.target.checked)}
                  className="w-4 h-4 accent-pink-600"
                />
                <span className="text-sm text-slate-700">Dégradé de Couleur</span>
              </label>
            </div>

            <button
              onClick={() => {
                setAnimate(true);
                setAnimationProgress(0);
              }}
              disabled={animate}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md disabled:opacity-50"
            >
              {animate ? 'Dessin en cours...' : 'Animer la Courbe'}
            </button>
          </div>
        </div>

        <AIChat
          topic="Courbes Paramétriques"
          context="Exploration de belles courbes définies par des équations paramétriques."
          getParams={() => ({
            curveType,
            equation: getEquationString(),
            tRange: `[0, ${tMax.toFixed(2)}]`
          })}
        />
      </div>
    </SimulationLayout>
  );
};
