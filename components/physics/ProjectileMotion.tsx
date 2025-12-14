import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';
import {
  Target, Rocket, Circle, ArrowRight, Zap, Globe,
  RotateCcw, Play, Pause, ChevronDown, ChevronUp,
  Info, X, Lightbulb, Award, Settings, Eye
} from 'lucide-react';

// Types
type ProjectileType = 'ball' | 'cannonball' | 'arrow' | 'rocket' | 'golf' | 'football';
type Environment = 'earth' | 'moon' | 'mars' | 'jupiter' | 'underwater' | 'vacuum';
type LaunchScenario = 'standard' | 'horizontal' | 'elevated' | 'vertical' | 'target' | 'hoop';

interface EnvironmentConfig {
  name: string;
  emoji: string;
  gravity: number;
  airDensity: number;
  bgGradient: [string, string];
  groundColor: string;
  description: string;
}

interface ProjectileConfig {
  name: string;
  mass: number;
  dragCoeff: number;
  area: number;
  color: string;
  emoji: string;
}

interface ScenarioConfig {
  name: string;
  description: string;
  emoji: string;
  launchHeight: number;
  hasTarget: boolean;
  hasHoop: boolean;
  defaultAngle: number | null;
}

// Configurations
const environments: Record<Environment, EnvironmentConfig> = {
  earth: { name: 'Terre', emoji: '🌍', gravity: 9.81, airDensity: 1.225, bgGradient: ['#1e40af', '#7dd3fc'], groundColor: '#22c55e', description: 'Conditions normales' },
  moon: { name: 'Lune', emoji: '🌙', gravity: 1.62, airDensity: 0, bgGradient: ['#0f172a', '#475569'], groundColor: '#6b7280', description: 'Gravité 6× plus faible' },
  mars: { name: 'Mars', emoji: '🔴', gravity: 3.71, airDensity: 0.02, bgGradient: ['#7f1d1d', '#fca5a5'], groundColor: '#b91c1c', description: 'Gravité 2.6× plus faible' },
  jupiter: { name: 'Jupiter', emoji: '🟠', gravity: 24.79, airDensity: 0.16, bgGradient: ['#78350f', '#fde68a'], groundColor: '#d97706', description: 'Gravité 2.5× plus forte' },
  underwater: { name: 'Sous l\'eau', emoji: '🌊', gravity: 9.81, airDensity: 1000, bgGradient: ['#0c4a6e', '#7dd3fc'], groundColor: '#0891b2', description: 'Forte résistance' },
  vacuum: { name: 'Vide', emoji: '✨', gravity: 9.81, airDensity: 0, bgGradient: ['#1e1b4b', '#6366f1'], groundColor: '#4f46e5', description: 'Aucune résistance' }
};

const projectiles: Record<ProjectileType, ProjectileConfig> = {
  ball: { name: 'Balle', mass: 0.15, dragCoeff: 0.47, area: 0.0038, color: '#ef4444', emoji: '⚾' },
  cannonball: { name: 'Boulet', mass: 5, dragCoeff: 0.47, area: 0.0314, color: '#374151', emoji: '⚫' },
  arrow: { name: 'Flèche', mass: 0.025, dragCoeff: 0.05, area: 0.0003, color: '#92400e', emoji: '🏹' },
  rocket: { name: 'Fusée', mass: 0.5, dragCoeff: 0.15, area: 0.001, color: '#dc2626', emoji: '🚀' },
  golf: { name: 'Golf', mass: 0.046, dragCoeff: 0.25, area: 0.00143, color: '#f8fafc', emoji: '⛳' },
  football: { name: 'Foot', mass: 0.43, dragCoeff: 0.25, area: 0.038, color: '#fbbf24', emoji: '⚽' }
};

