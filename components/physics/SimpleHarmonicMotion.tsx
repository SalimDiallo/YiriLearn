import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { SimulationLayout } from "../shared/SimulationLayout";
import {
  ControlPanel,
  Slider,
  Metric,
  Toggle,
  Divider,
} from "../shared/Controls";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const SimpleHarmonicMotion: React.FC = () => {
  const [amplitude, setAmplitude] = useState(3); // m
  const [frequency, setFrequency] = useState(1); // Hz
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; x: number; v: number; a: number }>
  >([]);
  const [showVelocity, setShowVelocity] = useState(true);
  const [showAcceleration, setShowAcceleration] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const omega = 2 * Math.PI * frequency; // Angular frequency
  const period = 1 / frequency;

  // Animation loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.05;
        if (newTime > period * 3) {
          setIsRunning(false);
          return period * 3;
        }
        return newTime;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning, period]);

  // Update data
  useEffect(() => {
    const x = amplitude * Math.sin(omega * time);
    const v = amplitude * omega * Math.cos(omega * time);
    const a = -amplitude * omega * omega * Math.sin(omega * time);

    setData((prev) => {
      if (
        prev.length > 0 &&
        prev[prev.length - 1].t === Math.round(time * 100) / 100
      ) {
        return prev;
      }
      return [
        ...prev,
        {
          t: Math.round(time * 100) / 100,
          x: Math.round(x * 100) / 100,
          v: Math.round(v * 100) / 100,
          a: Math.round(a * 100) / 100,
        },
      ];
    });
  }, [time, amplitude, omega]);

  const position = amplitude * Math.sin(omega * time);
  const velocity = amplitude * omega * Math.cos(omega * time);
  const acceleration = -amplitude * omega * omega * Math.sin(omega * time);
  const maxVelocity = amplitude * omega;
  const maxAcceleration = amplitude * omega * omega;
  const totalEnergy = (0.5 * maxAcceleration * amplitude * amplitude) / omega; // Simplified

  // Drawing function for canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const scale = 50; // pixels per meter
    const objectX = width / 3;
    const objectRadius = 12;
    const objectY = centerY + position * scale;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    // Equilibrium position
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(objectX - 40, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Spring representation
    const coils = 10;
    const springStartX = objectX - 35;
    const springEndX = objectX - 15;
    const topY = objectY <= centerY ? objectY + objectRadius + 5 : objectY;
    const bottomY = objectY >= centerY ? objectY - objectRadius - 5 : objectY;
    const baseY = Math.min(topY, bottomY);
    const springHeight = Math.abs(topY - bottomY);

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(springStartX, baseY);

    for (let i = 0; i < coils; i++) {
      const x = springStartX + ((i + 1) / coils) * (springEndX - springStartX);
      const y =
        baseY + (i % 2 === 0 ? springHeight * 0.3 : -springHeight * 0.3);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(springEndX, baseY + springHeight);
    ctx.stroke();

    // Fixed point
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(springStartX - 12, baseY - 8, 8, 16);

    // Hatching on fixed point
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(springStartX - 12 + i * 2, baseY - 8);
      ctx.lineTo(springStartX - 12 + i * 2 + 8, baseY + 8);
      ctx.stroke();
    }

    // Object/Mobile
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(objectX, objectY, objectRadius, 0, Math.PI * 2);
    ctx.fill();

    // Object highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.beginPath();
    ctx.arc(objectX - 3, objectY - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    // Velocity vector
    if (showVelocity && Math.abs(velocity) > 0.1) {
      const vScale = Math.sign(velocity) * Math.min(Math.abs(velocity) * 3, 40);
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(objectX, objectY - objectRadius - 5);
      ctx.lineTo(objectX + vScale, objectY - objectRadius - 5);
      ctx.stroke();

      // Arrow head
      ctx.fillStyle = "#3b82f6";
      const arrowHeadSize = 7;
      ctx.beginPath();
      ctx.moveTo(objectX + vScale, objectY - objectRadius - 5);
      if (vScale > 0) {
        ctx.lineTo(
          objectX + vScale - arrowHeadSize,
          objectY - objectRadius - 8,
        );
        ctx.lineTo(
          objectX + vScale - arrowHeadSize,
          objectY - objectRadius - 2,
        );
      } else {
        ctx.lineTo(
          objectX + vScale + arrowHeadSize,
          objectY - objectRadius - 8,
        );
        ctx.lineTo(
          objectX + vScale + arrowHeadSize,
          objectY - objectRadius - 2,
        );
      }
      ctx.fill();
    }

    // Acceleration vector
    if (showAcceleration && Math.abs(acceleration) > 0.1) {
      const aScale =
        Math.sign(acceleration) * Math.min(Math.abs(acceleration) * 2, 40);
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(objectX, objectY + objectRadius + 5);
      ctx.lineTo(objectX + aScale, objectY + objectRadius + 5);
      ctx.stroke();

      // Arrow head
      ctx.fillStyle = "#22c55e";
      const arrowHeadSize = 7;
      ctx.beginPath();
      ctx.moveTo(objectX + aScale, objectY + objectRadius + 5);
      if (aScale > 0) {
        ctx.lineTo(
          objectX + aScale - arrowHeadSize,
          objectY + objectRadius + 2,
        );
        ctx.lineTo(
          objectX + aScale - arrowHeadSize,
          objectY + objectRadius + 8,
        );
      } else {
        ctx.lineTo(
          objectX + aScale + arrowHeadSize,
          objectY + objectRadius + 2,
        );
        ctx.lineTo(
          objectX + aScale + arrowHeadSize,
          objectY + objectRadius + 8,
        );
      }
      ctx.fill();
    }

    // Trajectory on the right side
    ctx.strokeStyle = "rgba(59, 130, 246, 0.3)";
    ctx.lineWidth = 2;
    const graphStartX = width * 0.6;
    const graphScale = 30;
    ctx.beginPath();
    ctx.moveTo(graphStartX, centerY + amplitude * graphScale);
    for (let t = 0; t <= time; t += period / 20) {
      const x = graphStartX + (t / (period * 3)) * (width * 0.35);
      const y = centerY + amplitude * graphScale * Math.sin(omega * t);
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Equilibrium line on graph
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(graphStartX, centerY);
    ctx.lineTo(width - 10, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Amplitude lines
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.setLineDash([1, 1]);
    ctx.beginPath();
    ctx.moveTo(graphStartX, centerY + amplitude * graphScale);
    ctx.lineTo(width - 10, centerY + amplitude * graphScale);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(graphStartX, centerY - amplitude * graphScale);
    ctx.lineTo(width - 10, centerY - amplitude * graphScale);
    ctx.stroke();
    ctx.setLineDash([]);

    // Info text
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Amplitude: ${amplitude.toFixed(2)} m`, 15, 30);
    ctx.fillText(`Fréquence: ${frequency.toFixed(2)} Hz`, 15, 50);
    ctx.fillText(`Période: ${period.toFixed(2)} s`, 15, 70);
    ctx.fillText(`ω = 2πf: ${omega.toFixed(2)} rad/s`, 15, 90);

    ctx.font = "bold 12px sans-serif";
    ctx.fillStyle = "#1e293b";
    ctx.fillText(`Position: ${position.toFixed(2)} m`, 15, 115);
    ctx.fillStyle = "#3b82f6";
    ctx.fillText(`Vitesse: ${velocity.toFixed(2)} m/s`, 15, 135);
    ctx.fillStyle = "#22c55e";
    ctx.fillText(`Accélération: ${acceleration.toFixed(2)} m/s²`, 15, 155);

    // Distance markers on trajectory
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("+A", graphStartX - 15, centerY - amplitude * graphScale - 5);
    ctx.fillText("-A", graphStartX - 15, centerY + amplitude * graphScale + 10);
  }, [
    position,
    time,
    amplitude,
    frequency,
    velocity,
    acceleration,
    omega,
    showVelocity,
    showAcceleration,
  ]);

  return (
    <SimulationLayout
      title="Mouvement Harmonique Simple (MHS)"
      description="Explorez x(t) = A·sin(ωt), où ω = 2πf et l'énergie se conserve"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le mouvement harmonique simple est un mouvement périodique où la
            force de rappel est proportionnelle au déplacement.
          </p>
          <h4 className="font-semibold">Équations:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>x(t) = A·sin(ωt + φ)</li>
            <li>v(t) = Aω·cos(ωt + φ)</li>
            <li>a(t) = -Aω²·sin(ωt + φ)</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>A = amplitude (m)</li>
            <li>ω = fréquence angulaire = 2πf (rad/s)</li>
            <li>f = fréquence (Hz)</li>
            <li>T = période = 1/f (s)</li>
            <li>φ = phase initiale</li>
          </ul>
          <h4 className="font-semibold mt-4">Propriétés importantes:</h4>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>Accélération toujours vers equilibrium</li>
            <li>Vitesse max à position d'équilibre</li>
            <li>Accélération nulle à équilibre</li>
            <li>Énergie totale se conserve (E = Ec + Ep)</li>
          </ul>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas Animation */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
                Simulation Visuelle
              </h3>
            </div>
            <canvas
              ref={canvasRef}
              width={800}
              height={300}
              className="w-full bg-white"
              style={{ minHeight: "300px" }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-5">
          <ControlPanel
            title="Paramètres"
            isPlaying={isRunning}
            setIsPlaying={setIsRunning}
            onReset={() => {
              setTime(0);
              setData([]);
              setIsRunning(false);
            }}
          >
            <Slider
              label="Amplitude"
              value={amplitude}
              min={1}
              max={5}
              step={0.5}
              onChange={setAmplitude}
              unit="m"
              hint="Déplacement max"
            />
            <Slider
              label="Fréquence"
              value={frequency}
              min={0.25}
              max={3}
              step={0.25}
              onChange={setFrequency}
              unit="Hz"
              hint="Oscillations par seconde"
            />

            <Divider />

            <Metric
              label="Position"
              value={position.toFixed(2)}
              unit="m"
              accent="primary"
            />
            <Metric
              label="Vitesse max"
              value={maxVelocity.toFixed(2)}
              unit="m/s"
              accent="success"
            />
            <Metric
              label="Accélération max"
              value={maxAcceleration.toFixed(2)}
              unit="m/s²"
              accent="warning"
            />
          </ControlPanel>

          {/* Options */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showVelocity}
                onChange={(e) => setShowVelocity(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">Afficher vitesse</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showAcceleration}
                onChange={(e) => setShowAcceleration(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">
                Afficher accélération
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Graphs */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Position x(t)
            </h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="t" />
                <YAxis />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Line
                  type="monotone"
                  dataKey="x"
                  stroke="#3b82f6"
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Vitesse v(t)
            </h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="t" />
                <YAxis />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="#22c55e"
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Accélération a(t)
            </h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="t" />
                <YAxis />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Line
                  type="monotone"
                  dataKey="a"
                  stroke="#f59e0b"
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
