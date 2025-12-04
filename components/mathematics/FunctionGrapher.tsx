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
  const [graphData, setGraphData] = useState<{x: number, y: number, dy?: number, integral?: number}[]>([]);

  const evaluateFunction = (x: number): number => {
    try {
      switch(functionType) {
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
    switch(functionType) {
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
      <h2>Function Analysis</h2>
      <p>Visualize and analyze mathematical functions, their derivatives, and integrals.</p>

      <h3>Function Types</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Polynomial:</strong> f(x) = ax² + bx + c - Parabolic curves</li>
        <li><strong>Trigonometric:</strong> f(x) = a·sin(bx + c) - Periodic waves</li>
        <li><strong>Exponential:</strong> f(x) = a·e^(bx) + c - Growth/decay curves</li>
        <li><strong>Custom:</strong> Define your own function using x, sin, cos, exp, etc.</li>
      </ul>

      <h3>Calculus Operations</h3>
      <p><strong>Derivative f'(x):</strong> The rate of change of the function at each point. Geometrically, it represents the slope of the tangent line.</p>
      <p><strong>Integral ∫f(x)dx:</strong> The accumulated area under the curve from the start of the domain.</p>

      <div className="my-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-900 rounded">
        <strong>Tip:</strong> Toggle the derivative and integral to see how they relate to the original function!
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Function Grapher"
      description="Explore mathematical functions and their derivatives and integrals."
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
                  <Line type="monotone" dataKey="dy" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" name="f'(x)" />
                )}
                {showIntegral && (
                  <Line type="monotone" dataKey="integral" stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="3 3" name="∫f(x)dx" />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Function Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['polynomial', 'trigonometric', 'exponential', 'custom'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setFunctionType(type)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      functionType === type
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {functionType !== 'custom' ? (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Parameter a: {a}</label>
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
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Parameter b: {b}</label>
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
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Parameter c: {c}</label>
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
                <label className="text-sm font-medium text-slate-700 mb-1 block">Custom Function</label>
                <input
                  type="text"
                  value={customFunction}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomFunction(e.target.value)}
                  placeholder="e.g., x^2, sin(x), exp(x)"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Use: x, sin, cos, tan, exp, log, sqrt, abs, ^</p>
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