const scenarios: Record<LaunchScenario, ScenarioConfig> = {
  standard: { name: 'Tir libre', description: 'Lancez et observez la trajectoire', emoji: '🎯', launchHeight: 0, hasTarget: false, hasHoop: false, defaultAngle: null },
  horizontal: { name: 'Tir horizontal', description: 'Chute depuis une hauteur', emoji: '➡️', launchHeight: 80, hasTarget: false, hasHoop: false, defaultAngle: 0 },
  elevated: { name: 'Plateforme', description: 'Tir depuis une hauteur', emoji: '🏔️', launchHeight: 60, hasTarget: false, hasHoop: false, defaultAngle: null },
  vertical: { name: 'Tir vertical', description: 'Tout droit vers le haut', emoji: '⬆️', launchHeight: 0, hasTarget: false, hasHoop: false, defaultAngle: 90 },
  target: { name: 'Défi cible', description: 'Touchez la cible!', emoji: '🎯', launchHeight: 0, hasTarget: true, hasHoop: false, defaultAngle: null },
  hoop: { name: 'Défi cerceau', description: 'Passez à travers!', emoji: '⭕', launchHeight: 0, hasTarget: false, hasHoop: true, defaultAngle: null }
};

// Tooltip component
const Tip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <div onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
        {children}
      </div>
      {show && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 text-white text-xs rounded-lg shadow-xl whitespace-nowrap">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </div>
  );
};

// Slider with visual feedback
const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
  tip?: string;
  color?: string;
}> = ({ label, value, min, max, step = 1, unit, onChange, tip, color = 'indigo' }) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-700 flex items-center gap-1">
          {label}
          {tip && (
            <Tip text={tip}>
              <Info size={14} className="text-slate-400 cursor-help" />
            </Tip>
          )}
        </label>
        <span className={`text-sm font-bold text-${color}-600 bg-${color}-50 px-2 py-0.5 rounded`}>
          {value.toFixed(step < 1 ? 1 : 0)} {unit}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
          style={{
            background: `linear-gradient(to right, rgb(99 102 241) ${percentage}%, rgb(226 232 240) ${percentage}%)`
          }}
        />
      </div>
    </div>
  );
};

