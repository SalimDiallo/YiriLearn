import React, { useState, useEffect, useRef } from "react";
import { SimulationLayout, Equation } from "../shared/SimulationLayout";
import {
  ControlPanel,
  Slider,
  Metric,
  Toggle,
  Divider,
} from "../shared/Controls";

export const SpringMass: React.FC = () => {
  // Paramètres physiques
  const [k, setK] = useState(50);
  const [mass, setMass] = useState(2);
  const [amplitude, setAmplitude] = useState(2);

  // État de la simulation
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);

  // Options
  const [showEnergy, setShowEnergy] = useState(true);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  // Calculs physiques
  const omega = Math.sqrt(k / mass);
  const period = (2 * Math.PI) / omega;
  const frequency = 1 / period;

  const getX = (t: number) => amplitude * Math.cos(omega * t);
  const getV = (t: number) => -amplitude * omega * Math.sin(omega * t);

  const getEnergy = (t: number) => {
    const x = getX(t);
    const v = getV(t);
    const potential = 0.5 * k * x * x;
    const kinetic = 0.5 * mass * v * v;
    return { potential, kinetic, total: potential + kinetic };
  };

  // Dessin du canvas
  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerY = height / 2;
    const baseX = 60;
    const scale = 60;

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

    // Position d'équilibre
    const equilibriumX = baseX + 200;
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(equilibriumX, centerY - 60);
    ctx.lineTo(equilibriumX, centerY + 60);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calculs
    const x = getX(t);
    const massX = equilibriumX + x * scale;
    const massWidth = 60;
    const massHeight = 50;

    // Mur
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, centerY - 80, 25, 160);

    // Hachures sur le mur
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    for (let i = centerY - 70; i < centerY + 70; i += 15) {
      ctx.beginPath();
      ctx.moveTo(5, i);
      ctx.lineTo(20, i + 15);
      ctx.stroke();
    }

    // Ressort - Design en zigzag élégant
    const springStartX = 25;
    const springEndX = massX - massWidth / 2;
    const coils = 15;
    const coilWidth = (springEndX - springStartX) / coils;
    const coilHeight = 20;

    ctx.beginPath();
    ctx.moveTo(springStartX, centerY);

    for (let i = 0; i < coils; i++) {
      const startX = springStartX + i * coilWidth;
      if (i === 0) {
        ctx.lineTo(startX + coilWidth * 0.25, centerY);
      } else if (i === coils - 1) {
        ctx.lineTo(startX + coilWidth * 0.75, centerY);
        ctx.lineTo(springEndX, centerY);
      } else {
        const yOffset = i % 2 === 0 ? -coilHeight : coilHeight;
        ctx.lineTo(startX + coilWidth * 0.5, centerY + yOffset);
      }
    }

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    // Masse - Design épuré
    const massY = centerY - massHeight / 2;

    // Ombre
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(massX - massWidth / 2 + 4, massY + 4, massWidth, massHeight);

    // Corps de la masse
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(massX - massWidth / 2, massY, massWidth, massHeight, 6);
    ctx.fill();

    // Reflet
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(massX - massWidth / 2 + 4, massY + 4, massWidth - 8, 8);

    // Texte masse
    ctx.fillStyle = "#ffffff";
    ctx.font = "500 14px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${mass} kg`, massX, centerY);

    // Indicateur de déplacement
    if (Math.abs(x) > 0.1) {
      const direction = x > 0 ? 1 : -1;
      const arrowX = equilibriumX + (x / 2) * scale;

      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px system-ui";
      ctx.fillText(`x = ${x.toFixed(2)} m`, arrowX, centerY + 50);

      // Flèche de déplacement
      ctx.beginPath();
      ctx.moveTo(equilibriumX, centerY + 40);
      ctx.lineTo(massX - direction * 10, centerY + 40);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Tête de flèche
      ctx.beginPath();
      ctx.moveTo(massX - direction * 10, centerY + 40);
      ctx.lineTo(massX - direction * 20, centerY + 35);
      ctx.lineTo(massX - direction * 20, centerY + 45);
      ctx.closePath();
      ctx.fillStyle = "#94a3b8";
      ctx.fill();
    }

    // Barre d'énergie (optionnel)
    if (showEnergy) {
      const energy = getEnergy(t);
      const maxEnergy = 0.5 * k * amplitude * amplitude;
      const barWidth = 150;
      const barHeight = 8;
      const barX = width - barWidth - 30;
      const barY = 30;

      // Fond
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barWidth, barHeight, 4);
      ctx.fill();

      // Énergie potentielle
      const peWidth = (energy.potential / maxEnergy) * barWidth;
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(barX, barY, peWidth, barHeight, 4);
      ctx.fill();

      // Labels
      ctx.fillStyle = "#64748b";
      ctx.font = "11px system-ui";
      ctx.textAlign = "left";
      ctx.fillText("Ep", barX, barY - 8);
      ctx.textAlign = "right";
      ctx.fillText(
        `${energy.potential.toFixed(2)} J`,
        barX + barWidth,
        barY - 8,
      );

      // Énergie cinétique
      const keBarY = barY + 25;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(barX, keBarY, barWidth, barHeight, 4);
      ctx.fill();

      const keWidth = (energy.kinetic / maxEnergy) * barWidth;
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.roundRect(barX, keBarY, keWidth, barHeight, 4);
      ctx.fill();

      ctx.fillStyle = "#64748b";
      ctx.textAlign = "left";
      ctx.fillText("Ec", barX, keBarY - 8);
      ctx.textAlign = "right";
      ctx.fillText(
        `${energy.kinetic.toFixed(2)} J`,
        barX + barWidth,
        keBarY - 8,
      );
    }
  };

  // Animation loop
  useEffect(() => {
    let animationId: number;

    const animate = () => {
      if (isPlaying) {
        setTime((prev) => {
          const newTime = prev + 0.02;
          draw(newTime);
          return newTime;
        });
        animationId = requestAnimationFrame(animate);
      }
    };

    if (isPlaying) {
      animationId = requestAnimationFrame(animate);
    } else {
      draw(time);
    }

    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, k, mass, amplitude, showEnergy]);

  useEffect(() => {
    draw(time);
  }, [k, mass, amplitude, showEnergy]);

  const handleReset = () => {
    setTime(0);
    setIsPlaying(false);
    draw(0);
  };

  const energy = getEnergy(time);
  const currentX = getX(time);
  const currentV = getV(time);

  // Contenu théorique
  const theoryContent = (
    <>
      <h2>Système Masse-Ressort</h2>
      <p>
        Le système masse-ressort est un exemple classique de{" "}
        <strong>mouvement harmonique simple</strong> (MHS). Une masse attachée à
        un ressort oscille autour de sa position d'équilibre selon la loi de
        Hooke.
      </p>

      <h3>Loi de Hooke</h3>
      <p>
        La force de rappel exercée par le ressort est proportionnelle au
        déplacement :
      </p>
      <Equation>F = -kx</Equation>
      <p>
        où <strong>k</strong> est la constante de raideur du ressort (N/m) et{" "}
        <strong>x</strong> le déplacement.
      </p>

      <h3>Équation du mouvement</h3>
      <p>En appliquant le principe fondamental de la dynamique :</p>
      <Equation>m · d²x/dt² + k · x = 0</Equation>

      <h3>Solution</h3>
      <p>La solution est un mouvement sinusoïdal :</p>
      <Equation>x(t) = A · cos(ωt + φ)</Equation>
      <p>
        avec la pulsation propre <strong>ω = √(k/m)</strong>
      </p>

      <h3>Période et Fréquence</h3>
      <Equation>T = 2π √(m/k)</Equation>
      <Equation>f = 1/T = (1/2π) √(k/m)</Equation>

      <h3>Énergie mécanique</h3>
      <ul>
        <li>
          <strong>Énergie potentielle élastique :</strong> Ep = ½kx²
        </li>
        <li>
          <strong>Énergie cinétique :</strong> Ec = ½mv²
        </li>
        <li>
          <strong>Énergie totale :</strong> E = ½kA² (constante)
        </li>
      </ul>
    </>
  );

  return (
    <SimulationLayout
      title="Système Masse-Ressort"
      description="Visualisez la loi de Hooke et les oscillations harmoniques simples"
      theoryContent={theoryContent}
    >
      <div className="h-full p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
          {/* Canvas */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex-1 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden `min-h-[350px]`">
              <canvas
                ref={canvasRef}
                width={700}
                height={300}
                className="w-full h-full"
              />
            </div>

            {/* Métriques */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Position" value={`${currentX.toFixed(2)} m`} />
              <MetricCard
                label="Vitesse"
                value={`${currentV.toFixed(2)} m/s`}
              />
              <MetricCard
                label="Énergie Ep"
                value={`${energy.potential.toFixed(2)} J`}
              />
              <MetricCard
                label="Énergie Ec"
                value={`${energy.kinetic.toFixed(2)} J`}
              />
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
              <Slider
                label="Constante k"
                value={k}
                min={10}
                max={200}
                step={5}
                unit="N/m"
                onChange={setK}
              />
              <Slider
                label="Masse"
                value={mass}
                min={0.5}
                max={10}
                step={0.5}
                unit="kg"
                onChange={setMass}
              />
              <Slider
                label="Amplitude"
                value={amplitude}
                min={0.5}
                max={3}
                step={0.1}
                unit="m"
                onChange={setAmplitude}
              />

              <Divider />

              <Toggle
                label="Afficher énergie"
                checked={showEnergy}
                onChange={setShowEnergy}
              />
            </ControlPanel>

            {/* Propriétés calculées */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-4">
              <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Caractéristiques
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-slate-500">Pulsation ω</span>
                  <span className="font-mono text-slate-900">
                    {omega.toFixed(2)} rad/s
                  </span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-slate-500">Période T</span>
                  <span className="font-mono text-slate-900">
                    {period.toFixed(3)} s
                  </span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-slate-500">Fréquence f</span>
                  <span className="font-mono text-slate-900">
                    {frequency.toFixed(3)} Hz
                  </span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-slate-500">Énergie totale</span>
                  <span className="font-mono text-slate-900">
                    {energy.total.toFixed(2)} J
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};

// Composant métrique
const MetricCard: React.FC<{
  label: string;
  value: string;
}> = ({ label, value }) => (
  <div className="bg-white rounded-xl border border-slate-200/60 p-4">
    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
      {label}
    </div>
    <div className="text-xl font-mono font-medium text-slate-900 tabular-nums">
      {value}
    </div>
  </div>
);
