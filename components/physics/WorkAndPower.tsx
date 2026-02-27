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

export const WorkAndPower: React.FC = () => {
  const [force, setForce] = useState(10); // N
  const [angle, setAngle] = useState(0); // degrees
  const [distance, setDistance] = useState(0); // m
  const [isRunning, setIsRunning] = useState(false);
  const [data, setData] = useState<
    Array<{ x: number; work: number; power: number }>
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maxDistance = 20; // m

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setDistance((prev) => {
        if (prev >= maxDistance) {
          setIsRunning(false);
          return maxDistance;
        }
        return prev + 0.1;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    const radians = (angle * Math.PI) / 180;
    const work = force * Math.cos(radians) * distance;
    const power = distance > 0 ? work / (distance / 1) : 0;

    setData((prev) => {
      const rounded = Math.round(distance * 10) / 10;
      if (prev.length > 0 && prev[prev.length - 1].x === rounded) {
        return prev;
      }
      return [
        ...prev,
        {
          x: rounded,
          work: Math.round(work * 100) / 100,
          power: Math.round(power * 100) / 100,
        },
      ];
    });
  }, [distance, force, angle]);

  const radians = (angle * Math.PI) / 180;
  const work = force * Math.cos(radians) * distance;
  const power = distance > 0 ? work / (distance / 1) : 0;
  const forceComponent = force * Math.cos(radians);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const scale = (width - 120) / maxDistance;
    const objectWidth = 40;
    const objectHeight = 30;
    const objectX = 60 + distance * scale;
    const objectY = centerY - objectHeight / 2;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 40) {
      for (let j = 0; j < height; j += 40) {
        ctx.fillRect(i, j, 1, 1);
      }
    }

    // Ground
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, centerY + 20, width, 30);

    // Distance markers
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    for (let d = 0; d <= maxDistance; d += 5) {
      const x = 60 + d * scale;
      ctx.beginPath();
      ctx.moveTo(x, centerY + 20);
      ctx.lineTo(x, centerY + 25);
      ctx.stroke();
      ctx.fillText(d + "m", x, centerY + 40);
    }

    // Object (block)
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(objectX - objectWidth / 2, objectY, objectWidth, objectHeight);

    // Object shadow/wheels
    ctx.fillStyle = "#334155";
    ctx.fillRect(
      objectX - objectWidth / 2 + 5,
      objectY + objectHeight - 3,
      6,
      3,
    );
    ctx.fillRect(
      objectX + objectWidth / 2 - 11,
      objectY + objectHeight - 3,
      6,
      3,
    );

    // Force arrow
    const arrowScale = 2;
    const forceX = force * arrowScale * Math.cos(radians);
    const forceY = -force * arrowScale * Math.sin(radians);

    // Force arrow line
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(objectX - objectWidth / 2 - 5, objectY + objectHeight / 2);
    ctx.lineTo(
      objectX - objectWidth / 2 - 5 + forceX,
      objectY + objectHeight / 2 + forceY,
    );
    ctx.stroke();

    // Arrow head
    const arrowHeadSize = 8;
    const forceLength = Math.sqrt(forceX * forceX + forceY * forceY);
    const forceUnitX = forceX / forceLength;
    const forceUnitY = forceY / forceLength;

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(
      objectX - objectWidth / 2 - 5 + forceX,
      objectY + objectHeight / 2 + forceY,
    );
    ctx.lineTo(
      objectX -
        objectWidth / 2 -
        5 +
        forceX -
        arrowHeadSize * forceUnitX -
        arrowHeadSize * -forceUnitY,
      objectY +
        objectHeight / 2 +
        forceY -
        arrowHeadSize * forceUnitY +
        arrowHeadSize * -forceUnitX,
    );
    ctx.lineTo(
      objectX -
        objectWidth / 2 -
        5 +
        forceX -
        arrowHeadSize * forceUnitX +
        arrowHeadSize * -forceUnitY,
      objectY +
        objectHeight / 2 +
        forceY -
        arrowHeadSize * forceUnitY -
        arrowHeadSize * -forceUnitX,
    );
    ctx.fill();

    // Displacement arrow (horizontal)
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(60, centerY - 80);
    ctx.lineTo(objectX, centerY - 80);
    ctx.stroke();
    ctx.setLineDash([]);

    // Angle representation
    if (angle !== 0) {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(
        objectX - objectWidth / 2 - 5,
        objectY + objectHeight / 2,
        20,
        -Math.PI / 2,
        -Math.PI / 2 + radians,
      );
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "11px sans-serif";
      ctx.fillText(
        `${angle}°`,
        objectX - objectWidth / 2 - 28,
        objectY + objectHeight / 2 + 5,
      );
    }

    // Info text
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Force: ${force.toFixed(1)} N`, 15, 30);
    ctx.fillText(`Angle: ${angle.toFixed(0)}°`, 15, 50);
    ctx.fillText(`Distance: ${distance.toFixed(2)} m`, 15, 70);
    ctx.font = "bold 13px sans-serif";
    ctx.fillStyle = "#f59e0b";
    ctx.fillText(`Travail: ${work.toFixed(2)} J`, 15, 95);
    ctx.fillStyle = "#3b82f6";
    ctx.fillText(
      `Composante F·cos(θ): ${forceComponent.toFixed(2)} N`,
      15,
      115,
    );
  }, [force, angle, distance]);

  return (
    <SimulationLayout
      title="Travail et Puissance"
      description="Explorez le travail W = F·d·cos(θ) et la puissance P = W/t"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le travail est l'énergie transférée par une force. La puissance est
            la vitesse auquel le travail est effectué.
          </p>
          <h4 className="font-semibold">Équations:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>W = F·d·cos(θ) (travail d'une force)</li>
            <li>P = W/t (puissance moyenne)</li>
            <li>P = F·v·cos(θ) (puissance instantanée)</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>W = travail (J = Joules)</li>
            <li>F = force appliquée (N)</li>
            <li>d = déplacement (m)</li>
            <li>θ = angle entre F et d</li>
            <li>P = puissance (W = Watts)</li>
            <li>t = temps (s)</li>
          </ul>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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

        <div className="space-y-5">
          <ControlPanel
            title="Paramètres"
            isPlaying={isRunning}
            setIsPlaying={setIsRunning}
            onReset={() => {
              setDistance(0);
              setData([]);
              setIsRunning(false);
            }}
          >
            <Slider
              label="Force"
              value={force}
              min={1}
              max={25}
              step={1}
              onChange={setForce}
              unit="N"
            />
            <Slider
              label="Angle"
              value={angle}
              min={0}
              max={90}
              step={5}
              onChange={setAngle}
              unit="°"
            />

            <Divider />

            <Metric
              label="Distance"
              value={distance.toFixed(2)}
              unit="m"
              accent="primary"
            />
            <Metric
              label="Travail"
              value={work.toFixed(2)}
              unit="J"
              accent="success"
            />
          </ControlPanel>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
            Graphique Travail W = F·d·cos(θ)
          </h3>
        </div>
        <div className="p-5">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="x"
                label={{
                  value: "Distance (m)",
                  position: "insideBottomRight",
                  offset: -10,
                }}
              />
              <YAxis
                label={{
                  value: "Travail (J)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip formatter={(value: any) => value.toFixed(2)} />
              <Legend />
              <Line
                type="monotone"
                dataKey="work"
                stroke="#f59e0b"
                dot={false}
                name="W = F·d·cos(θ)"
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