export const ProjectileMotion: React.FC = () => {
  // Core physics
  const [velocity, setVelocity] = useState(50);
  const [angle, setAngle] = useState(45);
  const [mass, setMass] = useState(1);

  // Scenario controls
  const [environment, setEnvironment] = useState<Environment>('earth');
  const [projectileType, setProjectileType] = useState<ProjectileType>('ball');
  const [scenario, setScenario] = useState<LaunchScenario>('standard');

  // Visualization
  const [showVectors, setShowVectors] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [showPrediction, setShowPrediction] = useState(true);
  const [showEnergy, setShowEnergy] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Tutorial
  const [showTutorial, setShowTutorial] = useState(true);
  const [tutorialStep, setTutorialStep] = useState(0);

  // Animation
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [path, setPath] = useState<{ x: number; y: number; vx: number; vy: number; ke: number; pe: number }[]>([]);
  const [score, setScore] = useState(0);
  const [hitTarget, setHitTarget] = useState(false);
  const [bestScore, setBestScore] = useState(0);

  // Target position
  const [targetX] = useState(140);
  const [targetY] = useState(25);
  const [hoopX] = useState(100);
  const [hoopY] = useState(45);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  const env = environments[environment];
  const proj = projectiles[projectileType];
  const scen = scenarios[scenario];

  // Get actual angle based on scenario
  const actualAngle = scen.defaultAngle !== null ? scen.defaultAngle : angle;

  // Tutorial steps
  const tutorialSteps = [
    { title: "Bienvenue! 🚀", content: "Explorez la physique des projectiles. Ajustez les paramètres et observez!" },
    { title: "Vitesse & Angle", content: "Modifiez la vitesse et l'angle pour changer la trajectoire." },
    { title: "Environnements", content: "Testez sur la Lune, Mars ou Jupiter pour voir l'effet de la gravité!" },
    { title: "Défis", content: "Essayez les modes Cible et Cerceau pour tester votre précision!" }
  ];

  // Physics calculations
  const getPosition = useCallback((t: number) => {
    const launchHeight = scen.launchHeight;
    const rad = (actualAngle * Math.PI) / 180;
    const v0x = velocity * Math.cos(rad);
    const v0y = velocity * Math.sin(rad);
    const g = env.gravity;

    const rho = env.airDensity;
    const Cd = proj.dragCoeff;
    const A = proj.area;
    const m = mass * proj.mass;
    const k = (0.5 * rho * Cd * A) / m;

    let x, y, vx, vy;

    if (k > 0.001) {
      x = (v0x / k) * (1 - Math.exp(-k * t));
      y = launchHeight + ((v0y + g / k) / k) * (1 - Math.exp(-k * t)) - (g / k) * t;
      vx = v0x * Math.exp(-k * t);
      vy = (v0y + g / k) * Math.exp(-k * t) - g / k;
    } else {
      x = v0x * t;
      y = launchHeight + v0y * t - 0.5 * g * t * t;
      vx = v0x;
      vy = v0y - g * t;
    }

    const speed = Math.sqrt(vx * vx + vy * vy);
    const ke = 0.5 * m * speed * speed;
    const pe = m * g * Math.max(0, y);

    return { x, y: Math.max(0, y), vx, vy, ke, pe };
  }, [velocity, actualAngle, environment, mass, env, proj, scen]);

  // Predicted trajectory
  const getPredictedPath = useCallback(() => {
    const points = [];
    let t = 0;
    while (t < 15) {
      const pos = getPosition(t);
      if (pos.y <= 0 && t > 0.05) break;
      points.push(pos);
      t += 0.04;
    }
    return points;
  }, [getPosition]);

  // Check collisions
  const checkTargetHit = useCallback((pos: { x: number; y: number }) => {
    if (scenario === 'target') {
      const dist = Math.sqrt((pos.x - targetX) ** 2 + (pos.y - targetY) ** 2);
      if (dist < 12) {
        setHitTarget(true);
        const newScore = score + 100;
        setScore(newScore);
        if (newScore > bestScore) setBestScore(newScore);
        return true;
      }
    } else if (scenario === 'hoop') {
      const dist = Math.sqrt((pos.x - hoopX) ** 2 + (pos.y - hoopY) ** 2);
      if (dist < 18 && dist > 8) {
        setHitTarget(true);
        const newScore = score + 150;
        setScore(newScore);
        if (newScore > bestScore) setBestScore(newScore);
        return true;
      }
    }
    return false;
  }, [scenario, targetX, targetY, hoopX, hoopY, score, bestScore]);

  // Draw
  const draw = useCallback((t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 3.5;
    const width = canvas.width;
    const height = canvas.height;
    const groundY = height - 35;
    const launchX = 40;
    const launchY = groundY - (scen.launchHeight * scale / 4);

    ctx.clearRect(0, 0, width, height);

    // Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, env.bgGradient[0]);
    skyGrad.addColorStop(1, env.bgGradient[1]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, groundY);

    // Stars for space
    if (environment === 'moon' || environment === 'vacuum') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        ctx.arc((i * 23) % width, (i * 17) % (groundY - 20), 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bubbles underwater
    if (environment === 'underwater') {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      for (let i = 0; i < 15; i++) {
        const bx = (i * 53 + t * 15) % width;
        const by = groundY - 20 - ((i * 37 + t * 25) % (groundY - 40));
        ctx.beginPath();
        ctx.arc(bx, by, 2 + Math.sin(t + i) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ground
    ctx.fillStyle = env.groundColor;
    ctx.fillRect(0, groundY, width, height - groundY);

    // Grass texture
    if (environment === 'earth') {
      ctx.fillStyle = '#16a34a';
      for (let x = 0; x < width; x += 8) {
        ctx.fillRect(x, groundY, 4, 3);
      }
    }

    // Platform
    if (scen.launchHeight > 0) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, launchY, 50, groundY - launchY);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, launchY, 50, 5);
    }

    // Predicted path
    if (showPrediction && !isPlaying) {
      const predicted = getPredictedPath();
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      predicted.forEach((p, i) => {
        const px = launchX + p.x * scale;
        const py = launchY - p.y * scale + (scen.launchHeight * scale / 4);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Landing marker
      if (predicted.length > 0) {
        const last = predicted[predicted.length - 1];
        const lx = launchX + last.x * scale;
        ctx.beginPath();
        ctx.arc(lx, groundY, 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Actual trail
    if (showTrail && path.length > 1) {
      ctx.beginPath();
      const trailGrad = ctx.createLinearGradient(
        launchX + path[0].x * scale, 0,
        launchX + path[path.length - 1].x * scale, 0
      );
      trailGrad.addColorStop(0, `${proj.color}40`);
      trailGrad.addColorStop(1, proj.color);
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      path.forEach((p, i) => {
        const px = launchX + p.x * scale;
        const py = launchY - p.y * scale + (scen.launchHeight * scale / 4);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Target
    if (scenario === 'target') {
      const tx = launchX + targetX * scale;
      const ty = groundY - targetY * scale;

      // Target rings
      [20, 14, 8].forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? (hitTarget ? '#22c55e' : '#ef4444') : '#fff';
        ctx.fill();
      });

      // "X" marker
      ctx.strokeStyle = hitTarget ? '#166534' : '#991b1b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx - 4, ty - 4);
      ctx.lineTo(tx + 4, ty + 4);
      ctx.moveTo(tx + 4, ty - 4);
      ctx.lineTo(tx - 4, ty + 4);
      ctx.stroke();
    }

    // Hoop
    if (scenario === 'hoop') {
      const hx = launchX + hoopX * scale;
      const hy = groundY - hoopY * scale;

      ctx.beginPath();
      ctx.arc(hx, hy, 18, 0, Math.PI * 2);
      ctx.strokeStyle = hitTarget ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Inner glow
      ctx.beginPath();
      ctx.arc(hx, hy, 14, 0, Math.PI * 2);
      ctx.strokeStyle = hitTarget ? '#86efac' : '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Projectile
    const pos = getPosition(t);
    const cx = launchX + pos.x * scale;
    const cy = launchY - pos.y * scale + (scen.launchHeight * scale / 4);

    ctx.save();
    ctx.translate(cx, cy);
    const velAngle = Math.atan2(-pos.vy, pos.vx);
    ctx.rotate(velAngle);

    // Draw projectile based on type
    switch (projectileType) {
      case 'ball':
      case 'golf':
      case 'football': {
        const size = projectileType === 'football' ? 10 : 8;
        ctx.beginPath();
        if (projectileType === 'football') {
          ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(0, 0, size, 0, Math.PI * 2);
        }
        const grad = ctx.createRadialGradient(-2, -2, 0, 0, 0, size);
        grad.addColorStop(0, '#fff');
        grad.addColorStop(1, proj.color);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#00000030';
        ctx.lineWidth = 1;
        ctx.stroke();
        break;
      }
      case 'cannonball': {
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        const cGrad = ctx.createRadialGradient(-3, -3, 0, 0, 0, 10);
        cGrad.addColorStop(0, '#9ca3af');
        cGrad.addColorStop(1, '#1f2937');
        ctx.fillStyle = cGrad;
        ctx.fill();
        break;
      }
      case 'arrow': {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-18, -2, 22, 4);
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(14, -5);
        ctx.lineTo(14, 5);
        ctx.closePath();
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(-18, -4, 6, 2);
        ctx.fillRect(-18, 2, 6, 2);
        break;
      }
      case 'rocket': {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-10, -4, 20, 8);
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(18, -6);
        ctx.lineTo(18, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#be123c';
        ctx.fillRect(-10, -7, 5, 3);
        ctx.fillRect(-10, 4, 5, 3);
        if (isPlaying) {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(-18 - Math.random() * 6, -3);
          ctx.lineTo(-18 - Math.random() * 6, 3);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
    }
    ctx.restore();

    // Velocity vectors
    if (showVectors && (isPlaying || t > 0)) {
      const vecScale = 0.35;

      // Vx (red)
      if (Math.abs(pos.vx) > 0.5) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + pos.vx * vecScale, cy);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(cx + pos.vx * vecScale, cy);
        ctx.lineTo(cx + pos.vx * vecScale - 5, cy - 4);
        ctx.lineTo(cx + pos.vx * vecScale - 5, cy + 4);
        ctx.closePath();
        ctx.fill();
      }

      // Vy (blue)
      if (Math.abs(pos.vy) > 0.5) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy - pos.vy * vecScale);
        ctx.stroke();
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        const vyEnd = cy - pos.vy * vecScale;
        const arrowDir = pos.vy > 0 ? 1 : -1;
        ctx.moveTo(cx, vyEnd);
        ctx.lineTo(cx - 4, vyEnd + 5 * arrowDir);
        ctx.lineTo(cx + 4, vyEnd + 5 * arrowDir);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Cannon
    ctx.save();
    ctx.translate(launchX, launchY);
    ctx.rotate(-(actualAngle * Math.PI) / 180);

    // Cannon barrel
    const barrelGrad = ctx.createLinearGradient(0, -6, 0, 6);
    barrelGrad.addColorStop(0, '#64748b');
    barrelGrad.addColorStop(0.5, '#334155');
    barrelGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(0, -6, 45, 12, 2);
    ctx.fill();

    // Barrel highlight
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(5, -5, 35, 3);

    ctx.restore();

    // Cannon base
    ctx.beginPath();
    ctx.arc(launchX, launchY, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(launchX, launchY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    // Angle indicator (when not playing)
    if (!isPlaying && scen.defaultAngle === null) {
      ctx.save();
      ctx.translate(launchX, launchY);

      // Arc
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, -(actualAngle * Math.PI) / 180, true);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Angle text
      ctx.rotate(-(actualAngle * Math.PI) / 360);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`${actualAngle}°`, 35, 4);

      ctx.restore();
    }
  }, [environment, projectileType, scenario, actualAngle, showVectors, showTrail, showPrediction, path, hitTarget, isPlaying, getPosition, getPredictedPath, env, proj, scen, targetX, targetY, hoopX, hoopY]);

  // Animation
  const animate = useCallback(() => {
    setTime(prev => {
      const dt = 0.06;
      const newTime = prev + dt;
      const pos = getPosition(newTime);

      if (pos.y <= 0 && newTime > 0.1) {
        setIsPlaying(false);
        return prev;
      }

      checkTargetHit(pos);
      setPath(curr => [...curr, pos]);
      draw(newTime);
      return newTime;
    });
  }, [getPosition, draw, checkTargetHit]);

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
      return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
    } else {
      draw(time);
    }
  }, [isPlaying, animate, draw, time]);

  useEffect(() => { draw(time); }, [velocity, angle, environment, projectileType, scenario, mass, showVectors, showTrail, showPrediction, draw, time]);

  const reset = useCallback(() => {
    setTime(0);
    setPath([]);
    setIsPlaying(false);
    setHitTarget(false);
    draw(0);
  }, [draw]);

  // Metrics
  const predicted = getPredictedPath();
  const maxHeight = Math.max(...predicted.map(p => p.y), 0);
  const range = predicted.length > 0 ? predicted[predicted.length - 1].x : 0;
  const flightTime = predicted.length * 0.04;
  const currentPos = getPosition(time);

  const TheoryContent = (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">🎯 Physique du Projectile</h2>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <h3 className="font-bold text-blue-800 mb-2">Équations clés</h3>
        <div className="space-y-1 text-sm font-mono">
          <p><span className="text-blue-600">x(t)</span> = v₀·cos(θ)·t</p>
          <p><span className="text-blue-600">y(t)</span> = v₀·sin(θ)·t - ½gt²</p>
          <p><span className="text-green-600">Hmax</span> = v₀²·sin²(θ) / 2g</p>
          <p><span className="text-amber-600">Portée</span> = v₀²·sin(2θ) / g</p>
        </div>
      </div>

      <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
        <h3 className="font-bold text-amber-800 mb-2">💡 Astuces</h3>
        <ul className="text-sm space-y-1 text-amber-900">
          <li>• <strong>45°</strong> = portée maximale (sans air)</li>
          <li>• <strong>Lune</strong> = 6× plus de portée qu'sur Terre</li>
          <li>• <strong>Vide</strong> = trajectoire parabolique parfaite</li>
        </ul>
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Mouvement de Projectile"
      description="Lancez, observez, apprenez!"
      theoryContent={TheoryContent}
    >
      <div className="flex flex-col lg:flex-row gap-4 h-full p-4">
        {/* Main Area */}
        <div className="flex-1 space-y-4">
          {/* Quick scenario selector */}
          <div className="flex flex-wrap gap-2">
            {Object.entries(scenarios).map(([key, s]) => (
              <Tip key={key} text={s.description}>
                <button
                  onClick={() => { setScenario(key as LaunchScenario); reset(); }}
                  className={`px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${scenario === key
                      ? 'bg-indigo-600 text-white shadow-lg scale-105'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 hover:border-indigo-300'
                    }`}
                >
                  <span>{s.emoji}</span>
                  <span className="hidden sm:inline">{s.name}</span>
                </button>
              </Tip>
            ))}
          </div>

          {/* Canvas */}
          <div className="relative bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={850}
              height={380}
              className="w-full h-[380px]"
            />

            {/* Live stats */}
            <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm rounded-xl p-3 text-white text-sm space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="text-slate-300">⏱️</span>
                <span className="font-mono font-bold">{time.toFixed(2)}s</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-green-400">📏</span>
                <span className="font-mono font-bold">{currentPos.x.toFixed(1)}m</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-blue-400">🔝</span>
                <span className="font-mono font-bold">{currentPos.y.toFixed(1)}m</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-amber-400">💨</span>
                <span className="font-mono font-bold">{Math.sqrt(currentPos.vx ** 2 + currentPos.vy ** 2).toFixed(1)}m/s</span>
              </div>
            </div>

            {/* Predictions panel */}
            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 flex gap-6 text-sm border border-slate-200">
              <div className="text-center">
                <div className="text-slate-500 text-xs">Portée</div>
                <div className="font-bold text-green-600">{range.toFixed(1)}m</div>
              </div>
              <div className="text-center">
                <div className="text-slate-500 text-xs">Hmax</div>
                <div className="font-bold text-blue-600">{(maxHeight + scen.launchHeight).toFixed(1)}m</div>
              </div>
              <div className="text-center">
                <div className="text-slate-500 text-xs">Temps</div>
                <div className="font-bold text-amber-600">{flightTime.toFixed(2)}s</div>
              </div>
            </div>

            {/* Score for challenges */}
            {(scenario === 'target' || scenario === 'hoop') && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl px-4 py-2 flex items-center gap-3 shadow-lg">
                <Award size={20} />
                <div>
                  <div className="text-xs opacity-80">Score</div>
                  <div className="font-bold text-lg">{score}</div>
                </div>
                {bestScore > 0 && (
                  <div className="border-l border-white/30 pl-3">
                    <div className="text-xs opacity-80">Record</div>
                    <div className="font-bold">{bestScore}</div>
                  </div>
                )}
              </div>
            )}

            {/* Success overlay */}
            {hitTarget && (
              <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm flex items-center justify-center">
                <div className="bg-green-500 text-white px-8 py-4 rounded-2xl font-bold text-xl flex items-center gap-3 animate-bounce shadow-2xl">
                  🎉 Cible atteinte! +{scenario === 'hoop' ? 150 : 100}
                </div>
              </div>
            )}
          </div>

          {/* Environment selector */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {Object.entries(environments).map(([key, e]) => (
              <Tip key={key} text={e.description}>
                <button
                  onClick={() => { setEnvironment(key as Environment); reset(); }}
                  className={`p-3 rounded-xl text-center transition-all ${environment === key
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg ring-2 ring-indigo-300'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                    }`}
                >
                  <div className="text-2xl mb-1">{e.emoji}</div>
                  <div className="text-xs font-medium">{e.name}</div>
                </button>
              </Tip>
            ))}
          </div>

          {/* Energy graph */}
          {showEnergy && path.length > 2 && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-44">
              <h4 className="text-sm font-bold text-slate-600 mb-2">⚡ Énergie (Joules)</h4>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={path.map((p, i) => ({ t: (i * 0.06).toFixed(2), ec: p.ke, ep: p.pe }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="ec" name="Cinétique" stroke="#ef4444" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="ep" name="Potentielle" stroke="#3b82f6" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Controls Panel */}
        <div className="w-full lg:w-80 space-y-4">
          {/* Play/Reset */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4">
            <div className="flex gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex-1 py-3 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 ${isPlaying
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg'
                  }`}
              >
                {isPlaying ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Lancer!</>}
              </button>
              <button
                onClick={reset}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all active:scale-95"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>

          {/* Main controls */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Settings size={18} /> Paramètres
            </h3>

            <Slider
              label="Vitesse"
              value={velocity}
              min={10}
              max={120}
              unit="m/s"
              onChange={setVelocity}
              tip="Plus la vitesse est élevée, plus le projectile ira loin"
            />

            {scen.defaultAngle === null && (
              <Slider
                label="Angle"
                value={angle}
                min={5}
                max={85}
                unit="°"
                onChange={setAngle}
                tip="45° donne la portée maximale (sans résistance)"
              />
            )}

            <Slider
              label="Masse"
              value={mass}
              min={0.5}
              max={3}
              step={0.1}
              unit="×"
              onChange={setMass}
              tip="La masse affecte surtout la résistance de l'air"
            />
          </div>

          {/* Projectile type */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4">
            <h3 className="font-bold text-slate-800 mb-3">🎱 Projectile</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(projectiles).map(([key, p]) => (
                <button
                  key={key}
                  onClick={() => setProjectileType(key as ProjectileType)}
                  className={`p-2 rounded-xl text-center transition-all ${projectileType === key
                      ? 'bg-indigo-100 ring-2 ring-indigo-500 text-indigo-700'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                    }`}
                >
                  <div className="text-xl">{p.emoji}</div>
                  <div className="text-xs font-medium mt-1">{p.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Display options */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between text-slate-800 font-bold"
            >
              <span className="flex items-center gap-2"><Eye size={18} /> Affichage</span>
              {showAdvanced ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-2">
                {[
                  { key: 'vectors', label: 'Vecteurs vitesse', value: showVectors, set: setShowVectors, icon: '🎯' },
                  { key: 'trail', label: 'Trajectoire', value: showTrail, set: setShowTrail, icon: '✨' },
                  { key: 'prediction', label: 'Prédiction', value: showPrediction, set: setShowPrediction, icon: '🔮' },
                  { key: 'energy', label: 'Graphe énergie', value: showEnergy, set: setShowEnergy, icon: '⚡' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={opt.value}
                      onChange={(e) => opt.set(e.target.checked)}
                      className="w-5 h-5 accent-indigo-600 rounded"
                    />
                    <span className="text-lg">{opt.icon}</span>
                    <span className="text-sm text-slate-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Environment info */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 text-white">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{env.emoji}</span>
              <span className="font-bold text-lg">{env.name}</span>
            </div>
            <p className="text-sm text-slate-300 mb-3">{env.description}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/10 rounded-lg p-2 text-center">
                <div className="text-xs text-slate-400">Gravité</div>
                <div className="font-mono font-bold">{env.gravity} m/s²</div>
              </div>
              <div className="bg-white/10 rounded-lg p-2 text-center">
                <div className="text-xs text-slate-400">Densité air</div>
                <div className="font-mono font-bold">{env.airDensity}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tutorial overlay */}
        {showTutorial && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
              <button
                onClick={() => setShowTutorial(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>

              <div className="text-center mb-6">
                <div className="text-4xl mb-3">🚀</div>
                <h2 className="text-2xl font-bold text-slate-800">{tutorialSteps[tutorialStep].title}</h2>
                <p className="text-slate-600 mt-2">{tutorialSteps[tutorialStep].content}</p>
              </div>

              <div className="flex justify-center gap-2 mb-6">
                {tutorialSteps.map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-all ${i === tutorialStep ? 'bg-indigo-600 w-6' : 'bg-slate-300'}`}
                  />
                ))}
              </div>

              <div className="flex gap-3">
                {tutorialStep > 0 && (
                  <button
                    onClick={() => setTutorialStep(prev => prev - 1)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                  >
                    Précédent
                  </button>
                )}
                <button
                  onClick={() => {
                    if (tutorialStep < tutorialSteps.length - 1) setTutorialStep(prev => prev + 1);
                    else setShowTutorial(false);
                  }}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium"
                >
                  {tutorialStep === tutorialSteps.length - 1 ? "C'est parti!" : 'Suivant'}
                </button>
              </div>
            </div>
          </div>
        )}

        <AIChat
          topic="Mouvement de projectile"
          context="Simulation interactive de physique des projectiles."
          getParams={() => ({
            velocity, angle: actualAngle, environment, projectileType, scenario,
            mass, maxHeight, range, flightTime, score
          })}
        />
      </div>
    </SimulationLayout>
  );
};