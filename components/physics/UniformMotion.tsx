import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { ControlPanel, Slider, Metric, Divider } from "../shared/Controls";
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

export const UniformMotion: React.FC = () => {
  const [velocity, setVelocity] = useState(5); // m/s
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<Array<{ t: number; x: number }>>([]);
  const [showTrajectory, setShowTrajectory] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    const x = velocity * time;
    setData((prev) => {
      if (
        prev.length > 0 &&
        prev[prev.length - 1].t === Math.round(time * 100) / 100
      ) {
        return prev;
      }
      return [
        ...prev,
        { t: Math.round(time * 100) / 100, x: Math.round(x * 100) / 100 },
      ];
    });
  }, [time, velocity]);

  const position = velocity * time;

  // Drawing function for canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const roadY = centerY;
    const roadStart = 60;
    const roadEnd = width - 40;
    const scale = (roadEnd - roadStart) / 100; // 100m total
    const objectX = roadStart + position * scale;
    const objectRadius = 12;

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

    // Road/Ground
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(roadStart, roadY + 15, roadEnd - roadStart, 8);

    // Distance markers
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    for (let dist = 0; dist <= 100; dist += 20) {
      const markerX = roadStart + dist * scale;
      ctx.beginPath();
      ctx.moveTo(markerX, roadY + 15);
      ctx.lineTo(markerX, roadY + 23);
      ctx.stroke();
      ctx.fillText(dist + "m", markerX, roadY + 38);
    }

    // Velocity vector (arrow showing direction and magnitude)
    const arrowLength = Math.min(velocity * 5, roadEnd - objectX - 30);
    if (arrowLength > 5) {
      ctx.strokeStyle = "#3b82f6";
      ctx.fillStyle = "#3b82f6";
      ctx.lineWidth = 2;

      // Arrow line
      ctx.beginPath();
      ctx.moveTo(objectX + objectRadius + 5, roadY);
      ctx.lineTo(objectX + objectRadius + 5 + arrowLength, roadY);
      ctx.stroke();

      // Arrow head
      const arrowHeadSize = 8;
      const endX = objectX + objectRadius + 5 + arrowLength;
      ctx.beginPath();
      ctx.moveTo(endX, roadY);
      ctx.lineTo(endX - arrowHeadSize, roadY - arrowHeadSize / 2);
      ctx.lineTo(endX - arrowHeadSize, roadY + arrowHeadSize / 2);
      ctx.fill();
    }

    // Object/Mobile
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(objectX, roadY, objectRadius, 0, Math.PI * 2);
    ctx.fill();

    // Object highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.beginPath();
    ctx.arc(objectX - 3, roadY - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    // Trajectory trail (optional)
    if (showTrajectory && data.length > 1) {
      ctx.strokeStyle = "rgba(59, 130, 246, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(roadStart + data[0].x * scale, roadY);
      for (let i = 1; i < data.length; i++) {
        ctx.lineTo(roadStart + data[i].x * scale, roadY);
      }
      ctx.stroke();
    }

    // Position indicator text
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Position: ${position.toFixed(2)} m`, 20, 30);
    ctx.font = "12px sans-serif";
    ctx.fillText(`Temps: ${time.toFixed(2)} s`, 20, 50);
    ctx.fillText(`Vitesse: ${velocity.toFixed(2)} m/s`, 20, 70);
  }, [position, time, velocity, data, showTrajectory]);

  return (
    <SimulationLayout
      title="Mouvement Rectiligne Uniforme (MRU)"
      description="Exploration du mouvement avec vitesse constante: x(t) = v·t"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le mouvement rectiligne uniforme (MRU) est un mouvement en ligne
            droite à vitesse constante.
          </p>
          <h4 className="font-semibold">
            Équation horaire: <span className="font-mono">x(t) = x₀ + v·t</span>
          </h4>
          <p>
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>x(t) = position au temps t (m)</li>
            <li>x₀ = position initiale (0 dans cette simulation)</li>
            <li>v = vitesse constante (m/s)</li>
            <li>t = temps (s)</li>
          </ul>
          <h4 className="font-semibold mt-4">Propriétés:</h4>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>Accélération a = 0</li>
            <li>La pente du graphe x(t) = vitesse constante</li>
            <li>Graphe x(t) est une droite</li>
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
              label="Vitesse"
              value={velocity}
              min={1}
              max={20}
              step={0.5}
              onChange={setVelocity}
              unit="m/s"
              hint="Vitesse constante du mobile"
            />

            <Divider />

            <Metric
              label="Position"
              value={position.toFixed(2)}
              unit="m"
              accent="primary"
            />
            <Metric
              label="Temps"
              value={time.toFixed(2)}
              unit="s"
              accent="default"
            />
            <Metric
              label="Vitesse"
              value={velocity.toFixed(2)}
              unit="m/s"
              accent="success"
            />
          </ControlPanel>

          {/* Options */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showTrajectory}
                onChange={(e) => setShowTrajectory(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">
                Afficher la trajectoire
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Graph */}
      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
            Graphique Position-Temps x(t)
          </h3>
        </div>
        <div className="p-5">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="t"
                label={{
                  value: "Temps (s)",
                  position: "insideBottomRight",
                  offset: -10,
                }}
                type="number"
              />
              <YAxis
                label={{
                  value: "Position (m)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip formatter={(value: any) => value.toFixed(2)} />
              <Legend />
              <Line
                type="linear"
                dataKey="x"
                stroke="#3b82f6"
                dot={false}
                name="x(t) = v·t"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SimulationLayout>
  );
};
