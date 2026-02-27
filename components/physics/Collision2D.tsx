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

export const Collision2D: React.FC = () => {
  const [mass1, setMass1] = useState(2); // kg
  const [mass2, setMass2] = useState(1); // kg
  const [velocity1, setVelocity1] = useState(8); // m/s
  const [angle1, setAngle1] = useState(0); // degrees
  const [isElastic, setIsElastic] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [collided, setCollided] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [v1After, setV1After] = useState(0);
  const [v2After, setV2After] = useState(0);

  // Calculate velocities after collision
  useEffect(() => {
    const rad = (angle1 * Math.PI) / 180;
    const v1x = velocity1 * Math.cos(rad);
    const v1y = velocity1 * Math.sin(rad);

    if (isElastic) {
      // Elastic collision - simplified 1D along collision line
      const v1New = ((mass1 - mass2) * velocity1) / (mass1 + mass2);
      const v2New = (2 * mass1 * velocity1) / (mass1 + mass2);
      setV1After(v1New);
      setV2After(v2New);
    } else {
      // Inelastic collision
      const vFinal = (mass1 * velocity1) / (mass1 + mass2);
      setV1After(vFinal);
      setV2After(vFinal);
    }
  }, [mass1, mass2, velocity1, angle1, isElastic]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => {
        if (prev >= 5) {
          setIsRunning(false);
          return 5;
        }
        return prev + 0.05;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning]);

  const collisionTime = 2.5;
  const collisionOccurred = time >= collisionTime;

  useEffect(() => {
    setCollided(collisionOccurred);
  }, [collisionOccurred]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const scale = 15; // pixels per m/s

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

    // Before collision
    let pos1, pos2;
    let v1Curr, v2Curr;

    if (time < collisionTime) {
      // Moving toward collision
      pos1 = width / 4 + velocity1 * time * scale;
      pos2 = (width * 3) / 4;
      v1Curr = velocity1;
      v2Curr = 0;
    } else {
      // After collision
      pos1 =
        width / 4 +
        velocity1 * collisionTime * scale +
        v1After * (time - collisionTime) * scale;
      pos2 = (width * 3) / 4 + v2After * (time - collisionTime) * scale;
      v1Curr = v1After;
      v2Curr = v2After;
    }

    // Object 1
    const r1 = Math.sqrt(mass1) * 12;
    ctx.fillStyle = collided && v1Curr < 0 ? "#ef4444" : "#3b82f6";
    ctx.beginPath();
    ctx.arc(pos1, centerY, r1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.arc(pos1 - r1 / 3, centerY - r1 / 3, r1 / 3, 0, Math.PI * 2);
    ctx.fill();

    // Object 2
    const r2 = Math.sqrt(mass2) * 12;
    ctx.fillStyle = collided && v2Curr > 0 ? "#22c55e" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(pos2, centerY, r2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.arc(pos2 - r2 / 3, centerY - r2 / 3, r2 / 3, 0, Math.PI * 2);
    ctx.fill();

    // Velocity vectors
    if (Math.abs(v1Curr) > 0.1) {
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pos1, centerY);
      ctx.lineTo(pos1 + v1Curr * 8, centerY);
      ctx.stroke();
    }

    if (Math.abs(v2Curr) > 0.1) {
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pos2, centerY);
      ctx.lineTo(pos2 + v2Curr * 8, centerY);
      ctx.stroke();
    }

    // Collision line
    if (collisionOccurred) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo((pos1 + pos2) / 2, centerY - 60);
      ctx.lineTo((pos1 + pos2) / 2, centerY + 60);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Labels
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`m₁=${mass1.toFixed(1)}kg`, pos1, centerY + r1 + 25);
    ctx.fillText(`v=${v1Curr.toFixed(2)}m/s`, pos1, centerY + r1 + 40);

    ctx.fillText(`m₂=${mass2.toFixed(1)}kg`, pos2, centerY + r2 + 25);
    ctx.fillText(`v=${v2Curr.toFixed(2)}m/s`, pos2, centerY + r2 + 40);

    // Status
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Temps: ${time.toFixed(2)}s`, 15, 25);
    ctx.fillText(
      collided
        ? `COLLISION (${isElastic ? "élastique" : "inélastique"})`
        : "Avant collision",
      15,
      45,
    );

    // Momentum conservation check
    const p_before = mass1 * velocity1;
    const p_after = mass1 * v1After + mass2 * v2After;
    const e_before = 0.5 * mass1 * velocity1 * velocity1;
    const e_after =
      0.5 * mass1 * v1After * v1After + 0.5 * mass2 * v2After * v2After;

    ctx.fillStyle = "#0b7285";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `Quantité de mouvement avant: ${p_before.toFixed(2)} kg·m/s`,
      width - 15,
      25,
    );
    ctx.fillText(
      `Quantité de mouvement après: ${p_after.toFixed(2)} kg·m/s`,
      width - 15,
      42,
    );
    ctx.fillText(
      `Énergie cinétique avant: ${e_before.toFixed(2)} J`,
      width - 15,
      65,
    );
    ctx.fillText(
      `Énergie cinétique après: ${e_after.toFixed(2)} J`,
      width - 15,
      82,
    );
  }, [
    time,
    mass1,
    mass2,
    velocity1,
    angle1,
    isElastic,
    collided,
    v1After,
    v2After,
    collisionOccurred,
  ]);

  const p_before = mass1 * velocity1;
  const p_after = mass1 * v1After + mass2 * v2After;
  const e_before = 0.5 * mass1 * velocity1 * velocity1;
  const e_after =
    0.5 * mass1 * v1After * v1After + 0.5 * mass2 * v2After * v2After;

  return (
    <SimulationLayout
      title="Collisions 2D: Élastique vs Inélastique"
      description="Explorez la conservation de la quantité de mouvement et de l'énergie"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Deux types de collisions existent en fonction de la conservation
            d'énergie cinétique.
          </p>
          <h4 className="font-semibold">Élastique:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Conservation de la quantité de mouvement: p avant = p après</li>
            <li>Conservation d'énergie cinétique: Ec avant = Ec après</li>
          </ul>

          <h4 className="font-semibold mt-3">Inélastique:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Conservation de la quantité de mouvement OK</li>
            <li>Perte d'énergie cinétique (chaleur, déformation)</li>
            <li>Les objets peuvent rester collés</li>
          </ul>

          <h4 className="font-semibold mt-3">Formules 1D:</h4>
          <p className="font-mono text-sm">
            Élastique: v₁' = ((m₁-m₂)v₁)/(m₁+m₂), v₂' = (2m₁v₁)/(m₁+m₂)
          </p>
          <p className="font-mono text-sm">
            Parfait inélastique: v' = (m₁v₁)/(m₁+m₂)
          </p>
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
            width={800}
            height={300}
            className="w-full bg-white"
            style={{ minHeight: "300px" }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              Masse 1
            </h3>
            <Slider
              label="m₁"
              value={mass1}
              min={0.5}
              max={5}
              step={0.25}
              onChange={setMass1}
              unit="kg"
            />
            <p className="text-lg font-mono font-bold text-blue-600 mt-3">
              {mass1.toFixed(2)} kg
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              Masse 2
            </h3>
            <Slider
              label="m₂"
              value={mass2}
              min={0.5}
              max={5}
              step={0.25}
              onChange={setMass2}
              unit="kg"
            />
            <p className="text-lg font-mono font-bold text-amber-600 mt-3">
              {mass2.toFixed(2)} kg
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              Vitesse 1
            </h3>
            <Slider
              label="v₁"
              value={velocity1}
              min={1}
              max={15}
              step={0.5}
              onChange={setVelocity1}
              unit="m/s"
            />
            <p className="text-lg font-mono font-bold text-blue-600 mt-3">
              {velocity1.toFixed(1)} m/s
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
          <label className="flex items-center gap-4 cursor-pointer">
            <input
              type="checkbox"
              checked={isElastic}
              onChange={(e) => setIsElastic(e.target.checked)}
              className="w-5 h-5"
            />
            <span className="text-lg font-semibold text-slate-700">
              {isElastic ? "Collision ÉLASTIQUE" : "Collision INÉLASTIQUE"}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-4">
            <p className="text-xs text-blue-600 uppercase font-semibold">
              Avant collision
            </p>
            <p className="text-2xl font-mono font-bold text-blue-700 mt-1">
              {p_before.toFixed(2)}
            </p>
            <p className="text-xs text-blue-500 mt-1">kg·m/s (quantité)</p>
          </div>

          <div className="bg-linear-to-br from-green-50 to-green-100 rounded-lg border border-green-200 p-4">
            <p className="text-xs text-green-600 uppercase font-semibold">
              Après collision
            </p>
            <p className="text-2xl font-mono font-bold text-green-700 mt-1">
              {p_after.toFixed(2)}
            </p>
            <p className="text-xs text-green-500 mt-1">kg·m/s (quantité)</p>
          </div>

          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-lg border border-amber-200 p-4">
            <p className="text-xs text-amber-600 uppercase font-semibold">
              Avant collision
            </p>
            <p className="text-2xl font-mono font-bold text-amber-700 mt-1">
              {e_before.toFixed(2)}
            </p>
            <p className="text-xs text-amber-500 mt-1">J (énergie)</p>
          </div>

          <div className="bg-linear-to-br from-red-50 to-red-100 rounded-lg border border-red-200 p-4">
            <p className="text-xs text-red-600 uppercase font-semibold">
              Après collision
            </p>
            <p className="text-2xl font-mono font-bold text-red-700 mt-1">
              {e_after.toFixed(2)}
            </p>
            <p className="text-xs text-red-500 mt-1">J (énergie)</p>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
