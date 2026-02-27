import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";

export const OrganicChemistry: React.FC = () => {
  const [carbonCount, setCarbonCount] = useState(4);
  const [bondType, setBondType] = useState(0); // 0: Simple, 1: Double, 2: Triple
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Noms IUPAC pour les alcanes, alcènes, alcynes
  const prefixes = [
    "",
    "Méth",
    "Éth",
    "Prop",
    "But",
    "Pent",
    "Hex",
    "Hept",
    "Oct",
    "Non",
    "Déc",
  ];
  const getIUPACName = () => {
    const pref = prefixes[carbonCount] || "Poly";
    if (bondType === 0) return pref + "ane";
    if (bondType === 1) return pref + "ène";
    return pref + "yne";
  };

  // Calcul automatique des hydrogènes (Valence du carbone = 4)
  const hydrogenCount =
    carbonCount === 1 && bondType > 0
      ? 0 // Pas d'alcène à 1 carbone
      : carbonCount * 2 + 2 - bondType * 2;

  const molecularWeight = carbonCount * 12.01 + hydrogenCount * 1.008;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Fond style "Papier millimétré de labo"
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let i = 0; i < height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }

      const centerX = width / 2;
      const centerY = height / 2 - 20;
      const spacing = 70;
      const startX = centerX - ((carbonCount - 1) * spacing) / 2;

      // --- DESSIN DES LIAISONS C-C ---
      for (let i = 0; i < carbonCount - 1; i++) {
        const x1 = startX + i * spacing;
        const x2 = startX + (i + 1) * spacing;

        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 4;

        if (i === 0 && bondType >= 1) {
          // Première liaison modifiée
          // Double ou Triple
          const offset = 6;
          ctx.beginPath();
          ctx.moveTo(x1, centerY - offset);
          ctx.lineTo(x2, centerY - offset);
          ctx.moveTo(x1, centerY + offset);
          ctx.lineTo(x2, centerY + offset);
          if (bondType === 2) {
            ctx.moveTo(x1, centerY);
            ctx.lineTo(x2, centerY);
          }
          ctx.stroke();
        } else {
          // Simple
          ctx.beginPath();
          ctx.moveTo(x1, centerY);
          ctx.lineTo(x2, centerY);
          ctx.stroke();
        }
      }

      // --- DESSIN DES ATOMES C & H ---
      for (let i = 0; i < carbonCount; i++) {
        const x = startX + i * spacing;

        // Atome de Carbone
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(x, centerY, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("C", x, centerY + 6);

        // Hydrogènes (Placement intelligent)
        // On calcule combien d'H sur ce carbone spécifique
        let hOnThisC = 2;
        if (i === 0 || i === carbonCount - 1) hOnThisC += 1;
        if (i === 0 && bondType === 1) hOnThisC -= 1;
        if (i === 1 && bondType === 1) hOnThisC -= 1;
        if (i === 0 && bondType === 2) hOnThisC -= 2;
        if (i === 1 && bondType === 2) hOnThisC -= 2;
        if (carbonCount === 1) hOnThisC = 4;

        const hPositions = [
          { dx: 0, dy: -45 }, // Haut
          { dx: 0, dy: 45 }, // Bas
          { dx: -45, dy: 0 }, // Gauche
          { dx: 45, dy: 0 }, // Droite
        ];

        let drawnH = 0;
        hPositions.forEach((pos) => {
          // Logique pour ne pas dessiner d'H là où il y a une liaison C-C
          if (i > 0 && pos.dx < 0) return;
          if (i < carbonCount - 1 && pos.dx > 0) return;
          if (drawnH >= hOnThisC) return;

          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, centerY);
          ctx.lineTo(x + pos.dx, centerY + pos.dy);
          ctx.stroke();

          ctx.fillStyle = "white";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x + pos.dx, centerY + pos.dy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#475569";
          ctx.font = "10px Bold Arial";
          ctx.fillText("H", x + pos.dx, centerY + pos.dy + 4);
          drawnH++;
        });
      }

      // Badge de Formule
      ctx.fillStyle = "rgba(16, 185, 129, 0.1)";
      ctx.roundRect(width / 2 - 100, 20, 200, 40, 10);
      ctx.fill();
      ctx.fillStyle = "#065f46";
      ctx.font = "bold 20px Courier";
      ctx.fillText(`C${carbonCount}H${hydrogenCount}`, width / 2, 48);
    };

    draw();
  }, [carbonCount, bondType, hydrogenCount]);

  return (
    <SimulationLayout
      title="Constructeur Organique"
      description="Définissez la chaîne carbonée et observez la saturation automatique."
      theoryContent={
        <div className="space-y-4 text-sm">
          <h3 className="font-bold text-green-700">Règle de Tétravalence</h3>
          <p>
            Chaque atome de <strong>Carbone (C)</strong> doit former exactement{" "}
            <strong>4 liaisons</strong>.
          </p>
          <p>
            L'ajout d'une liaison double "consomme" deux places qui auraient pu
            accueillir des Hydrogènes.
          </p>
          <div className="bg-slate-800 text-green-400 p-3 rounded font-mono">
            Alcane : CₙH₂ₙ₊₂ <br />
            Alcène : CₙH₂ₙ <br />
            Alcyne : CₙH₂ₙ₋₂
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <Slider
            label="Nombre de Carbones"
            value={carbonCount}
            onChange={setCarbonCount}
            min={1}
            max={8}
            step={1}
            unit=""
          />

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">
              Type de Liaison
            </label>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {["Simple (-)", "Double (=)", "Triple (≡)"].map((label, i) => (
                <button
                  key={i}
                  onClick={() => setBondType(i)}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                    bondType === i
                      ? "bg-white shadow-sm text-green-600"
                      : "text-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={700}
          height={350}
          className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl shadow-inner"
        />

        <div className="grid grid-cols-3 gap-4">
          <Metric label="Nom IUPAC" value={getIUPACName()} unit="" />
          <Metric
            label="Masse Molaire"
            value={molecularWeight.toFixed(2)}
            unit="g/mol"
          />
          <Metric
            label="État"
            value={carbonCount > 4 ? "Liquide" : "Gaz"}
            unit=""
          />
        </div>
      </div>
    </SimulationLayout>
  );
};
