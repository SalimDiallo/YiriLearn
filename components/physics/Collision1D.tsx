import React, { useState, useEffect } from "react";
import { Play, RotateCcw } from "lucide-react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Controls } from "../shared/Controls";

export const Collision1D: React.FC = () => {
  const [mass1, setMass1] = useState(1);
  const [mass2, setMass2] = useState(1);
  const [vel1, setVel1] = useState(5);
  const [vel2, setVel2] = useState(-2);
  const [isElastic, setIsElastic] = useState(true);
  const [hasCollided, setHasCollided] = useState(false);
  const [resultVel1, setResultVel1] = useState(vel1);
  const [resultVel2, setResultVel2] = useState(vel2);

  const calculateCollision = () => {
    let newVel1, newVel2;

    if (isElastic) {
      // Elastic collision formulas
      newVel1 = ((mass1 - mass2) * vel1 + 2 * mass2 * vel2) / (mass1 + mass2);
      newVel2 = ((mass2 - mass1) * vel2 + 2 * mass1 * vel1) / (mass1 + mass2);
    } else {
      // Perfectly inelastic collision (stick together)
      const commonVel = (mass1 * vel1 + mass2 * vel2) / (mass1 + mass2);
      newVel1 = commonVel;
      newVel2 = commonVel;
    }

    setResultVel1(newVel1);
    setResultVel2(newVel2);
    setHasCollided(true);
  };

  const resetCollision = () => {
    setHasCollided(false);
    setResultVel1(vel1);
    setResultVel2(vel2);
  };

  const momentumBefore = mass1 * vel1 + mass2 * vel2;
  const momentumAfter = mass1 * resultVel1 + mass2 * resultVel2;
  const ecBefore = 0.5 * mass1 * vel1 * vel1 + 0.5 * mass2 * vel2 * vel2;
  const ecAfter =
    0.5 * mass1 * resultVel1 * resultVel1 +
    0.5 * mass2 * resultVel2 * resultVel2;

  return (
    <SimulationLayout
      title="Collision 1D Élastique / Inélastique"
      subtitle="Conservation de la quantité de mouvement: p = m₁v₁ + m₂v₂"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Masse 1: {mass1.toFixed(1)} kg
              </label>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.1"
                value={mass1}
                onChange={(e) => setMass1(Number(e.target.value))}
                disabled={hasCollided}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Vitesse 1: {vel1.toFixed(1)} m/s
              </label>
              <input
                type="range"
                min="-10"
                max="10"
                step="0.5"
                value={vel1}
                onChange={(e) => setVel1(Number(e.target.value))}
                disabled={hasCollided}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Masse 2: {mass2.toFixed(1)} kg
              </label>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.1"
                value={mass2}
                onChange={(e) => setMass2(Number(e.target.value))}
                disabled={hasCollided}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Vitesse 2: {vel2.toFixed(1)} m/s
              </label>
              <input
                type="range"
                min="-10"
                max="10"
                step="0.5"
                value={vel2}
                onChange={(e) => setVel2(Number(e.target.value))}
                disabled={hasCollided}
                className="w-full"
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={isElastic}
                  onChange={() => setIsElastic(true)}
                  disabled={hasCollided}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Élastique</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={!isElastic}
                  onChange={() => setIsElastic(false)}
                  disabled={hasCollided}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Inélastique</span>
              </label>
            </div>
          </Controls>

          <div className="flex gap-2">
            <button
              onClick={calculateCollision}
              disabled={hasCollided}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Simulation collision
            </button>
            <button
              onClick={resetCollision}
              className="flex-1 px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
            >
              <RotateCcw className="w-4 h-4 mx-auto" />
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {/* Visualization */}
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Avant collision
            </h3>
            <svg viewBox="0 0 400 100" className="w-full mb-4">
              <circle
                cx={50 + (vel1 > 0 ? 10 : -10)}
                cy="50"
                r={Math.sqrt(mass1 * 3)}
                fill="#3b82f6"
              />
              <text x={50} y="70" textAnchor="middle" fontSize="12">
                {vel1.toFixed(1)} m/s
              </text>

              <circle
                cx={350 - (vel2 < 0 ? 10 : -10)}
                cy="50"
                r={Math.sqrt(mass2 * 3)}
                fill="#ef4444"
              />
              <text x="350" y="70" textAnchor="middle" fontSize="12">
                {vel2.toFixed(1)} m/s
              </text>
            </svg>

            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Après collision
            </h3>
            <svg viewBox="0 0 400 100" className="w-full">
              <circle
                cx={50 + (resultVel1 > 0 ? 10 : -10)}
                cy="50"
                r={Math.sqrt(mass1 * 3)}
                fill="#3b82f6"
                opacity={hasCollided ? 1 : 0.3}
              />
              <text x="50" y="70" textAnchor="middle" fontSize="12">
                {resultVel1.toFixed(1)} m/s
              </text>

              <circle
                cx={350 - (resultVel2 < 0 ? 10 : -10)}
                cy="50"
                r={Math.sqrt(mass2 * 3)}
                fill="#ef4444"
                opacity={hasCollided ? 1 : 0.3}
              />
              <text x="350" y="70" textAnchor="middle" fontSize="12">
                {resultVel2.toFixed(1)} m/s
              </text>
            </svg>
          </div>

          {/* Conservation laws */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <strong>Quantité de mouvement avant:</strong>{" "}
              {momentumBefore.toFixed(2)} kg·m/s
            </p>
            <p>
              <strong>Quantité de mouvement après:</strong>{" "}
              {momentumAfter.toFixed(2)} kg·m/s
            </p>
            <p
              className={
                Math.abs(momentumBefore - momentumAfter) < 0.01
                  ? "text-green-700 font-semibold"
                  : "text-red-700"
              }
            >
              {Math.abs(momentumBefore - momentumAfter) < 0.01
                ? "✓ Conservée"
                : "✗ Non conservée"}
            </p>
          </div>

          <div
            className={`${isElastic ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"} border rounded-lg p-4 space-y-2 text-sm`}
          >
            <p>
              <strong>Ec avant:</strong> {ecBefore.toFixed(2)} J
            </p>
            <p>
              <strong>Ec après:</strong> {ecAfter.toFixed(2)} J
            </p>
            {isElastic ? (
              <p className="text-green-700 font-semibold">
                ✓ Énergie conservée (élastique)
              </p>
            ) : (
              <p className="text-amber-700 font-semibold">
                ⚠ Énergie perdue: {(ecBefore - ecAfter).toFixed(2)} J
              </p>
            )}
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
