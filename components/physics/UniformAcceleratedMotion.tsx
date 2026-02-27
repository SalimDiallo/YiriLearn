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

export const UniformAcceleratedMotion: React.FC = () => {
  const [initialVelocity, setInitialVelocity] = useState(0); // m/s
  const [acceleration, setAcceleration] = useState(5); // m/s²
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<Array<{ t: number; x: number; v: number }>>(
    [],
  );
  const [showVectors, setShowVectors] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        const newTime = prev + 0.02;
        // Stop when object hits ground (x = 0)
        const x =
          initialVelocity * newTime + 0.5 * acceleration * newTime * newTime;
        if (x < 0 || newTime > 15) {
          setIsRunning(false);
          return newTime > 15 ? 15 : prev;
        }
        return newTime;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isRunning, initialVelocity, acceleration]);

  useEffect(() => {
    const x = initialVelocity * time + 0.5 * acceleration * time * time;
    const v = initialVelocity + acceleration * time;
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
        },
      ];
    });
  }, [time, initialVelocity, acceleration]);

  const position = Math.max(
    0,
    initialVelocity * time + 0.5 * acceleration * time * time,
  );
  const velocity = initialVelocity + acceleration * time;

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
    const scale = (roadEnd - roadStart) / 200; // 200m total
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
    for (let dist = 0; dist <= 200; dist += 50) {
      const markerX = roadStart + dist * scale;
      if (markerX < roadEnd) {
        ctx.beginPath();
        ctx.moveTo(markerX, roadY + 15);
        ctx.lineTo(markerX, roadY + 23);
        ctx.stroke();
        ctx.fillText(dist + "m", markerX, roadY + 38);
      }
    }

    if (showVectors) {
      // Velocity vector (blue)
      if (Math.abs(velocity) > 0.1) {
        const velArrowLength = Math.min(
          Math.abs(velocity) * 3,
          roadEnd - objectX - 30,
        );
        const velDirection = velocity > 0 ? 1 : -1;

        ctx.strokeStyle = "#3b82f6";
        ctx.fillStyle = "#3b82f6";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(objectX + objectRadius + 5, roadY - 15);
        ctx.lineTo(
          objectX + objectRadius + 5 + velArrowLength * velDirection,
          roadY - 15,
        );
        ctx.stroke();

        const arrowHeadSize = 6;
        const velEndX =
          objectX + objectRadius + 5 + velArrowLength * velDirection;
        ctx.beginPath();
        ctx.moveTo(velEndX, roadY - 15);
        ctx.lineTo(
          velEndX - arrowHeadSize * velDirection,
          roadY - 15 - arrowHeadSize / 2,
        );
        ctx.lineTo(
          velEndX - arrowHeadSize * velDirection,
          roadY - 15 + arrowHeadSize / 2,
        );
        ctx.fill();

        ctx.fillStyle = "#3b82f6";
        ctx.font = "10px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(
          `v=${velocity.toFixed(1)} m/s`,
          objectX + objectRadius + 10,
          roadY - 20,
        );
      }

      // Acceleration vector (green)
      if (Math.abs(acceleration) > 0.1) {
        const accArrowLength = Math.min(Math.abs(acceleration) * 4, 80);
        const accDirection = acceleration > 0 ? 1 : -1;

        ctx.strokeStyle = "#22c55e";
        ctx.fillStyle = "#22c55e";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(objectX + objectRadius + 5, roadY + 15);
        ctx.lineTo(
          objectX + objectRadius + 5 + accArrowLength * accDirection,
          roadY + 15,
        );
        ctx.stroke();

        const arrowHeadSize = 6;
        const accEndX =
          objectX + objectRadius + 5 + accArrowLength * accDirection;
        ctx.beginPath();
        ctx.moveTo(accEndX, roadY + 15);
        ctx.lineTo(
          accEndX - arrowHeadSize * accDirection,
          roadY + 15 - arrowHeadSize / 2,
        );
        ctx.lineTo(
          accEndX - arrowHeadSize * accDirection,
          roadY + 15 + arrowHeadSize / 2,
        );
        ctx.fill();

        ctx.fillStyle = "#22c55e";
        ctx.font = "10px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(
          `a=${acceleration.toFixed(1)} m/s²`,
          objectX + objectRadius + 10,
          roadY + 25,
        );
      }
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

    // Position indicator text
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Position: ${position.toFixed(2)} m`, 20, 30);
    ctx.font = "12px sans-serif";
    ctx.fillText(`Temps: ${time.toFixed(2)} s`, 20, 50);
    ctx.fillText(`Vitesse: ${velocity.toFixed(2)} m/s`, 20, 70);
    ctx.fillText(`Accélération: ${acceleration.toFixed(2)} m/s²`, 20, 90);
  }, [position, time, velocity, acceleration, showVectors]);

  return (
    <SimulationLayout
      title="Mouvement Rectiligne Uniformément Accéléré (MRUA)"
      description="x(t) = v₀·t + ½·a·t²; v(t) = v₀ + a·t"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le mouvement rectiligne uniformément accéléré (MRUA) est un
            mouvement en ligne droite avec une accélération constante.
          </p>
          <h4 className="font-semibold">Équations horaires:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>x(t) = v₀·t + ½·a·t²</li>
            <li>v(t) = v₀ + a·t</li>
            <li>v² = v₀² + 2·a·Δx</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>x(t) = position au temps t</li>
            <li>v₀ = vitesse initiale (m/s)</li>
            <li>a = accélération constante (m/s²)</li>
            <li>t = temps (s)</li>
          </ul>
          <p className="text-sm text-slate-600 mt-4">
            Utilisez a = -9.81 m/s² pour simuler la chute libre.
          </p>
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
              label="Vitesse initiale"
              value={initialVelocity}
              min={-10}
              max={20}
              step={0.5}
              onChange={setInitialVelocity}
              unit="m/s"
              hint="v₀ du mobile"
            />
            <Slider
              label="Accélération"
              value={acceleration}
              min={-10}
              max={15}
              step={0.5}
              onChange={setAcceleration}
              unit="m/s²"
              hint="a = -9.81 pour chute libre"
            />

            <Divider />

            <Metric
              label="Position"
              value={position.toFixed(2)}
              unit="m"
              accent="primary"
            />
            <Metric
              label="Vitesse"
              value={velocity.toFixed(2)}
              unit="m/s"
              accent="success"
            />
            <Metric
              label="Temps"
              value={time.toFixed(2)}
              unit="s"
              accent="default"
            />
          </ControlPanel>

          {/* Options */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => setShowVectors(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-700">Afficher vecteurs</span>
            </label>
          </div>
        </div>
      </div>

      {/* Graphs */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Graphique Position x(t) = v₀·t + ½·a·t²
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
                    value: "Position (m)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <Tooltip formatter={(value: any) => value.toFixed(2)} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="x"
                  stroke="#3b82f6"
                  dot={false}
                  name="x(t)"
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
              Graphique Vitesse v(t) = v₀ + a·t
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
                  stroke="#22c55e"
                  dot={false}
                  name="v(t)"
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
