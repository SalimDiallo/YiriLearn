import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

export const FunctionGrapher: React.FC = () => {
  const [functionType, setFunctionType] = useState<'polynomial' | 'trigonometric' | 'exponential' | 'custom'>('polynomial');
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [customFunction, setCustomFunction] = useState('x^2');
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [showDerivative, setShowDerivative] = useState(false);
  const [showIntegral, setShowIntegral] = useState(false);
  const [graphData, setGraphData] = useState<{ x: number, y: number, dy?: number, integral?: number }[]>([]);

  const evaluateFunction = (x: number): number => {
    try {
      switch (functionType) {
        case 'polynomial':
          return a * x * x + b * x + c;
        case 'trigonometric':
          return a * Math.sin(b * x + c);
        case 'exponential':
          return a * Math.exp(b * x) + c;
        case 'custom':
          // Simple parser for basic functions
          const expr = customFunction
            .replace(/\^/g, '**')
            .replace(/sin/g, 'Math.sin')
            .replace(/cos/g, 'Math.cos')
            .replace(/tan/g, 'Math.tan')
            .replace(/exp/g, 'Math.exp')
            .replace(/log/g, 'Math.log')
            .replace(/sqrt/g, 'Math.sqrt')
            .replace(/abs/g, 'Math.abs')
            .replace(/x/g, `(${x})`);
          return eval(expr);
        default:
          return 0;
      }
    } catch {
      return 0;
    }
  };

  const derivative = (x: number, h: number = 0.01): number => {
    return (evaluateFunction(x + h) - evaluateFunction(x - h)) / (2 * h);
  };

  useEffect(() => {
    const data = [];
    const step = (xMax - xMin) / 200;
    let integralSum = 0;

    for (let x = xMin; x <= xMax; x += step) {
      const y = evaluateFunction(x);
      const dy = showDerivative ? derivative(x) : undefined;
      integralSum += y * step;

      data.push({
        x: parseFloat(x.toFixed(2)),
        y: parseFloat(y.toFixed(2)),
        dy: dy !== undefined ? parseFloat(dy.toFixed(2)) : undefined,
        integral: showIntegral ? parseFloat(integralSum.toFixed(2)) : undefined
      });
    }

    setGraphData(data);
  }, [functionType, a, b, c, customFunction, xMin, xMax, showDerivative, showIntegral]);

  const getFunctionEquation = () => {
    switch (functionType) {
      case 'polynomial':
        return `f(x) = ${a}x² + ${b}x + ${c}`;
      case 'trigonometric':
        return `f(x) = ${a}sin(${b}x + ${c})`;
      case 'exponential':
        return `f(x) = ${a}e^(${b}x) + ${c}`;
      case 'custom':
        return `f(x) = ${customFunction}`;
    }
  };

  const TheoryContent = (
    <div>
      <h2>Analyse des Fonctions</h2>
      <p>Explorez différents types de fonctions mathématiques et leurs propriétés.</p>

      <h3>Types de Fonctions</h3>
      <ul className="list-disc pl-5 space-y-1 mt-2">
        <li><strong>Polynomiale :</strong> <code>f(x) = ax² + bx + c</code> - Paraboles avec sommet, racines et axe de symétrie.</li>
        <li><strong>Trigonométrique :</strong> <code>f(x) = a·sin(bx + c)</code> - Fonctions périodiques avec amplitude, période et déphasage.</li>
        <li><strong>Exponentielle :</strong> <code>f(x) = a·eᵇˣ + c</code> - Croissance/décroissance rapide.</li>
        <li><strong>Personnalisée :</strong> Saisissez votre propre fonction à explorer.</li>
      </ul>

      <h3>Opérations de Calcul</h3>
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li><strong>Dérivée (f'(x)) :</strong> Représente le taux de variation instantané. Graphiquement, c'est la pente de la tangente en chaque point.</li>
        <li><strong>Intégrale (∫f(x)dx) :</strong> Représente l'aire sous la courbe. Important pour le calcul de l'accumulation et du travail.</li>
      </ul>

      <div className="my-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-900 rounded">
        <strong>Astuce :</strong> Modifiez les paramètres a, b et c pour voir comment ils transforment le graphique en temps réel.
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Grapheur de Fonctions"
      description="Visualisez des fonctions mathématiques, leurs dérivées et intégrales."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-lg">{getFunctionEquation()}</h3>
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">f(x)</span>
                {showDerivative && <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">f'(x)</span>}
                {showIntegral && <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">∫f(x)dx</span>}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={graphData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="x"
                  type="number"
                  domain={[xMin, xMax]}
                  label={{ value: 'x', position: 'insideBottomRight', offset: -5 }}
                />
                <YAxis label={{ value: 'y', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <ReferenceLine x={0} stroke="#94a3b8" strokeWidth={1} />
                <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={1} />
                <Line type="monotone" dataKey="y" stroke="#3b82f6" strokeWidth={2} dot={false} name="f(x)" />
                {showDerivative && (
                  <Line type="monotone" dataKey="dy" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" name="f'(x) (Dérivée)" />
                )}
                {showIntegral && (
                  <Line type="monotone" dataKey="integral" stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="3 3" name="∫f(x)dx (Intégrale)" />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de Fonction</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'polynomial' as const, label: 'Polynomiale' },
                  { id: 'trigonometric' as const, label: 'Trigonométrique' },
                  { id: 'exponential' as const, label: 'Exponentielle' },
                  { id: 'custom' as const, label: 'Personnalisée' }
                ].map(type => (
                  <button
                    key={type.id}
                    onClick={() => setFunctionType(type.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${functionType === type.id
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {functionType !== 'custom' ? (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Paramètre a: {a}</label>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={a}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setA(parseFloat(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Paramètre b: {b}</label>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={b}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setB(parseFloat(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Paramètre c: {c}</label>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={c}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setC(parseFloat(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Fonction Personnalisée</label>
                <input
                  type="text"
                  value={customFunction}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomFunction(e.target.value)}
                  placeholder="Ex: x^2, sin(x), exp(x)"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Utilisez : x, sin, cos, tan, exp, log, sqrt, abs, ^</p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDerivative}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowDerivative(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                <span className="text-sm text-slate-700">Show Derivative f'(x)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showIntegral}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowIntegral(e.target.checked)}
                  className="w-4 h-4 accent-green-600"
                />
                <span className="text-sm text-slate-700">Show Integral ∫f(x)dx</span>
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">X Min: {xMin}</label>
                <input
                  type="range"
                  min="-50"
                  max="0"
                  value={xMin}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setXMin(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-600"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">X Max: {xMax}</label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={xMax}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setXMax(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-600"
                />
              </div>
            </div>
          </div>
        </div>

        <AIChat
          topic="Function Analysis"
          context="Exploring mathematical functions and calculus operations."
          getParams={() => ({
            functionType,
            equation: getFunctionEquation(),
            a, b, c,
            showDerivative,
            showIntegral,
            domain: `[${xMin}, ${xMax}]`
          })}
        />
      </div>
    </SimulationLayout>
  );
};
