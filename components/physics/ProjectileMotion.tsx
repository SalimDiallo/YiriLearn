import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AIChat } from '../AIChat';
import { ControlPanel, Slider } from '../shared/Controls';
import { SimulationLayout } from '../shared/SimulationLayout';

export const ProjectileMotion: React.FC = () => {
  const [velocity, setVelocity] = useState(50);
  const [angle, setAngle] = useState(45);
  const [gravity, setGravity] = useState(9.8);
  const [mass, setMass] = useState(1);
  const [airResistance, setAirResistance] = useState(0);
  const [projectileType, setProjectileType] = useState<'ball' | 'arrow' | 'rocket'>('ball');
  const [showVectors, setShowVectors] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [path, setPath] = useState<{x: number, y: number, vx: number, vy: number}[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setTime(0);
    setPath([]);
    setIsPlaying(false);
    draw(0);
  }, [velocity, angle, gravity, mass, airResistance]);

  const getPosition = (t: number) => {
    const rad = (angle * Math.PI) / 180;
    const v0x = velocity * Math.cos(rad);
    const v0y = velocity * Math.sin(rad);

    // With air resistance (simplified model)
    const k = airResistance / mass;
    const x = k > 0 ? (v0x / k) * (1 - Math.exp(-k * t)) : v0x * t;
    const y = k > 0
      ? ((v0y + gravity / k) / k) * (1 - Math.exp(-k * t)) - (gravity / k) * t
      : v0y * t - 0.5 * gravity * t * t;

    const vx = k > 0 ? v0x * Math.exp(-k * t) : v0x;
    const vy = k > 0 ? (v0y + gravity / k) * Math.exp(-k * t) - gravity / k : v0y - gravity * t;

    return { x, y: Math.max(0, y), vx, vy };
  };

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 4;
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height - 20);
    gradient.addColorStop(0, '#3b82f6');
    gradient.addColorStop(1, '#93c5fd');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height - 20);

    // Ground with texture
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, height - 20, width, 20);
    ctx.fillStyle = '#059669';
    for (let i = 0; i < width; i += 10) {
      ctx.fillRect(i, height - 20, 5, 2);
    }

    // Trajectory trail
    if (showTrail && path.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      path.forEach((p, i) => {
        if (i === 0) ctx.moveTo(20 + p.x * scale, height - 20 - p.y * scale);
        else ctx.lineTo(20 + p.x * scale, height - 20 - p.y * scale);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Trail dots
      path.forEach((p, i) => {
        if (i % 5 === 0) {
          ctx.beginPath();
          ctx.arc(20 + p.x * scale, height - 20 - p.y * scale, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
          ctx.fill();
        }
      });
    }

    // Projectile
    const pos = getPosition(t);
    const cx = 20 + pos.x * scale;
    const cy = height - 20 - pos.y * scale;

    // Draw projectile based on type
    ctx.save();
    ctx.translate(cx, cy);
    const velocityAngle = Math.atan2(-pos.vy, pos.vx);
    ctx.rotate(velocityAngle);

    if (projectileType === 'ball') {
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      const ballGrad = ctx.createRadialGradient(-2, -2, 0, 0, 0, 8);
      ballGrad.addColorStop(0, '#fca5a5');
      ballGrad.addColorStop(1, '#ef4444');
      ctx.fillStyle = ballGrad;
      ctx.fill();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (projectileType === 'arrow') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-15, -2, 20, 4);
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(15, -5);
      ctx.lineTo(15, 5);
      ctx.closePath();
      ctx.fillStyle = '#dc2626';
      ctx.fill();
    } else if (projectileType === 'rocket') {
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-10, -4, 20, 8);
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(18, -6);
      ctx.lineTo(18, 6);
      ctx.closePath();
      ctx.fill();
      // Flame
      if (isPlaying) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-15 - Math.random() * 5, -3);
        ctx.lineTo(-15 - Math.random() * 5, 3);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();

    // Velocity vectors
    if (showVectors) {
      const vectorScale = 0.5;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);

      // Horizontal velocity vector
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + pos.vx * vectorScale, cy);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(cx + pos.vx * vectorScale, cy);
      ctx.lineTo(cx + pos.vx * vectorScale - 5, cy - 3);
      ctx.lineTo(cx + pos.vx * vectorScale - 5, cy + 3);
      ctx.closePath();
      ctx.fill();

      // Vertical velocity vector
      ctx.strokeStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - pos.vy * vectorScale);
      ctx.stroke();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(cx, cy - pos.vy * vectorScale);
      ctx.lineTo(cx - 3, cy - pos.vy * vectorScale + 5);
      ctx.lineTo(cx + 3, cy - pos.vy * vectorScale + 5);
      ctx.closePath();
      ctx.fill();

      // Labels
      ctx.font = '12px monospace';
      ctx.fillStyle = '#dc2626';
      ctx.fillText(`Vx: ${pos.vx.toFixed(1)}`, cx + pos.vx * vectorScale + 5, cy - 5);
      ctx.fillStyle = '#2563eb';
      ctx.fillText(`Vy: ${pos.vy.toFixed(1)}`, cx + 5, cy - pos.vy * vectorScale);
    }

    // Cannon
    ctx.save();
    ctx.translate(20, height - 20);
    ctx.rotate(-(angle * Math.PI) / 180);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, -5, 40, 10);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, -3, 40, 6);
    ctx.restore();

    // Launch point
    ctx.beginPath();
    ctx.arc(20, height - 20, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#64748b';
    ctx.fill();
  };

  const animate = () => {
    setTime(prev => {
      const dt = 0.1; 
      const newTime = prev + dt;
      const pos = getPosition(newTime);
      
      if (pos.y <= 0 && newTime > 0.1) {
        setIsPlaying(false);
        return prev;
      }

      setPath(curr => [...curr, pos]);
      draw(newTime);
      return newTime;
    });
    
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isPlaying) requestRef.current = requestAnimationFrame(animate);
    else {
      cancelAnimationFrame(requestRef.current!);
      draw(time);
    }
    return () => cancelAnimationFrame(requestRef.current!);
  }, [isPlaying]);

  useEffect(() => { draw(time); }, [velocity, angle, gravity, mass, airResistance, projectileType, showVectors, showTrail, isPlaying]); 

  const TheoryContent = (
    <div>
      <h2>Projectile Motion Equations</h2>
      <p>Projectile motion is a form of motion experienced by an object or particle that is projected near the Earth's surface and moves along a curved path under the action of gravity only.</p>
      
      <h3>Key Formulas</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Horizontal Position (x):</strong> <code>x(t) = v₀ ⋅ cos(θ) ⋅ t</code></li>
        <li><strong>Vertical Position (y):</strong> <code>y(t) = v₀ ⋅ sin(θ) ⋅ t - ½ ⋅ g ⋅ t²</code></li>
        <li><strong>Maximum Height:</strong> <code>H = (v₀² ⋅ sin²(θ)) / (2 ⋅ g)</code></li>
        <li><strong>Range:</strong> <code>R = (v₀² ⋅ sin(2θ)) / g</code></li>
      </ul>
      
      <div className="my-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-900 rounded">
        <strong>Note:</strong> The maximum range is achieved at a launch angle of 45° (assuming the launch and landing heights are the same).
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Projectile Motion"
      description="Study the parabolic path of an object launched into the air."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative h-[400px]">
             <canvas 
               ref={canvasRef} 
               width={800} 
               height={400} 
               className="w-full h-full object-contain bg-slate-50"
             />
             <div className="absolute top-4 right-4 bg-white/90 p-2 rounded text-xs font-mono border border-slate-200">
               Time: {time.toFixed(1)}s <br/>
               Height: {getPosition(time).y.toFixed(1)}m <br/>
               Distance: {getPosition(time).x.toFixed(1)}m
             </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-64">
             <h4 className="text-sm font-bold text-slate-500 mb-4">Vertical Position (y) vs Time</h4>
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={path.map((p, i) => ({ t: (i * 0.1).toFixed(1), y: p.y.toFixed(1) }))}>
                 <CartesianGrid strokeDasharray="3 3" />
                 <XAxis dataKey="t" label={{ value: 'Time (s)', position: 'insideBottomRight', offset: -5 }} />
                 <YAxis label={{ value: 'Height (m)', angle: -90, position: 'insideLeft' }} />
                 <Tooltip />
                 <Line type="monotone" dataKey="y" stroke="#3b82f6" dot={false} strokeWidth={2} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <ControlPanel
            title="Projectile Controls"
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            onReset={reset}
          >
            <Slider label="Initial Velocity" value={velocity} min={10} max={100} unit="m/s" onChange={setVelocity} />
            <Slider label="Launch Angle" value={angle} min={0} max={90} unit="°" onChange={setAngle} />
            <Slider label="Gravity" value={gravity} min={1.6} max={20} unit="m/s²" onChange={setGravity} />
            <Slider label="Mass" value={mass} min={0.1} max={5} step={0.1} unit="kg" onChange={setMass} />
            <Slider label="Air Resistance" value={airResistance} min={0} max={2} step={0.1} unit="kg/s" onChange={setAirResistance} />
          </ControlPanel>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-800 text-sm mb-2">Projectile Type</h4>
            <div className="grid grid-cols-3 gap-2">
              {(['ball', 'arrow', 'rocket'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setProjectileType(type)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    projectileType === type
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showVectors}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowVectors(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-slate-700">Show Velocity Vectors</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTrail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowTrail(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-slate-700">Show Trajectory Trail</span>
              </label>
            </div>
          </div>
        </div>

        <AIChat
          topic="Projectile Motion"
          context="A user is simulating projectile motion with customizable parameters."
          getParams={() => ({
            velocity,
            angle,
            gravity,
            mass,
            airResistance,
            projectileType,
            currentTime: time,
            currentHeight: getPosition(time).y,
            range: getPosition(time).x
          })}
        />
      </div>
    </SimulationLayout>
  );
};