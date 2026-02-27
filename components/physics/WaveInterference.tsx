import React, { useState, useEffect, useRef } from "react";
import { SimulationLayout, Equation } from "../shared/SimulationLayout";
import { ControlPanel, Slider, Toggle, Divider } from "../shared/Controls";

export const WaveInterference: React.FC = () => {
  // Paramètres Onde 1
  const [freq1, setFreq1] = useState(2);
  const [amp1, setAmp1] = useState(1);

  // Paramètres Onde 2
  const [freq2, setFreq2] = useState(3);
  const [amp2, setAmp2] = useState(1);
  const [phase2, setPhase2] = useState(0);

  // État
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);

  // Options d'affichage
  const [showWave1, setShowWave1] = useState(true);
  const [showWave2, setShowWave2] = useState(true);
  const [showResultant, setShowResultant] = useState(true);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const k = 0.04; // Nombre d'onde
    const ampScale = 50;

    ctx.clearRect(0, 0, width, height);

    // Fond
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, width, height);

    // Grille légère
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

    // Axe central
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Onde 1
    if (showWave1) {
      ctx.beginPath();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;

      for (let x = 0; x < width; x++) {
        const y = amp1 * ampScale * Math.sin(k * x - freq1 * t);
        if (x === 0) ctx.moveTo(x, centerY + y);
        else ctx.lineTo(x, centerY + y);
      }
      ctx.stroke();
    }

    // Onde 2
    if (showWave2) {
      ctx.beginPath();
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);

      for (let x = 0; x < width; x++) {
        const y = amp2 * ampScale * Math.sin(k * x - freq2 * t + phase2);
        if (x === 0) ctx.moveTo(x, centerY + y);
        else ctx.lineTo(x, centerY + y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Onde résultante
    if (showResultant) {
      ctx.beginPath();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;

      for (let x = 0; x < width; x++) {
        const y1 = amp1 * ampScale * Math.sin(k * x - freq1 * t);
        const y2 = amp2 * ampScale * Math.sin(k * x - freq2 * t + phase2);
        const ySum = y1 + y2;
        if (x === 0) ctx.moveTo(x, centerY + ySum);
        else ctx.lineTo(x, centerY + ySum);
      }
      ctx.stroke();
    }

    // Légende
    const legendX = 20;
    const legendY = 25;
    const legendSpacing = 20;

    ctx.font = "12px system-ui";

    if (showWave1) {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 25, legendY);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText("Onde 1", legendX + 32, legendY + 4);
    }

    if (showWave2) {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(legendX, legendY + legendSpacing);
      ctx.lineTo(legendX + 25, legendY + legendSpacing);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#64748b";
      ctx.fillText("Onde 2", legendX + 32, legendY + legendSpacing + 4);
    }

    if (showResultant) {
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY + legendSpacing * 2);
      ctx.lineTo(legendX + 25, legendY + legendSpacing * 2);
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.font = "600 12px system-ui";
      ctx.fillText("Résultante", legendX + 32, legendY + legendSpacing * 2 + 4);
    }

    // Indicateurs d'amplitude max
    const maxAmp = (amp1 + amp2) * ampScale;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px system-ui";
    ctx.textAlign = "right";
    ctx.fillText(
      `+${(amp1 + amp2).toFixed(1)}`,
      width - 15,
      centerY - maxAmp + 15,
    );
    ctx.fillText(
      `-${(amp1 + amp2).toFixed(1)}`,
      width - 15,
      centerY + maxAmp - 8,
    );
  };

  const animate = () => {
    setTime((prev) => {
      const dt = 0.04;
      const newTime = prev + dt;
      draw(newTime);
      return newTime;
    });
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      draw(time);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  useEffect(() => {
    draw(time);
  }, [freq1, amp1, freq2, amp2, phase2, showWave1, showWave2, showResultant]);

  const handleReset = () => {
    setTime(0);
    setIsPlaying(false);
    draw(0);
  };

  // Calculs pour les infos
  const beatFrequency = Math.abs(freq1 - freq2);
  const isConstructive =
    Math.abs(phase2 % (2 * Math.PI)) < 0.5 ||
    Math.abs((phase2 % (2 * Math.PI)) - 2 * Math.PI) < 0.5;
  const isDestructive = Math.abs((phase2 % (2 * Math.PI)) - Math.PI) < 0.5;

  // Contenu théorique
  const theoryContent = (
    <>
      <h2>Interférence des Ondes</h2>
      <p>
        Lorsque deux ondes se rencontrent, elles se <strong>superposent</strong>
        . Le déplacement résultant en chaque point est la somme des déplacements
        individuels.
      </p>

      <h3>Principe de superposition</h3>
      <p>Si deux ondes y₁ et y₂ se propagent dans le même milieu :</p>
      <Equation>y_total = y₁ + y₂</Equation>

      <h3>Types d'interférence</h3>
      <ul>
        <li>
          <strong>Interférence constructive :</strong> Les ondes sont en phase
          (Δφ = 0, 2π, 4π...). Les amplitudes s'additionnent.
        </li>
        <li>
          <strong>Interférence destructive :</strong> Les ondes sont en
          opposition de phase (Δφ = π, 3π, 5π...). Les amplitudes se
          soustraient.
        </li>
      </ul>

      <h3>Battements</h3>
      <p>
        Quand deux ondes ont des fréquences légèrement différentes, on observe
        des <strong>battements</strong>. La fréquence de battement est :
      </p>
      <Equation>f_battement = |f₁ - f₂|</Equation>

      <h3>Représentation mathématique</h3>
      <p>Pour deux ondes sinusoïdales :</p>
      <Equation>y₁ = A₁ sin(kx - ω₁t)</Equation>
      <Equation>y₂ = A₂ sin(kx - ω₂t + φ)</Equation>

      <h3>Applications</h3>
      <ul>
        <li>
          <strong>Acoustique :</strong> Battements sonores, annulation de bruit
        </li>
        <li>
          <strong>Optique :</strong> Interférences lumineuses, interféromètre de
          Michelson
        </li>
        <li>
          <strong>Radio :</strong> Antennes à réseau phasé
        </li>
      </ul>
    </>
  );

  return (
    <SimulationLayout
      title="Interférence des Ondes"
      description="Observez la superposition de deux ondes et les phénomènes d'interférence"
      theoryContent={theoryContent}
    >
      <div className="h-full p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
          {/* Canvas */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex-1 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden `min-h-[350px]`">
              <canvas
                ref={canvasRef}
                width={800}
                height={350}
                className="w-full h-full"
              />
            </div>

            {/* Infos sur l'interférence */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200/60 p-4">
                <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                  Type d'interférence
                </div>
                <div className="text-lg font-medium text-slate-900">
                  {isConstructive
                    ? "Constructive"
                    : isDestructive
                      ? "Destructive"
                      : "Mixte"}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200/60 p-4">
                <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                  Fréq. battement
                </div>
                <div className="text-lg font-mono font-medium text-slate-900">
                  {beatFrequency.toFixed(1)} Hz
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200/60 p-4">
                <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                  Déphasage
                </div>
                <div className="text-lg font-mono font-medium text-slate-900">
                  {((phase2 * 180) / Math.PI).toFixed(0)}°
                </div>
              </div>
            </div>
          </div>

          {/* Contrôles */}
          <div className="lg:col-span-1 space-y-4">
            <ControlPanel
              title="Paramètres"
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              onReset={handleReset}
            >
              {/* Onde 1 */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Onde 1
                </h4>
                <Slider
                  label="Fréquence"
                  value={freq1}
                  min={0.5}
                  max={10}
                  step={0.5}
                  unit="Hz"
                  onChange={setFreq1}
                />
                <Slider
                  label="Amplitude"
                  value={amp1}
                  min={0}
                  max={2}
                  step={0.1}
                  unit=""
                  onChange={setAmp1}
                />
              </div>

              <Divider />

              {/* Onde 2 */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Onde 2
                </h4>
                <Slider
                  label="Fréquence"
                  value={freq2}
                  min={0.5}
                  max={10}
                  step={0.5}
                  unit="Hz"
                  onChange={setFreq2}
                />
                <Slider
                  label="Amplitude"
                  value={amp2}
                  min={0}
                  max={2}
                  step={0.1}
                  unit=""
                  onChange={setAmp2}
                />
                <Slider
                  label="Déphasage"
                  value={phase2}
                  min={0}
                  max={6.28}
                  step={0.1}
                  unit="rad"
                  onChange={setPhase2}
                />
              </div>

              <Divider />

              {/* Options d'affichage */}
              <div className="space-y-2">
                <Toggle
                  label="Afficher Onde 1"
                  checked={showWave1}
                  onChange={setShowWave1}
                />
                <Toggle
                  label="Afficher Onde 2"
                  checked={showWave2}
                  onChange={setShowWave2}
                />
                <Toggle
                  label="Afficher Résultante"
                  checked={showResultant}
                  onChange={setShowResultant}
                />
              </div>
            </ControlPanel>

            {/* Boutons de presets */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-4 space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Presets
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setFreq1(3);
                    setFreq2(3);
                    setAmp1(1);
                    setAmp2(1);
                    setPhase2(0);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Constructive
                </button>
                <button
                  onClick={() => {
                    setFreq1(3);
                    setFreq2(3);
                    setAmp1(1);
                    setAmp2(1);
                    setPhase2(Math.PI);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Destructive
                </button>
                <button
                  onClick={() => {
                    setFreq1(4);
                    setFreq2(4.5);
                    setAmp1(1);
                    setAmp2(1);
                    setPhase2(0);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Battements
                </button>
                <button
                  onClick={() => {
                    setFreq1(2);
                    setFreq2(4);
                    setAmp1(1);
                    setAmp2(0.5);
                    setPhase2(0);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Harmoniques
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
