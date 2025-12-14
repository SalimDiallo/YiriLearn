import React, { useState, useRef, useEffect } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

export const VectorFields: React.FC = () => {
  const [fieldType, setFieldType] = useState<'radial' | 'circular' | 'saddle' | 'vortex' | 'custom'>('radial');
  const [magnitude, setMagnitude] = useState(1);
  const [showStreamlines, setShowStreamlines] = useState(false);
  const [showParticles, setShowParticles] = useState(true);
  const [particleCount, setParticleCount] = useState(50);
  const [vectorDensity, setVectorDensity] = useState(20);
  const [animate, setAnimate] = useState(true);
  const [customFx, setCustomFx] = useState('y');
  const [customFy, setCustomFy] = useState('-x');
  const [particles, setParticles] = useState<{ x: number; y: number; trail: { x: number; y: number }[] }[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Vector field functions
  const getVectorField = (x: number, y: number): { vx: number; vy: number } => {
    switch (fieldType) {
      case 'radial':
        return { vx: x * magnitude, vy: y * magnitude };
      case 'circular':
        return { vx: -y * magnitude, vy: x * magnitude };
      case 'saddle':
        return { vx: x * magnitude, vy: -y * magnitude };
      case 'vortex':
        const r = Math.sqrt(x * x + y * y) || 0.001;
        return {
          vx: (-y / r) * magnitude,
          vy: (x / r) * magnitude
        };
      case 'custom':
        try {
          const evalExpression = (expr: string): number => {
            return eval(
              expr
                .replace(/x/g, `(${x})`)
                .replace(/y/g, `(${y})`)
                .replace(/sin/g, 'Math.sin')
                .replace(/cos/g, 'Math.cos')
                .replace(/exp/g, 'Math.exp')
                .replace(/sqrt/g, 'Math.sqrt')
            );
          };
          return {
            vx: evalExpression(customFx) * magnitude,
            vy: evalExpression(customFy) * magnitude
          };
        } catch {
          return { vx: 0, vy: 0 };
        }
      default:
        return { vx: 0, vy: 0 };
    }
  };

  // Initialize particles
  useEffect(() => {
    const newParticles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 5,
      y: (Math.random() - 0.5) * 5,
      trail: []
    }));
    setParticles(newParticles);
  }, [particleCount, fieldType]);

  // Animation loop
  useEffect(() => {
    if (!animate) return;

    const animateParticles = () => {
      setParticles(prevParticles =>
        prevParticles.map(particle => {
          const { vx, vy } = getVectorField(particle.x, particle.y);
          const dt = 0.02;

          let newX = particle.x + vx * dt;
          let newY = particle.y + vy * dt;

          // Wrap around or reset if out of bounds
          if (Math.abs(newX) > 6 || Math.abs(newY) > 6) {
            newX = (Math.random() - 0.5) * 5;
            newY = (Math.random() - 0.5) * 5;
            return { x: newX, y: newY, trail: [] };
          }

          const newTrail = [...particle.trail, { x: particle.x, y: particle.y }];
          if (newTrail.length > 30) newTrail.shift();

          return { x: newX, y: newY, trail: newTrail };
        })
      );

      animationRef.current = requestAnimationFrame(animateParticles);
    };

    animationRef.current = requestAnimationFrame(animateParticles);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [animate, fieldType, magnitude, customFx, customFy]);

  // Draw vector field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 50;

    ctx.clearRect(0, 0, width, height);

    // Background gradient
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, width / 2);
    gradient.addColorStop(0, '#f8fafc');
    gradient.addColorStop(1, '#e0e7ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(centerX, centerY);

    // Grid
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * scale, -6 * scale);
      ctx.lineTo(i * scale, 6 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6 * scale, i * scale);
      ctx.lineTo(6 * scale, i * scale);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6 * scale, 0);
    ctx.lineTo(6 * scale, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -6 * scale);
    ctx.lineTo(0, 6 * scale);
    ctx.stroke();

    // Draw streamlines
    if (showStreamlines) {
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.2)';
      ctx.lineWidth = 2;

      for (let startX = -5; startX <= 5; startX += 1) {
        for (let startY = -5; startY <= 5; startY += 1) {
          let x = startX;
          let y = startY;

          ctx.beginPath();
          ctx.moveTo(x * scale, y * scale);

          for (let t = 0; t < 100; t++) {
            const { vx, vy } = getVectorField(x, y);
            const len = Math.sqrt(vx * vx + vy * vy) || 0.001;
            x += (vx / len) * 0.1;
            y += (vy / len) * 0.1;

            if (Math.abs(x) > 6 || Math.abs(y) > 6) break;
            ctx.lineTo(x * scale, y * scale);
          }

          ctx.stroke();
        }
      }
    }

    // Draw vector field
    const step = 12 / vectorDensity;
    for (let x = -6; x <= 6; x += step) {
      for (let y = -6; y <= 6; y += step) {
        const { vx, vy } = getVectorField(x, y);
        const len = Math.sqrt(vx * vx + vy * vy);

        if (len < 0.01) continue;

        const arrowLen = Math.min(len * 0.5, 0.8);
        const normVx = (vx / len) * arrowLen;
        const normVy = (vy / len) * arrowLen;

        const startX = x * scale;
        const startY = y * scale;
        const endX = startX + normVx * scale;
        const endY = startY + normVy * scale;

        // Color based on magnitude
        const hue = Math.min(len * 60, 280);
        ctx.strokeStyle = `hsl(${hue}, 70%, 50%)`;
        ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
        ctx.lineWidth = 2;

        // Vector line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Arrowhead
        const angle = Math.atan2(normVy, normVx);
        const arrowSize = 8;

        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(
          endX - arrowSize * Math.cos(angle - Math.PI / 6),
          endY - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          endX - arrowSize * Math.cos(angle + Math.PI / 6),
          endY - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw particles
    if (showParticles) {
      particles.forEach(particle => {
        // Trail
        if (particle.trail.length > 1) {
          ctx.strokeStyle = 'rgba(236, 72, 153, 0.3)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          particle.trail.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x * scale, point.y * scale);
            else ctx.lineTo(point.x * scale, point.y * scale);
          });
          ctx.stroke();
        }

        // Particle
        ctx.beginPath();
        ctx.arc(particle.x * scale, particle.y * scale, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ec4899';
        ctx.fill();
        ctx.strokeStyle = '#be185d';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    ctx.restore();
  }, [vectorDensity, showStreamlines, showParticles, particles, fieldType, magnitude, customFx, customFy]);

  const getDivergence = (): string => {
    switch (fieldType) {
      case 'radial':
        return (2 * magnitude).toFixed(2);
      case 'circular':
      case 'vortex':
        return '0.00';
      case 'saddle':
        return '0.00';
      default:
        return 'N/A';
    }
  };

  const getCurl = (): string => {
    switch (fieldType) {
      case 'circular':
      case 'vortex':
        return (2 * magnitude).toFixed(2);
      case 'radial':
      case 'saddle':
        return '0.00';
      default:
        return 'N/A';
    }
  };

  const TheoryContent = (
    <div>
      <h2>Champs Vectoriels</h2>
      <p>Un champ vectoriel associe un vecteur à chaque point de l'espace, montrant la direction et la magnitude en chaque position.</p>

      <h3>Types de Champs Vectoriels</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Radial :</strong> Les vecteurs pointent vers l'extérieur/intérieur depuis l'origine (source/puits)</li>
        <li><strong>Circulaire :</strong> Les vecteurs tournent autour de l'origine (champ de rotation)</li>
        <li><strong>Selle :</strong> Vers l'extérieur dans une direction, vers l'intérieur perpendiculairement</li>
        <li><strong>Vortex :</strong> Flux circulaire avec magnitude inversement proportionnelle au rayon</li>
      </ul>

      <h3>Concepts Clés</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Divergence :</strong> Mesure combien le champ s'étend depuis un point (sources/puits)</li>
        <li><strong>Rotationnel :</strong> Mesure la rotation ou circulation du champ</li>
        <li><strong>Lignes de courant :</strong> Courbes tangentes au champ vectoriel en chaque point</li>
      </ul>

      <h3>Applications</h3>
      <ul className="list-disc pl-5 space-y-1">
        <li>Dynamique des fluides (écoulement d'eau, courants d'air)</li>
        <li>Électromagnétisme (champs électriques et magnétiques)</li>
        <li>Champs gravitationnels</li>
        <li>Transfert de chaleur et diffusion</li>
      </ul>

      <div className="my-4 p-4 bg-indigo-50 border-l-4 border-indigo-500 text-indigo-900 rounded">
        <strong>Note :</strong> Les particules suivent le flux du champ vectoriel, montrant les lignes de champ !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Visualiseur de Champs Vectoriels"
      description="Explorez les champs vectoriels 2D et visualisez les motifs de flux."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <canvas ref={canvasRef} width={600} height={600} className="w-full h-full" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
              <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Divergence</div>
              <div className="text-3xl font-bold text-slate-800 font-mono">{getDivergence()}</div>
              <div className="text-xs text-slate-600 mt-1">∇ · F (sources/puits)</div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
              <div className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1">Rotationnel</div>
              <div className="text-3xl font-bold text-slate-800 font-mono">{getCurl()}</div>
              <div className="text-xs text-slate-600 mt-1">∇ × F (rotation)</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de Champ</label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'radial' as const, label: 'Radial' },
                  { id: 'circular' as const, label: 'Circulaire' },
                  { id: 'saddle' as const, label: 'Selle' },
                  { id: 'vortex' as const, label: 'Vortex' },
                  { id: 'custom' as const, label: 'Personnalisé' }
                ]).map(type => (
                  <button
                    key={type.id}
                    onClick={() => setFieldType(type.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${fieldType === type.id
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Magnitude : {magnitude.toFixed(1)}</label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={magnitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMagnitude(parseFloat(e.target.value))}
                className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Densité des Vecteurs : {vectorDensity}</label>
              <input
                type="range"
                min="10"
                max="30"
                value={vectorDensity}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVectorDensity(parseInt(e.target.value))}
                className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>

            {fieldType === 'custom' && (
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">F_x (utiliser x, y, sin, cos) :</label>
                  <input
                    type="text"
                    value={customFx}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomFx(e.target.value)}
                    placeholder="ex: y"
                    className="w-full px-2 py-1 border border-slate-300 rounded text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">F_y (utiliser x, y, sin, cos) :</label>
                  <input
                    type="text"
                    value={customFy}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomFy(e.target.value)}
                    placeholder="ex: -x"
                    className="w-full px-2 py-1 border border-slate-300 rounded text-sm font-mono"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showStreamlines}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowStreamlines(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />
                <span className="text-sm text-slate-700">Afficher les Lignes de Courant</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showParticles}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowParticles(e.target.checked)}
                  className="w-4 h-4 accent-pink-600"
                />
                <span className="text-sm text-slate-700">Afficher les Particules ({particleCount})</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={animate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAnimate(e.target.checked)}
                  className="w-4 h-4 accent-purple-600"
                />
                <span className="text-sm text-slate-700">Animer le Flux</span>
              </label>
            </div>

            {showParticles && (
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Nombre de Particules : {particleCount}</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="10"
                  value={particleCount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setParticleCount(parseInt(e.target.value))}
                  className="w-full h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-pink-600"
                />
              </div>
            )}
          </div>
        </div>

        <AIChat
          topic="Champs Vectoriels & Calcul"
          context="Visualisation des champs vectoriels et analyse de leurs propriétés."
          getParams={() => ({
            fieldType,
            magnitude,
            divergence: getDivergence(),
            curl: getCurl(),
            particles: showParticles ? particleCount : 0
          })}
        />
      </div>
    </SimulationLayout>
  );
};
