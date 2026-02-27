import React, { useState } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Controls } from "../shared/Controls";

export const Refraction: React.FC = () => {
  const [angle1, setAngle1] = useState(30); // incident angle in degrees
  const [n1, setN1] = useState(1); // refractive index 1 (air)
  const [n2, setN2] = useState(1.5); // refractive index 2 (glass)

  // Snell's law: n1 * sin(θ1) = n2 * sin(θ2)
  const angle1Rad = (angle1 * Math.PI) / 180;
  const sinAngle2 = (n1 / n2) * Math.sin(angle1Rad);
  const angle2 = Math.asin(Math.min(1, sinAngle2)) * (180 / Math.PI);

  const criticalAngle = Math.asin(n2 > n1 ? n1 / n2 : 1) * (180 / Math.PI);
  const hasRefraction = angle1 < criticalAngle;

  return (
    <SimulationLayout
      title="Réfraction - Loi de Snell-Descartes"
      subtitle="n₁·sin(θ₁) = n₂·sin(θ₂)"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <Controls>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Angle d'incidence: {angle1}°
              </label>
              <input
                type="range"
                min="0"
                max="89"
                step="1"
                value={angle1}
                onChange={(e) => setAngle1(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Indice n₁: {n1.toFixed(2)} (milieu 1)
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={n1}
                onChange={(e) => setN1(Number(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-slate-500 mt-1">
                ex: air=1, eau=1.33, verre=1.5
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Indice n₂: {n2.toFixed(2)} (milieu 2)
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={n2}
                onChange={(e) => setN2(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </Controls>

          {/* Results */}
          <div
            className={`${hasRefraction ? "bg-blue-50 border-blue-200" : "bg-red-50 border-red-200"} border rounded-lg p-4 space-y-2 text-sm`}
          >
            <p className="font-semibold">
              <strong>Angle de réfraction:</strong>{" "}
              {hasRefraction ? angle2.toFixed(1) : "N/A"} °
            </p>
            <p>
              <strong>Angle critique:</strong> {criticalAngle.toFixed(1)}°
            </p>
            {hasRefraction ? (
              <p className="text-green-700 font-semibold">
                ✓ Réfraction observable
              </p>
            ) : (
              <p className="text-red-700 font-semibold">✗ Réflexion totale</p>
            )}
          </div>

          {/* Materials */}
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-sm space-y-2">
            <p className="font-semibold">Indices courants:</p>
            <div className="text-xs space-y-1">
              <p>Air: n = 1.00</p>
              <p>Eau: n = 1.33</p>
              <p>Verre: n = 1.50-1.70</p>
              <p>Diamant: n = 2.42</p>
            </div>
          </div>
        </div>

        {/* Visualization */}
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Interface optique
          </h3>
          <svg
            viewBox="0 0 300 400"
            className="w-full border border-slate-200 rounded"
          >
            {/* Mediums */}
            <rect
              x="0"
              y="0"
              width="300"
              height="200"
              fill="#e0f2fe"
              opacity="0.5"
            />
            <text x="10" y="20" fontSize="12" fill="#0369a1">
              Medium 1 (n={n1.toFixed(2)})
            </text>

            <rect
              x="0"
              y="200"
              width="300"
              height="200"
              fill="#dbeafe"
              opacity="0.7"
            />
            <text x="10" y="220" fontSize="12" fill="#1e40af">
              Medium 2 (n={n2.toFixed(2)})
            </text>

            {/* Interface */}
            <line
              x1="0"
              y1="200"
              x2="300"
              y2="200"
              stroke="#000"
              strokeWidth="2"
            />

            {/* Normal line */}
            <line
              x1="150"
              y1="0"
              x2="150"
              y2="400"
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="5 5"
            />

            {/* Incident ray */}
            <line
              x1="150"
              y1="0"
              x2={150 - 100 * Math.sin((angle1 * Math.PI) / 180)}
              y2={100 * Math.cos((angle1 * Math.PI) / 180)}
              stroke="#ef4444"
              strokeWidth="2"
            />

            {/* Incident angle arc */}
            <path
              d={`M 150 0 Q ${150 - 20 * Math.sin((angle1 * Math.PI) / 180)} ${20 * Math.cos((angle1 * Math.PI) / 180)} ${150 - 30 * Math.sin((angle1 * Math.PI) / 180)} ${30 * Math.cos((angle1 * Math.PI) / 180)}`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1"
            />
            <text x={120} y="50" fontSize="11" fill="#ef4444">
              {angle1}°
            </text>

            {/* Refracted ray */}
            {hasRefraction && (
              <>
                <line
                  x1="150"
                  y1="200"
                  x2={150 + 100 * Math.sin((angle2 * Math.PI) / 180)}
                  y2={200 + 100 * Math.cos((angle2 * Math.PI) / 180)}
                  stroke="#3b82f6"
                  strokeWidth="2"
                />

                {/* Refraction angle arc */}
                <path
                  d={`M 150 200 Q ${150 + 20 * Math.sin((angle2 * Math.PI) / 180)} ${200 + 20 * Math.cos((angle2 * Math.PI) / 180)} ${150 + 30 * Math.sin((angle2 * Math.PI) / 180)} ${200 + 30 * Math.cos((angle2 * Math.PI) / 180)}`}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="1"
                />
                <text x={160} y="280" fontSize="11" fill="#3b82f6">
                  {angle2.toFixed(1)}°
                </text>
              </>
            )}

            {!hasRefraction && (
              <text
                x="100"
                y="350"
                fontSize="14"
                fill="#dc2626"
                fontWeight="bold"
              >
                RÉFLEXION TOTALE
              </text>
            )}
          </svg>
        </div>
      </div>
    </SimulationLayout>
  );
};
