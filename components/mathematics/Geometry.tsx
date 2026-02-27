import React, { useRef, useEffect, useState } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";

export const GeometryPlane: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [base, setBase] = useState(150);
  const [height, setHeight] = useState(100);

  // Calcul de l'hypoténuse : $c = \sqrt{a^2 + b^2}$
  const hypo = Math.sqrt(Math.pow(base, 2) + Math.pow(height, 2));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Marges et coordonnées
      const offsetX = 50;
      const offsetY = 250;

      // Dessin des carrés pour illustrer Pythagore (optionnel mais visuel)
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = "#3b82f6"; // Carré base
      ctx.fillRect(offsetX, offsetY, base, base);
      ctx.fillStyle = "#10b981"; // Carré hauteur
      ctx.fillRect(offsetX - height, offsetY - height, height, height);
      ctx.globalAlpha = 1.0;

      // Dessin du triangle rectangle
      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1e293b";

      ctx.moveTo(offsetX, offsetY);
      ctx.lineTo(offsetX + base, offsetY); // Base
      ctx.lineTo(offsetX, offsetY - height); // Hypoténuse vers Sommet
      ctx.closePath();
      ctx.stroke();

      // Marquage de l'angle droit
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.moveTo(offsetX, offsetY - 15);
      ctx.lineTo(offsetX + 15, offsetY - 15);
      ctx.lineTo(offsetX + 15, offsetY);
      ctx.stroke();

      // Étiquettes des côtés
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 14px Inter, system-ui";
      ctx.fillText(`a = ${base}`, offsetX + base / 2 - 20, offsetY + 20);
      ctx.fillText(`b = ${height}`, offsetX - 45, offsetY - height / 2);

      // Étiquette hypoténuse (centrée et inclinée idéalement, ici simple)
      ctx.fillStyle = "#ef4444";
      ctx.fillText(
        `c ≈ ${hypo.toFixed(1)}`,
        offsetX + base / 2,
        offsetY - height / 2 - 10,
      );
    };

    draw();
  }, [base, height, hypo]);

  return (
    <SimulationLayout
      title="Géométrie Plane"
      description="Théorème de Pythagore et relations métriques dans le triangle rectangle."
      theoryContent={
        <div className="space-y-4">
          <h3 className="font-bold text-lg">Théorème de Pythagore</h3>
          <p className="text-sm">
            Dans un triangle rectangle, le carré de la longueur de l'hypoténuse
            est égal à la somme des carrés des longueurs des deux autres côtés.
          </p>
          <div className="p-3 bg-slate-900 text-white rounded-lg font-mono text-center text-lg">
            $$a^2 + b^2 = c^2$$
          </div>
          <ul className="text-sm space-y-2">
            <li>
              <strong>Côté $a$ :</strong> Base du triangle.
            </li>
            <li>
              <strong>Côté $b$ :</strong> Hauteur du triangle.
            </li>
            <li>
              <strong>Hypoténuse $c$ :</strong> Le côté opposé à l'angle droit.
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Metric
            label="Aire du triangle"
            value={(base * height) / 2}
            unit=" px²"
          />
          <Metric label="Hypoténuse (c)" value={hypo.toFixed(2)} unit=" px" />
        </div>

        <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100">
          <Slider
            label="Longueur de la base (a)"
            value={base}
            onChange={setBase}
            min={30}
            max={300}
            unit=" px"
          />
          <Slider
            label="Longueur de la hauteur (b)"
            value={height}
            onChange={setHeight}
            min={30}
            max={200}
            unit=" px"
          />
        </div>

        <Divider />

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={320}
            className="w-full bg-white border border-slate-200 rounded-xl shadow-sm"
          />
          <div className="absolute top-2 right-2 text-[10px] text-slate-400 italic">
            Visualisation dynamique 2D
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
