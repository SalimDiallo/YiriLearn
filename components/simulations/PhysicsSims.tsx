import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AIChat } from '../AIChat';

// --- Shared Controls ---
const ControlPanel = ({ title, children, onReset, isPlaying, setIsPlaying }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
    <div className="flex justify-between items-center border-b border-slate-100 pb-4">
      <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
      <div className="flex gap-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-2 rounded-lg transition-colors ${isPlaying ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          onClick={onReset}
          className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
        >
          <RefreshCw size={20} />
        </button>
      </div>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

const Slider = ({ label, value, min, max, onChange, unit }: any) => (
  <div>
    <div className="flex justify-between mb-1">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <span className="text-sm text-slate-500 font-mono">{value} {unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={(max - min) / 100}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
    />
  </div>
);

// --- 1. Projectile Motion ---
export const ProjectileMotion: React.FC = () => {
  const [velocity, setVelocity] = useState(50); // m/s
  const [angle, setAngle] = useState(45); // degrees
  const [gravity, setGravity] = useState(9.8); // m/s^2
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [path, setPath] = useState<{x: number, y: number}[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setTime(0);
    setPath([]);
    setIsPlaying(false);
    draw(0);
  }, [velocity, angle, gravity]);

  const getPosition = (t: number) => {
    const rad = (angle * Math.PI) / 180;
    const x = velocity * Math.cos(rad) * t;
    const y = (velocity * Math.sin(rad) * t) - (0.5 * gravity * t * t);
    return { x, y: Math.max(0, y) };
  };

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Scaling
    const scale = 4; // pixels per meter
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Draw Ground
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, height - 20, width, 20);

    // Draw Trajectory
    ctx.beginPath();
    ctx.strokeStyle = '#94a3b8';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    path.forEach((p, i) => {
      if (i === 0) ctx.moveTo(20 + p.x * scale, height - 20 - p.y * scale);
      else ctx.lineTo(20 + p.x * scale, height - 20 - p.y * scale);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Projectile
    const pos = getPosition(t);
    const cx = 20 + pos.x * scale;
    const cy = height - 20 - pos.y * scale;

    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444'; // Red ball
    ctx.fill();
    ctx.strokeStyle = '#b91c1c';
    ctx.stroke();

    // Draw Cannon
    ctx.save();
    ctx.translate(20, height - 20);
    ctx.rotate(-(angle * Math.PI) / 180);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, -5, 40, 10);
    ctx.restore();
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
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current!);
      draw(time);
    }
    return () => cancelAnimationFrame(requestRef.current!);
  }, [isPlaying]);

  // Initial draw
  useEffect(() => {
    draw(time);
  }, [velocity, angle, gravity]); 

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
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
        
        {/* Real-time Charts */}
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

      <div className="lg:col-span-1">
        <ControlPanel 
          title="Projectile Controls" 
          isPlaying={isPlaying} 
          setIsPlaying={setIsPlaying} 
          onReset={reset}
        >
          <Slider label="Initial Velocity" value={velocity} min={10} max={100} unit="m/s" onChange={setVelocity} />
          <Slider label="Launch Angle" value={angle} min={0} max={90} unit="°" onChange={setAngle} />
          <Slider label="Gravity" value={gravity} min={1.6} max={20} unit="m/s²" onChange={setGravity} />
          
          <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-800 mt-4">
             <h5 className="font-semibold mb-1">Did you know?</h5>
             At 45°, a projectile travels the farthest distance for a given speed (ignoring air resistance).
          </div>
        </ControlPanel>
      </div>

      <AIChat 
        topic="Projectile Motion" 
        context="A user is simulating projectile motion."
        getParams={() => ({ velocity, angle, gravity, currentTime: time, currentHeight: getPosition(time).y })}
      />
    </div>
  );
};

