import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";

export const MolarMass: React.FC = () => {
  const [mass, setMass] = useState(100);
  const [selectedCompound, setSelectedCompound] = useState<
    "H2O" | "NaCl" | "C6H12O6"
  >("H2O");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const compounds = {
    H2O: { M: 18, color: "#3b82f6", name: "Eau", formula: "H₂O" },
    NaCl: { M: 58.5, color: "#94a3b8", name: "Sel de table", formula: "NaCl" },
    C6H12O6: { M: 180, color: "#f1f5f9", name: "Glucose", formula: "C₆H₁₂O₆" },
  };

  const compound = compounds[selectedCompound];
  const moles = mass / compound.M;
  const particlesCount = moles * 6.022; // Unité : 10^23

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // --- DESSIN DU BÉCHER ---
      const bX = 100,
        bY = 80,
        bW = 200,
        bH = 200;

      // Verre du bécher
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bX, bY);
      ctx.lineTo(bX, bY + bH);
      ctx.lineTo(bX + bW, bY + bH);
      ctx.lineTo(bX + bW, bY);
      ctx.stroke();

      // Graduation
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(bX, bY + bH - (i * bH) / 5);
        ctx.lineTo(bX + 15, bY + bH - (i * bH) / 5);
        ctx.stroke();
      }

      // --- REMPLISSAGE (La Masse) ---
      // On simule le volume par rapport à la masse (le glucose prend plus de place)
      const fillHeight = Math.min(bH - 10, (mass / 350) * bH);
      ctx.fillStyle = compound.color;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(bX + 4, bY + bH - fillHeight, bW - 8, fillHeight);
      ctx.globalAlpha = 1.0;

      // --- LE ZOOM "AVOGADRO" ---
      const zX = 450,
        zY = 150,
        zR = 80;

      // Cercle de loupe
      ctx.save();
      ctx.beginPath();
      ctx.arc(zX, zY, zR, 0, Math.PI * 2);
      ctx.clip();

      // Fond de la loupe
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(zX - zR, zY - zR, zR * 2, zR * 2);

      // Particules à l'intérieur (basé sur les moles)
      const density = Math.min(200, moles * 20);
      ctx.fillStyle = compound.color;
      for (let i = 0; i < density; i++) {
        const pX = zX + (Math.random() - 0.5) * zR * 1.5;
        const pY = zY + (Math.random() - 0.5) * zR * 1.5;
        ctx.beginPath();
        ctx.arc(pX, pY, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Bordure loupe
      ctx.strokeStyle = "#4c1d95";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(zX, zY, zR, 0, Math.PI * 2);
      ctx.stroke();

      // Liaison loupe -> bécher
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(bX + bW, bY + bH - fillHeight / 2);
      ctx.lineTo(zX - zR, zY);
      ctx.stroke();
      ctx.setLineDash([]);

      // --- TEXTES ---
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Échantillon Réel", bX + bW / 2, bY + bH + 30);
      ctx.fillText("Vue Microscopique (Moles)", zX, zY + zR + 30);

      ctx.font = "italic 12px Arial";
      ctx.fillText("Chaque point représente ~10²² molécules", zX, zY + zR + 50);
    };

    draw();
  }, [mass, selectedCompound]);

  return (
    <SimulationLayout
      title="Masse vs Moles"
      description="Voyez comment la même masse produit un nombre de molécules différent selon le composé."
      theoryContent={
        <div className="space-y-4">
          <h3 className="font-bold text-purple-800 underline">
            Le concept clé :
          </h3>
          <p className="text-sm">
            Une molécule de <strong>Glucose</strong> est beaucoup plus lourde
            (180 g/mol) qu'une molécule d'<strong>Eau</strong> (18 g/mol).
          </p>
          <div className="bg-white p-3 border-l-4 border-purple-500 italic text-xs">
            "Si tu as 100g de billes de plomb et 100g de plumes, tu as beaucoup
            plus de plumes que de billes. C'est pareil pour les moles !"
          </div>
          <p className="text-sm font-mono bg-slate-100 p-2 rounded text-center">
            n = m / M
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner">
          <Slider
            label="Masse de l'échantillon"
            value={mass}
            onChange={setMass}
            min={10}
            max={350}
            step={5}
            unit="g"
          />

          <div className="flex gap-2 mt-4">
            {(["H2O", "NaCl", "C6H12O6"] as const).map((id) => (
              <button
                key={id}
                onClick={() => setSelectedCompound(id)}
                className={`flex-1 py-3 px-2 rounded-md text-xs font-bold transition-all ${
                  selectedCompound === id
                    ? "bg-purple-600 text-white scale-105 shadow-md"
                    : "bg-white text-slate-600 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                {compounds[id].formula} <br />
                <span className="font-normal opacity-80">
                  {compounds[id].M} g/mol
                </span>
              </button>
            ))}
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={700}
          height={380}
          className="w-full bg-white rounded-lg border border-slate-200 shadow-sm"
        />

        <div className="grid grid-cols-3 gap-4">
          <Metric label="Masse (m)" value={mass.toFixed(0)} unit="g" />
          <div className="grid grid-cols-3 gap-4">
            <Metric label="Masse (m)" value={mass.toFixed(0)} unit="g" />
            <Metric
              label="Quantité (n)"
              value={moles.toFixed(2)}
              unit="moles"
            />
            <Metric
              label="Particules"
              value={particlesCount.toFixed(2)}
              unit="×10²³"
            />
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
