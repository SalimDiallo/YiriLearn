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

export const CircularMotion: React.FC = () => {
  const [radius, setRadius] = useState(3); // m
  const [angularVelocity, setAngularVelocity] = useState(2); // rad/s
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; v: number; ac: number; theta: number }>
  >([]);
  const [showVectors, setShowVectors] = useState(true);
  const [showTrajectory, setShowTrajectory] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trajectoryRef = useRef<Array<{ x: number; y: number }>>([]);

  // Animation loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.05;
        if (newTime > 20) {
          setIsRunning(false);
          return 20;
        }
        return newTime;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Update data
  useEffect(() => {
    const theta = angularVelocity * time;
    const v = radius * angularVelocity;
    const ac = radius * angularVelocity * angularVelocity;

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
          v: Math.round(v * 100) / 100,
          ac: Math.round(ac * 100) / 100,
          theta: Math.round(theta * 100) / 100,
        },
      ];
    });
  }, [time, radius, angularVelocity]);

  const position = time; // for useEffect dependency

  // Drawing function for canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 50; // pixels per meter
    const objectRadius = 10;

    const theta = angularVelocity * time;
    const x = centerX + radius * scale * Math.cos(theta);
    const y = centerY + radius * scale * Math.sin(theta);

    // Add to trajectory
    if (data.length % 2 === 0) {
      trajectoryRef.current.push({ x, y });
      if (trajectoryRef.current.length > 200) {
        trajectoryRef.current.shift();
      }
    }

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

    // Trajectory (trail)
    if (showTrajectory && trajectoryRef.current.length > 1) {
      ctx.strokeStyle = "rgba(59, 130, 246, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(trajectoryRef.current[0].x, trajectoryRef.current[0].y);
      for (let i = 1; i < trajectoryRef.current.length; i++) {
        ctx.lineTo(trajectoryRef.current[i].x, trajectoryRef.current[i].y);
      }
      ctx.stroke();
    }

    // Circular path
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Center pivot
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Radius line (from center to object)
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Angle arc
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * scale * 0.3, 0, theta);
    ctx.stroke();

    // Angle text
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `θ=${((theta * 180) / Math.PI).toFixed(1)}°`,
      centerX + radius * scale * 0.45 * Math.cos(theta / 2),
      centerY + radius * scale * 0.45 * Math.sin(theta / 2) + 4,
    );

    if (showVectors) {
      const v = radius * angularVelocity;
      const ac = radius * angularVelocity * angularVelocity;

      // Velocity vector (tangent to circle)
      const vx = -v * 3 * Math.sin(theta);
      const vy = v * 3 * Math.cos(theta);

      ctx.strokeStyle = "#3b82f6";
      ctx.fillStyle = "#3b82f6";
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + vx, y + vy);
      ctx.stroke();

      // Velocity arrow head
      const vMag = Math.sqrt(vx * vx + vy * vy);
      const arrowHeadSize = 8;
      const vUnitX = vx / vMag;
      const vUnitY = vy / vMag;
      ctx.beginPath();
      ctx.moveTo(x + vx, y + vy);
      ctx.lineTo(
        x + vx - arrowHeadSize * vUnitX - arrowHeadSize * vUnitY,
        y + vy - arrowHeadSize * vUnitY + arrowHeadSize * vUnitX,
      );
      ctx.lineTo(
        x + vx - arrowHeadSize * vUnitX + arrowHeadSize * vUnitY,
        y + vy - arrowHeadSize * vUnitY - arrowHeadSize * vUnitX,
      );
      ctx.fill();

      // Centripetal acceleration vector (toward center)
      const acScale = Math.min(ac / 2, 30);
      const acx = -(x - centerX) * (acScale / (radius * scale));
      const acy = -(y - centerY) * (acScale / (radius * scale));

      ctx.strokeStyle = "#22c55e";
      ctx.fillStyle = "#22c55e";
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + acx, y + acy);
      ctx.stroke();

      // Centripetal acceleration arrow head
      const acMag = Math.sqrt(acx * acx + acy * acy);
      if (acMag > 1) {
        const acUnitX = acx / acMag;
        const acUnitY = acy / acMag;
        ctx.beginPath();
        ctx.moveTo(x + acx, y + acy);
        ctx.lineTo(
          x + acx - arrowHeadSize * acUnitX - arrowHeadSize * acUnitY,
          y + acy - arrowHeadSize * acUnitY + arrowHeadSize * acUnitX,
        );
        ctx.lineTo(
          x + acx - arrowHeadSize * acUnitX + arrowHeadSize * acUnitY,
          y + acy - arrowHeadSize * acUnitY - arrowHeadSize * acUnitX,
        );
        ctx.fill();
      }

      // Legend for vectors
      ctx.font = "11px sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#3b82f6";
      ctx.fillText("v (vitesse)", 15, 25);
      ctx.fillStyle = "#22c55e";
      ctx.fillText("aₓ (centripète)", 15, 40);
    }

    // Object/Mobile
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(x, y, objectRadius, 0, Math.PI * 2);
    ctx.fill();

    // Object highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    // Info text
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "right";
    const v = radius * angularVelocity;
    const ac = radius * angularVelocity * angularVelocity;
    const period = (2 * Math.PI) / angularVelocity;
    const frequency = 1 / period;

    ctx.fillText(`Rayon: ${radius.toFixed(2)} m`, width - 15, 25);
    ctx.fillText(`ω: ${angularVelocity.toFixed(2)} rad/s`, width - 15, 40);
    ctx.font = "12px sans-serif";
    ctx.fillText(`v = ω·r = ${v.toFixed(2)} m/s`, width - 15, 60);
    ctx.fillText(`aₓ = ω²·r = ${ac.toFixed(2)} m/s²`, width - 15, 75);
    ctx.fillText(`T = ${period.toFixed(2)} s`, width - 15, 90);
    ctx.fillText(`f = ${frequency.toFixed(2)} Hz`, width - 15, 105);
  }, [
    position,
    time,
    radius,
    angularVelocity,
    data,
    showVectors,
    showTrajectory,
  ]);

  const v = radius * angularVelocity;
  const ac = radius * angularVelocity * angularVelocity;
  const period = (2 * Math.PI) / angularVelocity;
  const frequency = 1 / period;

  return (
    <SimulationLayout
      title="Mouvement Circulaire Uniforme (MCU)"
      description="Exploitation de la vitesse angulaire ω et de l'accélération centripète ac = ω²·r"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le mouvement circulaire uniforme (MCU) est un mouvement dans un plan
            avec rayon constant et vitesse angulaire constante.
          </p>
          <h4 className="font-semibold">Équations principales:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>v = ω·r (vitesse linéaire)</li>
            <li>aₓ = ω²·r (accélération centripète)</li>
            <li>T = 2π/ω (période)</li>
            <li>f = 1/T = ω/2π (fréquence)</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>ω = vitesse angulaire (rad/s)</li>
            <li>r = rayon du cercle (m)</li>
            <li>v = vitesse linéaire (m/s)</li>
            <li>aₓ = accélération centripète (m/s²)</li>
          </ul>
          <h4 className="font-semibold mt-4">Propriétés importantes:</h4>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>L'accélération pointe toujours vers le centre (centripète)</li>
            <li>La vitesse est toujours tangente au cercle</li>
            <li>Le module de la vitesse reste constant</li>
            <li>L'accélération augmente avec ω² (quadratique)</li>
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
              width={700}
              height={400}
              className="w-full bg-white"
              style={{ minHeight: "400px" }}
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
              trajectoryRef.current = [];
              setIsRunning(false);
            }}
          >
            <Slider
              label="Rayon"
              value={radius}
              min={1}
              max={6}
              step={0.5}
              onChange={setRadius}
              unit="m"
              hint="Rayon du cercle"
            />
            <Slider
              label="Vitesse angulaire"
              value={angularVelocity}
              min={0.5}
              max={5}
              step={0.1}
              onChange={setAngularVelocity}
              unit="rad/s"
              hint="ω du mobile"
            />

            <Divider />

            <Metric
              label="Vitesse linéaire"
              value={v.toFixed(2)}
              unit="m/s"
              accent="primary"
            />
            <Metric
              label="Accélération"
              value={ac.toFixed(2)}
              unit="m/s²"
              accent="success"
            />
            <Metric
              label="Période"
              value={period.toFixed(2)}
              unit="s"
              accent="default"
            />
          </ControlPanel>

          {/* Options */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => setShowVectors(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">Afficher vecteurs</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showTrajectory}
                onChange={(e) => setShowTrajectory(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">
                Afficher trajectoire
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Graphs */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Graphique Vitesse v(t) = ω·r
            </h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="t"
                  label={{
                    value: "Temps (s)",
                    position: "insideBottomRight",
                    offset: -10,
                  }}
                />
                <YAxis
                  label={{
                    value: "Vitesse (m/s)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="#3b82f6"
                  dot={false}
                  name="v = ω·r"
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
              Graphique Accélération aₓ(t) = ω²·r
            </h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="t"
                  label={{
                    value: "Temps (s)",
                    position: "insideBottomRight",
                    offset: -10,
                  }}
                />
                <YAxis
                  label={{
                    value: "Accélération (m/s²)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="ac"
                  stroke="#22c55e"
                  dot={false}
                  name="aₓ = ω²·r"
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
