import React, { useState, useRef, useEffect } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

type Point = { x: number; y: number };

export const MatrixTransformations: React.FC = () => {
  const [transformType, setTransformType] = useState<'rotation' | 'scaling' | 'shear' | 'reflection' | 'custom'>('rotation');
  const [angle, setAngle] = useState(45);
  const [scaleX, setScaleX] = useState(1.5);
  const [scaleY, setScaleY] = useState(1.5);
  const [shearX, setShearX] = useState(0.5);
  const [shearY, setShearY] = useState(0);
  const [reflectionAxis, setReflectionAxis] = useState<'x' | 'y' | 'origin' | 'y=x'>('x');
  const [customMatrix, setCustomMatrix] = useState({ a: 1, b: 0, c: 0, d: 1 });
  const [showGrid, setShowGrid] = useState(true);
  const [showOriginal, setShowOriginal] = useState(true);
  const [animate, setAnimate] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Original shape (house)
  const originalShape: Point[] = [
    { x: -50, y: 50 },   // bottom-left
    { x: 50, y: 50 },    // bottom-right
    { x: 50, y: -20 },   // top-right wall
    { x: 0, y: -70 },    // roof peak
    { x: -50, y: -20 },  // top-left wall
    { x: -50, y: 50 },   // close path
  ];

  const getTransformationMatrix = (): number[][] => {
    switch (transformType) {
      case 'rotation':
        const rad = (angle * Math.PI) / 180;
        return [
          [Math.cos(rad), -Math.sin(rad)],
          [Math.sin(rad), Math.cos(rad)]
        ];
      case 'scaling':
        return [
          [scaleX, 0],
          [0, scaleY]
        ];
      case 'shear':
        return [
          [1, shearX],
          [shearY, 1]
        ];
      case 'reflection':
        switch (reflectionAxis) {
          case 'x': return [[1, 0], [0, -1]];
          case 'y': return [[-1, 0], [0, 1]];
          case 'origin': return [[-1, 0], [0, -1]];
          case 'y=x': return [[0, 1], [1, 0]];
          default: return [[1, 0], [0, 1]];
        }
      case 'custom':
        return [
          [customMatrix.a, customMatrix.b],
          [customMatrix.c, customMatrix.d]
        ];
      default:
        return [[1, 0], [0, 1]];
    }
  };

  const applyTransformation = (point: Point, matrix: number[][], progress: number = 1): Point => {
    // Identity matrix for interpolation
    const identity = [[1, 0], [0, 1]];

    // Interpolate between identity and target matrix for smooth animation
    const m = [
      [identity[0][0] + (matrix[0][0] - identity[0][0]) * progress,
      identity[0][1] + (matrix[0][1] - identity[0][1]) * progress],
      [identity[1][0] + (matrix[1][0] - identity[1][0]) * progress,
      identity[1][1] + (matrix[1][1] - identity[1][1]) * progress]
    ];

    return {
      x: m[0][0] * point.x + m[0][1] * point.y,
      y: m[1][0] * point.x + m[1][1] * point.y
    };
  };

  const getMatrixString = () => {
    const matrix = getTransformationMatrix();
    return `[${matrix[0][0].toFixed(2)}, ${matrix[0][1].toFixed(2)}]\n[${matrix[1][0].toFixed(2)}, ${matrix[1][1].toFixed(2)}]`;
  };

  useEffect(() => {
    if (animate) {
      const interval = setInterval(() => {
        setAnimationProgress(prev => {
          const next = prev + 0.02;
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

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(centerX, centerY);

    // Grid
    if (showGrid) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;

      for (let i = -300; i <= 300; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, -300);
        ctx.lineTo(i, 300);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-300, i);
        ctx.lineTo(300, i);
        ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-300, 0);
      ctx.lineTo(300, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -300);
      ctx.lineTo(0, 300);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('X', 280, -10);
      ctx.fillText('Y', 10, -280);
    }

    // Original shape
    if (showOriginal) {
      ctx.beginPath();
      originalShape.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, -point.y);
        else ctx.lineTo(point.x, -point.y);
      });
      ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.fill();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Transformed shape
    const matrix = getTransformationMatrix();
    const progress = animate ? animationProgress : 1;
    const transformedShape = originalShape.map(p => applyTransformation(p, matrix, progress));

    ctx.beginPath();
    transformedShape.forEach((point, i) => {
      if (i === 0) ctx.moveTo(point.x, -point.y);
      else ctx.lineTo(point.x, -point.y);
    });

    // Gradient fill
    const gradient = ctx.createLinearGradient(-50, 0, 50, 0);
    gradient.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
    gradient.addColorStop(1, 'rgba(236, 72, 153, 0.4)');
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw transformation vectors from original to transformed
    if (!animate && showOriginal && transformType !== 'reflection') {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      originalShape.forEach((origPoint, i) => {
        if (i < originalShape.length - 1) { // Skip closing point
          const transPoint = transformedShape[i];
          ctx.beginPath();
          ctx.moveTo(origPoint.x, -origPoint.y);
          ctx.lineTo(transPoint.x, -transPoint.y);
          ctx.stroke();
        }
      });
      ctx.setLineDash([]);
    }

    ctx.restore();

    // Matrix display
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillRect(10, 10, 120, 80);
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 120, 80);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Matrix:', 20, 30);
    ctx.font = '11px monospace';
    const matrixStr = getMatrixString().split('\n');
    ctx.fillText(matrixStr[0], 20, 50);
    ctx.fillText(matrixStr[1], 20, 70);

  }, [transformType, angle, scaleX, scaleY, shearX, shearY, reflectionAxis, customMatrix, showGrid, showOriginal, animate, animationProgress]);

  const TheoryContent = (
    <div>
      <h2>Transformations Linéaires & Matrices</h2>
      <p>Les matrices représentent des transformations linéaires dans l'espace 2D. Une matrice 2×2 transforme un vecteur (x, y) ainsi :</p>

      <div className="bg-slate-100 p-4 rounded-lg my-4 font-mono text-center">
        [a  b] [x]   [ax + by]<br />
        [c  d] [y] = [cx + dy]
      </div>

      <h3>Transformations Courantes</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Rotation (θ) :</strong> [cos θ, -sin θ; sin θ, cos θ]</li>
        <li><strong>Mise à l'échelle (sx, sy) :</strong> [sx, 0; 0, sy]</li>
        <li><strong>Cisaillement :</strong> [1, shx; shy, 1]</li>
        <li><strong>Réflexion (axe x) :</strong> [1, 0; 0, -1]</li>
      </ul>

      <h3>Propriétés des Matrices</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Déterminant :</strong> ad - bc (facteur d'échelle de l'aire)</li>
        <li><strong>Inverse :</strong> Si det ≠ 0, la transformation est réversible</li>
        <li><strong>Valeurs/Vecteurs propres :</strong> Directions spéciales qui ne font que changer d'échelle, sans rotation</li>
      </ul>

      <div className="my-4 p-4 bg-purple-50 border-l-4 border-purple-500 text-purple-900 rounded">
        <strong>À retenir :</strong> Toutes les transformations linéaires préservent les droites et l'origine !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Transformations Matricielles"
      description="Visualisez comment les matrices transforment les formes 2D grâce à l'algèbre linéaire."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <canvas ref={canvasRef} width={600} height={500} className="w-full h-full" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Déterminant</div>
              <div className="text-2xl font-bold text-slate-800 font-mono">
                {(() => {
                  const m = getTransformationMatrix();
                  return (m[0][0] * m[1][1] - m[0][1] * m[1][0]).toFixed(3);
                })()}
              </div>
              <div className="text-xs text-slate-600 mt-1">Facteur d'échelle d'aire</div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
              <div className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-2">Transformation</div>
              <div className="text-xl font-bold text-slate-800 capitalize">
                {transformType === 'rotation' ? 'Rotation' : transformType === 'scaling' ? 'Échelle' : transformType === 'shear' ? 'Cisaillement' : transformType === 'reflection' ? 'Réflexion' : 'Personnalisée'}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {transformType === 'rotation' && `Angle de ${angle}°`}
                {transformType === 'scaling' && `${scaleX.toFixed(1)}× ${scaleY.toFixed(1)}×`}
                {transformType === 'shear' && `Cisaillement : ${shearX.toFixed(1)}`}
                {transformType === 'reflection' && `Axe : ${reflectionAxis === 'x' ? 'X' : reflectionAxis === 'y' ? 'Y' : reflectionAxis === 'origin' ? 'Origine' : 'y=x'}`}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de Transformation</label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'rotation' as const, label: 'Rotation' },
                  { id: 'scaling' as const, label: 'Échelle' },
                  { id: 'shear' as const, label: 'Cisaillement' },
                  { id: 'reflection' as const, label: 'Réflexion' },
                  { id: 'custom' as const, label: 'Personnalisée' }
                ]).map(type => (
                  <button
                    key={type.id}
                    onClick={() => setTransformType(type.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${transformType === type.id
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {transformType === 'rotation' && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Angle : {angle}°</label>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={angle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAngle(parseInt(e.target.value))}
                  className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>
            )}

            {transformType === 'scaling' && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Échelle X : {scaleX.toFixed(1)}</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={scaleX}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScaleX(parseFloat(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Échelle Y : {scaleY.toFixed(1)}</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={scaleY}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScaleY(parseFloat(e.target.value))}
                    className="w-full h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-pink-600"
                  />
                </div>
              </>
            )}

            {transformType === 'shear' && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Cisaillement X : {shearX.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-2"
                    max="2"
                    step="0.1"
                    value={shearX}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShearX(parseFloat(e.target.value))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Cisaillement Y : {shearY.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-2"
                    max="2"
                    step="0.1"
                    value={shearY}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShearY(parseFloat(e.target.value))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
              </>
            )}

            {transformType === 'reflection' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Axe de Réflexion</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'x' as const, label: 'Axe X' },
                    { id: 'y' as const, label: 'Axe Y' },
                    { id: 'origin' as const, label: 'Origine' },
                    { id: 'y=x' as const, label: 'y=x' }
                  ]).map(axis => (
                    <button
                      key={axis.id}
                      onClick={() => setReflectionAxis(axis.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${reflectionAxis === axis.id
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                      {axis.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {transformType === 'custom' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">a : {customMatrix.a.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={customMatrix.a}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomMatrix(prev => ({ ...prev, a: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">b : {customMatrix.b.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={customMatrix.b}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomMatrix(prev => ({ ...prev, b: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">c : {customMatrix.c.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={customMatrix.c}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomMatrix(prev => ({ ...prev, c: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">d : {customMatrix.d.toFixed(1)}</label>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={customMatrix.d}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomMatrix(prev => ({ ...prev, d: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowGrid(e.target.checked)}
                  className="w-4 h-4 accent-purple-600"
                />
                <span className="text-sm text-slate-700">Afficher la Grille</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOriginal}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowOriginal(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-slate-700">Afficher la Forme Originale</span>
              </label>
            </div>

            <button
              onClick={() => {
                setAnimate(true);
                setAnimationProgress(0);
              }}
              disabled={animate}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {animate ? 'Animation en cours...' : 'Animer la Transformation'}
            </button>
          </div>
        </div>

        <AIChat
          topic="Algèbre Linéaire & Transformations Matricielles"
          context="Visualisation des transformations linéaires 2D à l'aide de matrices."
          getParams={() => ({
            transformType,
            matrix: getMatrixString(),
            determinant: (() => {
              const m = getTransformationMatrix();
              return (m[0][0] * m[1][1] - m[0][1] * m[1][0]).toFixed(3);
            })()
          })}
        />
      </div>
    </SimulationLayout>
  );
};
