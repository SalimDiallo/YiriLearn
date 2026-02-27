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

export const FrictionSimulation: React.FC = () => {
  const [appliedForce, setAppliedForce] = useState(5); // N
  const [mass, setMass] = useState(10); // kg
  const [muStatic, setMuStatic] = useState(0.5);
  const [muKinetic, setMuKinetic] = useState(0.3);
  const [isSliding, setIsSliding] = useState(false);
  const [displacement, setDisplacement] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const g = 9.81; // m/s²
  const normalForce = mass * g;
  const staticFrictionMax = muStatic * normalForce;
  const kineticFriction = muKinetic * normalForce;

  useEffect(() => {
    if (appliedForce > staticFrictionMax) {
      setIsSliding(true);
      setDisplacement((prev) => {
        const newDisp = prev + 0.05;
        if (newDisp > 15) {
          return 15;
        }
        return newDisp;
      });
    } else {
      setIsSliding(false);
      setDisplacement(0);
    }
  }, [appliedForce, staticFrictionMax]);

  const frictionForce = isSliding
    ? kineticFriction
    : Math.min(appliedForce, staticFrictionMax);
  const netForce = appliedForce - frictionForce;
  const acceleration = netForce / mass;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const blockWidth = 60;
    const blockHeight = 50;
    const blockX = 80 + displacement * 20;
    const blockY = centerY - blockHeight / 2;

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
    ctx.fillStyle = "#d1d5db";
    ctx.fillRect(0, centerY + blockHeight / 2, width, 40);

    // Surface texture (friction)
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, centerY + blockHeight / 2);
      ctx.lineTo(i + 4, centerY + blockHeight / 2 + 8);
      ctx.stroke();
    }

    // Block
    ctx.fillStyle = isSliding ? "#ef4444" : "#3b82f6";
    ctx.fillRect(blockX - blockWidth / 2, blockY, blockWidth, blockHeight);

    // Block highlight
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(blockX - blockWidth / 2 + 2, blockY + 2, blockWidth - 4, 10);

    // Applied force arrow (red)
    const appliedArrowLength = Math.min(appliedForce * 8, 100);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(blockX - blockWidth / 2 - 10, blockY + blockHeight / 2);
    ctx.lineTo(
      blockX - blockWidth / 2 - 10 - appliedArrowLength,
      blockY + blockHeight / 2,
    );
    ctx.stroke();

    // Applied force arrow head
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(
      blockX - blockWidth / 2 - 10 - appliedArrowLength,
      blockY + blockHeight / 2,
    );
    ctx.lineTo(
      blockX - blockWidth / 2 - 10 - appliedArrowLength + 8,
      blockY + blockHeight / 2 - 6,
    );
    ctx.lineTo(
      blockX - blockWidth / 2 - 10 - appliedArrowLength + 8,
      blockY + blockHeight / 2 + 6,
    );
    ctx.fill();

    // Friction force arrow (green)
    const frictionArrowLength = Math.min(frictionForce * 8, 100);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(blockX + blockWidth / 2 + 10, blockY + blockHeight / 2);
    ctx.lineTo(
      blockX + blockWidth / 2 + 10 + frictionArrowLength,
      blockY + blockHeight / 2,
    );
    ctx.stroke();

    // Friction arrow head
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.moveTo(
      blockX + blockWidth / 2 + 10 + frictionArrowLength,
      blockY + blockHeight / 2,
    );
    ctx.lineTo(
      blockX + blockWidth / 2 + 10 + frictionArrowLength - 8,
      blockY + blockHeight / 2 - 6,
    );
    ctx.lineTo(
      blockX + blockWidth / 2 + 10 + frictionArrowLength - 8,
      blockY + blockHeight / 2 + 6,
    );
    ctx.fill();

    // Normal force arrow (blue) - upward
    const normalArrowLength = Math.min(normalForce * 0.5, 80);
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(blockX, blockY + blockHeight);
    ctx.lineTo(blockX, blockY + blockHeight + normalArrowLength);
    ctx.stroke();

    // Weight arrow (purple) - downward
    const weightArrowLength = Math.min(mass * g * 0.5, 80);
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(blockX, blockY);
    ctx.lineTo(blockX, blockY - weightArrowLength);
    ctx.stroke();

    // Legend
    ctx.font = "11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("F (appliquée)", 15, 25);
    ctx.fillStyle = "#22c55e";
    ctx.fillText("f (frottement)", 15, 42);
    ctx.fillStyle = "#06b6d4";
    ctx.fillText("N (normale)", 15, 59);
    ctx.fillStyle = "#a855f7";
    ctx.fillText("P (poids)", 15, 76);

    // Status info
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(isSliding ? "GLISSEMENT" : "STATIQUE", width - 15, 25);
    ctx.font = "12px sans-serif";
    ctx.fillText(`F appliquée: ${appliedForce.toFixed(1)} N`, width - 15, 42);
    ctx.fillText(
      `f max (statique): ${staticFrictionMax.toFixed(1)} N`,
      width - 15,
      59,
    );
    ctx.fillText(
      `f (cinétique): ${kineticFriction.toFixed(1)} N`,
      width - 15,
      76,
    );
  }, [
    appliedForce,
    mass,
    muStatic,
    muKinetic,
    displacement,
    isSliding,
    normalForce,
    staticFrictionMax,
    kineticFriction,
  ]);

  return (
    <SimulationLayout
      title="Frottement: Statique vs Dynamique"
      description="Explorez les forces de frottement et la condition de glissement"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Concept</h3>
          <p>
            Le frottement est une force qui s'oppose au mouvement ou à la
            tentative de mouvement entre deux surfaces.
          </p>
          <h4 className="font-semibold">Deux types de frottement:</h4>
          <ul className="list-disc list-inside space-y-2 font-mono text-sm">
            <li>Statique: fs ≤ μs·N (avant glissement)</li>
            <li>Cinétique: fk = μk·N (pendant glissement)</li>
          </ul>
          <p className="text-sm mt-4">
            <strong>Où:</strong>
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>μs = coefficient de frottement statique</li>
            <li>μk = coefficient de frottement cinétique</li>
            <li>N = force normale (perpendiculaire)</li>
            <li>μs {">"} μk (toujours)</li>
          </ul>
          <h4 className="font-semibold mt-4">Condition de glissement:</h4>
          <p className="text-sm">
            Le glissement commence quand: F appliquée {">"} fs max = μs·N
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              Force appliquée
            </h3>
            <input
              type="range"
              min="0"
              max="25"
              step="0.5"
              value={appliedForce}
              onChange={(e) => setAppliedForce(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-lg font-mono font-bold text-red-600 mt-2">
              {appliedForce.toFixed(1)} N
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Masse</h3>
            <input
              type="range"
              min="2"
              max="20"
              step="0.5"
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-lg font-mono font-bold text-blue-600 mt-2">
              {mass.toFixed(1)} kg
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              μ statique
            </h3>
            <input
              type="range"
              min="0.1"
              max="1.2"
              step="0.1"
              value={muStatic}
              onChange={(e) => setMuStatic(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-lg font-mono font-bold text-green-600 mt-2">
              {muStatic.toFixed(2)}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              μ cinétique
            </h3>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={muKinetic}
              onChange={(e) => setMuKinetic(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-lg font-mono font-bold text-green-600 mt-2">
              {muKinetic.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
