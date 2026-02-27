import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { ControlPanel, Slider, Metric, Divider } from "../shared/Controls";

export const TorqueAndRotation: React.FC = () => {
  const [force, setForce] = useState(10); // N
  const [lever, setLever] = useState(2); // m
  const [mass, setMass] = useState(5); // kg
  const [angle, setAngle] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const I = mass * lever * lever; // Moment d'inertie
  const torque = force * lever * Math.sin(angle);
  const angularAcceleration = torque / I;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 80;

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

    // Pivot point
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Lever arm (rod)
    const leverEndX = centerX + lever * scale * Math.cos(angle);
    const leverEndY = centerY + lever * scale * Math.sin(angle);

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(leverEndX, leverEndY);
    ctx.stroke();

    // Distance marker
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `r=${lever.toFixed(1)}m`,
      centerX + lever * scale * 0.5 * Math.cos(angle) - 15,
      centerY + lever * scale * 0.5 * Math.sin(angle),
    );

    // Force arrow at end of lever
    const forceArrowLength = force * 2;
    const forceX = forceArrowLength * Math.cos(angle + Math.PI / 2);
    const forceY = forceArrowLength * Math.sin(angle + Math.PI / 2);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leverEndX, leverEndY);
    ctx.lineTo(leverEndX + forceX, leverEndY + forceY);
    ctx.stroke();

    // Force arrow head
    ctx.fillStyle = "#f59e0b";
    const arrowHeadSize = 8;
    const forceMag = Math.sqrt(forceX * forceX + forceY * forceY);
    const forceUnitX = forceX / forceMag;
    const forceUnitY = forceY / forceMag;

    ctx.beginPath();
    ctx.moveTo(leverEndX + forceX, leverEndY + forceY);
    ctx.lineTo(
      leverEndX +
        forceX -
        arrowHeadSize * forceUnitX -
        arrowHeadSize * -forceUnitY,
      leverEndY +
        forceY -
        arrowHeadSize * forceUnitY +
        arrowHeadSize * -forceUnitX,
    );
    ctx.lineTo(
      leverEndX +
        forceX -
        arrowHeadSize * forceUnitX +
        arrowHeadSize * -forceUnitY,
      leverEndY +
        forceY -
        arrowHeadSize * forceUnitY -
        arrowHeadSize * -forceUnitX,
    );
    ctx.fill();

    // Angle arc
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, angle);
    ctx.stroke();

    // Angle text
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      `θ=${(angle * (180 / Math.PI)).toFixed(0)}°`,
      centerX + 40,
      centerY + 5,
    );

    // Info
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Force: ${force.toFixed(1)} N`, 15, 30);
    ctx.fillText(`Bras de levier: ${lever.toFixed(1)} m`, 15, 50);
    ctx.fillText(`Masse: ${mass.toFixed(1)} kg`, 15, 70);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`Couple τ = ${torque.toFixed(2)} N·m`, 15, 100);

    ctx.fillStyle = "#22c55e";
    ctx.fillText(
      `Accél. angulaire α = ${angularAcceleration.toFixed(2)} rad/s²`,
      15,
      120,
    );

    ctx.fillStyle = "#3b82f6";
    ctx.fillText(`Moment d'inertie I = ${I.toFixed(2)} kg·m²`, 15, 140);
  }, [force, lever, mass, angle, I, torque, angularAcceleration]);

  return (
    <SimulationLayout
      title="Couple et Rotation"
      description="Explorez le moment de force τ = F·r·sin(θ) et l'accélération angulaire α = τ/I"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le couple (ou moment de force) est la capacité d'une force à faire
            tourner un objet autour d'un axe.
          </p>
          <h4 className="font-semibold">Équations principales:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>τ = F·r·sin(θ) (couple)</li>
            <li>α = τ/I (accélération angulaire)</li>
            <li>I = m·r² (moment d'inertie)</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>τ = couple (N·m)</li>
            <li>F = force appliquée (N)</li>
            <li>r = bras de levier (m)</li>
            <li>θ = angle entre F et r</li>
            <li>α = accélération angulaire (rad/s²)</li>
            <li>I = moment d'inertie (kg·m²)</li>
          </ul>
        </div>
      }
    >
      <div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
              Simulation Visuelle
            </h3>
          </div>
          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            className="w-full bg-white"
            style={{ minHeight: "400px" }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Force appliquée
            </h3>
            <Slider
              label="F"
              value={force}
              min={0.5}
              max={20}
              step={0.5}
              onChange={setForce}
              unit="N"
            />
            <div className="mt-4 p-3 bg-amber-50 rounded">
              <p className="text-2xl font-mono font-bold text-amber-600">
                {force.toFixed(1)} N
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Bras de levier
            </h3>
            <Slider
              label="r"
              value={lever}
              min={0.5}
              max={4}
              step={0.2}
              onChange={setLever}
              unit="m"
            />
            <div className="mt-4 p-3 bg-blue-50 rounded">
              <p className="text-2xl font-mono font-bold text-blue-600">
                {lever.toFixed(1)} m
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Angle</h3>
            <Slider
              label="θ"
              value={(angle * 180) / Math.PI}
              min={0}
              max={90}
              step={5}
              onChange={(val) => setAngle((val * Math.PI) / 180)}
              unit="°"
            />
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <p className="text-2xl font-mono font-bold text-gray-700">
                {((angle * 180) / Math.PI).toFixed(0)}°
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-2xl border border-amber-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-amber-900 mb-2">
              Couple (Moment)
            </h3>
            <p className="text-4xl font-mono font-bold text-amber-700">
              {torque.toFixed(2)}
            </p>
            <p className="text-sm text-amber-600 mt-1">N·m</p>
          </div>

          <div className=" `bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 shadow-sm p-6">
            <h3 className=" `text-sm font-semibold text-green-900 mb-2">
              Accélération angulaire
            </h3>
            <p className="text-4xl font-mono font-bold text-green-700">
              {angularAcceleration.toFixed(2)}
            </p>
            <p className="text-sm text-green-600 mt-1">rad/s²</p>
          </div>

          <div className=" `bg-linear-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">
              Moment d'inertie
            </h3>
            <p className="text-4xl font-mono font-bold text-blue-700">
              {I.toFixed(2)}
            </p>
            <p className="text-sm text-blue-600 mt-1">kg·m²</p>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