// --- 2. Pendulum ---
export const Pendulum: React.FC = () => {
  const [length, setLength] = useState(2); // meters
  const [startAngle, setStartAngle] = useState(30); // degrees
  const [mass, setMass] = useState(1); // kg
  const [gravity, setGravity] = useState(9.8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  // Equation for small angles: theta(t) = theta0 * cos(sqrt(g/L) * t)
  // For larger angles, this is an approximation, but sufficient for visual educational purposes usually.
  // We will use the exact Simple Harmonic Motion approximation for simplicity in this demo.
  
  const getTheta = (t: number) => {
    const omega = Math.sqrt(gravity / length);
    const theta0 = (startAngle * Math.PI) / 180;
    // Damping factor for realism
    const damping = Math.exp(-0.05 * t); 
    return theta0 * Math.cos(omega * t) * damping;
  };

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    if(!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const scale = 100; // pixels per meter
    const originX = width / 2;
    const originY = 50;

    ctx.clearRect(0, 0, width, height);

    const theta = getTheta(t);
    const bobX = originX + length * scale * Math.sin(theta);
    const bobY = originY + length * scale * Math.cos(theta);

    // Support
    ctx.fillStyle = '#334155';
    ctx.fillRect(originX - 25, originY - 10, 50, 10);

    // String
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bob
    ctx.beginPath();
    ctx.arc(bobX, bobY, 15 + (mass * 2), 0, Math.PI * 2);
    ctx.fillStyle = '#e11d48'; // Pink/Red
    ctx.fill();
    ctx.strokeStyle = '#881337';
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

  useEffect(() => { draw(time) }, [length, startAngle, mass]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <div className="lg:col-span-2">
         <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[500px] flex items-center justify-center">
            <canvas ref={canvasRef} width={600} height={500} className="w-full h-full object-contain" />
         </div>
      </div>
      <div className="lg:col-span-1">
        <ControlPanel 
          title="Pendulum Controls" 
          isPlaying={isPlaying} 
          setIsPlaying={setIsPlaying} 
          onReset={() => { setTime(0); setIsPlaying(false); draw(0); }}
        >
          <Slider label="String Length" value={length} min={0.5} max={4} unit="m" onChange={setLength} />
          <Slider label="Start Angle" value={startAngle} min={5} max={60} unit="°" onChange={setStartAngle} />
          <Slider label="Bob Mass" value={mass} min={0.5} max={5} unit="kg" onChange={setMass} />
          <Slider label="Gravity" value={gravity} min={1.6} max={20} unit="m/s²" onChange={setGravity} />
        </ControlPanel>
      </div>
      <AIChat 
        topic="Simple Pendulum" 
        context="Simulating a simple gravity pendulum."
        getParams={() => ({ length, mass, gravity, period: (2 * Math.PI * Math.sqrt(length/gravity)).toFixed(2) })}
      />
    </div>
  );
};

// --- 3. Spring Mass (Hooke's Law) ---
export const SpringMass: React.FC = () => {
    const [k, setK] = useState(50); // Spring constant N/m
    const [mass, setMass] = useState(2); // kg
    const [displacement, setDisplacement] = useState(2); // m
    const [isPlaying, setIsPlaying] = useState(false);
    const [time, setTime] = useState(0);

    // Simple harmonic: x(t) = A * cos(wt), w = sqrt(k/m)
    const getX = (t: number) => {
        const omega = Math.sqrt(k / mass);
        return displacement * Math.cos(omega * t);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
                {/* Wall */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-slate-300 border-r border-slate-400">
                    {Array.from({length: 20}).map((_, i) => (
                        <div key={i} className="w-full h-px bg-slate-400 my-4 transform -skew-y-12"></div>
                    ))}
                </div>

                {/* Animation Area */}
                <div className="w-full h-full flex items-center pl-8">
                     {/* Spring Visualization (SVG) */}
                     <svg width="100%" height="100" className="overflow-visible">
                        {(() => {
                            const currentX = getX(isPlaying ? time : 0);
                            const baseX = 200; // equilibrium visual position
                            const visualX = baseX + (currentX * 50); // Scale for display
                            
                            // Generate zigzag path for spring
                            const segments = 20;
                            const widthPerSeg = visualX / segments;
                            let path = `M 0 50 `;
                            for(let i=1; i<=segments; i++) {
                                path += `L ${i * widthPerSeg} ${i % 2 === 0 ? 30 : 70} `;
                            }

                            return (
                                <g>
                                    <path d={path} stroke="#475569" strokeWidth="4" fill="none" />
                                    <rect x={visualX} y={20} width={60} height={60} fill="#3b82f6" rx="4" stroke="#1d4ed8" strokeWidth="2" />
                                    <text x={visualX + 30} y={55} textAnchor="middle" fill="white" fontSize="12">{mass}kg</text>
                                </g>
                            );
                        })()}
                     </svg>
                </div>
                
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-slate-500 font-mono text-sm">
                    Time: {time.toFixed(2)}s
                </div>
            </div>

            <div className="lg:col-span-1">
                <ControlPanel 
                    title="Spring System" 
                    isPlaying={isPlaying} 
                    setIsPlaying={setIsPlaying}
                    onReset={() => setTime(0)}
                >
                    <Slider label="Spring Constant (k)" value={k} min={10} max={200} unit="N/m" onChange={setK} />
                    <Slider label="Mass" value={mass} min={0.5} max={10} unit="kg" onChange={setMass} />
                    <Slider label="Initial Displacement" value={displacement} min={-3} max={3} unit="m" onChange={setDisplacement} />
                </ControlPanel>
            </div>
            
            <div className="hidden lg:block lg:col-span-3">
                 {/* Logic loop */}
                 <EffectLoop isPlaying={isPlaying} setTime={setTime} />
            </div>
            <AIChat 
                topic="Hooke's Law & Simple Harmonic Motion" 
                context="Mass on a spring simulation."
                getParams={() => ({ springConstant: k, mass, amplitude: displacement, period: (2 * Math.PI * Math.sqrt(mass/k)).toFixed(2) })}
            />
        </div>
    );
};

// Helper component for logic loop in functional components to avoid heavy re-renders
const EffectLoop = ({ isPlaying, setTime }: { isPlaying: boolean, setTime: React.Dispatch<React.SetStateAction<number>> }) => {
    useEffect(() => {
        let handle: number;
        const loop = () => {
            setTime(t => t + 0.02);
            handle = requestAnimationFrame(loop);
        };
        if(isPlaying) handle = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(handle);
    }, [isPlaying, setTime]);
    return null;
};