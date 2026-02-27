import React, { useState, useEffect, useRef, Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Text, Line, Billboard } from "@react-three/drei";
import * as THREE from "three";
import { SimulationLayout, Equation } from "../shared/SimulationLayout";
import { ControlPanel, Slider, Toggle, Divider } from "../shared/Controls";

// ============================================
// TYPES
// ============================================
type ViewMode = "2d" | "3d";
type Experiment =
  | "simple"
  | "damped"
  | "comparison"
  | "energy"
  | "multiLength"
  | "multiGravity";

interface PendulumState {
  length: number;
  gravity: number;
  damping: number;
  color: string;
  label: string;
}

const experiments: Record<Experiment, { name: string; description: string }> = {
  simple: { name: "Simple", description: "Oscillation libre sans frottement" },
  damped: { name: "Amorti", description: "Avec amortissement visqueux" },
  comparison: {
    name: "Comparaison",
    description: "Avec vs sans amortissement",
  },
  energy: { name: "Énergie", description: "Conservation de l'énergie" },
  multiLength: {
    name: "Longueurs",
    description: "Comparer différentes longueurs",
  },
  multiGravity: { name: "Gravités", description: "Terre, Lune, Mars, Jupiter" },
};

// ============================================
// 3D COMPONENTS
// ============================================

const Pendulum3D: React.FC<{
  pendulums: { theta: number; length: number; color: string; label: string }[];
  showTrajectory: boolean;
  trajectoryPoints: THREE.Vector3[];
}> = ({ pendulums, showTrajectory, trajectoryPoints }) => {
  const scale = 2;

  return (
    <group>
      {/* Support bar */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[4, 0.2, 0.5]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Pivot point */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Draw each pendulum */}
      {pendulums.map((p, i) => {
        const bobX = p.length * scale * Math.sin(p.theta);
        const bobY = -p.length * scale * Math.cos(p.theta);
        const bobRadius = 0.35;

        return (
          <group key={i}>
            {/* String */}
            <Line
              points={[
                [0, 0, i * 0.3],
                [bobX, bobY, i * 0.3],
              ]}
              color={p.color}
              lineWidth={2}
              transparent
              opacity={0.7}
            />

            {/* Bob */}
            <mesh position={[bobX, bobY, i * 0.3]}>
              <sphereGeometry args={[bobRadius, 32, 32]} />
              <meshStandardMaterial
                color={p.color}
                metalness={0.3}
                roughness={0.4}
              />
            </mesh>

            {/* Label */}
            {p.label && (
              <Billboard position={[bobX, bobY - 0.8, i * 0.3]}>
                <Text fontSize={0.25} color={p.color}>
                  {p.label}
                </Text>
              </Billboard>
            )}
          </group>
        );
      })}

      {/* Trajectory for first pendulum */}
      {showTrajectory && trajectoryPoints.length > 1 && (
        <Line
          points={trajectoryPoints}
          color="#8b5cf6"
          lineWidth={1.5}
          transparent
          opacity={0.4}
        />
      )}

      {/* Ground grid */}
      <Grid
        args={[20, 20]}
        position={[0, -10, 0]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#e2e8f0"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#cbd5e1"
        fadeDistance={30}
      />
    </group>
  );
};

const SceneLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.5} />
    <directionalLight position={[10, 20, 10]} intensity={1} />
    <directionalLight position={[-10, -10, -10]} intensity={0.3} />
  </>
);

// ============================================
// 2D Canvas Component
// ============================================
const Canvas2D: React.FC<{
  pendulums: {
    theta: number;
    thetaDot: number;
    length: number;
    color: string;
    label: string;
  }[];
  mass: number;
  showTrajectory: boolean;
  showVectors: boolean;
  trajectoryPoints: { x: number; y: number }[];
  experiment: Experiment;
  energyData?: { kinetic: number; potential: number; total: number };
}> = ({
  pendulums,
  mass,
  showTrajectory,
  showVectors,
  trajectoryPoints,
  experiment,
  energyData,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const scale = 70;
    const originX = width / 2;
    const originY = 100;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, width, height);

    // Grid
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

    // Trajectory (only for first pendulum)
    if (showTrajectory && trajectoryPoints.length > 1) {
      ctx.beginPath();
      trajectoryPoints.forEach((pt, i) => {
        ctx.strokeStyle = `rgba(139, 92, 246, ${(i / trajectoryPoints.length) * 0.5})`;
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Support bar
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(originX - 60, originY - 15, 120, 15);

    // Draw each pendulum
    pendulums.forEach((p, index) => {
      const bobX = originX + p.length * scale * Math.sin(p.theta);
      const bobY = originY + p.length * scale * Math.cos(p.theta);

      // String
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(bobX, bobY);
      ctx.strokeStyle = p.color + "aa";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bob
      const bobRadius = 14;
      ctx.beginPath();
      ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
      const gradient = ctx.createRadialGradient(
        bobX - 3,
        bobY - 3,
        0,
        bobX,
        bobY,
        bobRadius,
      );
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.5, p.color);
      gradient.addColorStop(1, p.color);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Label
      if (p.label) {
        ctx.fillStyle = p.color;
        ctx.font = "bold 11px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(p.label, bobX, bobY + bobRadius + 16);
      }

      // Angle arc and velocity (only for first pendulum)
      if (index === 0) {
        // Angle arc
        if (Math.abs(p.theta) > 0.02) {
          ctx.beginPath();
          ctx.arc(
            originX,
            originY,
            40,
            Math.PI / 2,
            Math.PI / 2 + p.theta,
            p.theta < 0,
          );
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#f59e0b";
          ctx.font = "bold 13px system-ui";
          ctx.textAlign = "center";
          const labelX = originX + 55 * Math.sin(p.theta / 2);
          const labelY = originY + 55 * Math.cos(p.theta / 2);
          ctx.fillText(
            `θ = ${((p.theta * 180) / Math.PI).toFixed(1)}°`,
            labelX,
            labelY,
          );
        }

        // Velocity vector
        if (showVectors) {
          const velocity = p.length * p.thetaDot;
          if (Math.abs(velocity) > 0.05) {
            const velScale = 12;
            const velX = -velocity * Math.cos(p.theta) * velScale;
            const velY = velocity * Math.sin(p.theta) * velScale;

            ctx.beginPath();
            ctx.moveTo(bobX, bobY);
            ctx.lineTo(bobX + velX, bobY + velY);
            ctx.strokeStyle = "#3b82f6";
            ctx.lineWidth = 3;
            ctx.stroke();

            // Arrow
            const vAngle = Math.atan2(velY, velX);
            ctx.beginPath();
            ctx.moveTo(bobX + velX, bobY + velY);
            ctx.lineTo(
              bobX + velX - 8 * Math.cos(vAngle - Math.PI / 6),
              bobY + velY - 8 * Math.sin(vAngle - Math.PI / 6),
            );
            ctx.lineTo(
              bobX + velX - 8 * Math.cos(vAngle + Math.PI / 6),
              bobY + velY - 8 * Math.sin(vAngle + Math.PI / 6),
            );
            ctx.closePath();
            ctx.fillStyle = "#3b82f6";
            ctx.fill();

            ctx.font = "11px system-ui";
            ctx.fillText(
              `v = ${Math.abs(velocity).toFixed(2)} m/s`,
              bobX + velX + 10,
              bobY + velY,
            );
          }
        }
      }
    });

    // Pivot point
    ctx.beginPath();
    ctx.arc(originX, originY, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();

    // Energy bars (for energy experiment)
    if (experiment === "energy" && energyData) {
      const barX = width - 180;
      const barY = 30;
      const barWidth = 150;
      const barHeight = 12;
      const maxEnergy = energyData.total * 1.2 || 1;

      // Background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(barX - 10, barY - 15, barWidth + 20, 95);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.strokeRect(barX - 10, barY - 15, barWidth + 20, 95);

      ctx.font = "10px system-ui";
      ctx.textAlign = "left";

      // Kinetic
      ctx.fillStyle = "#3b82f6";
      ctx.fillText("Ec (cinétique)", barX, barY);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(barX, barY + 5, barWidth, barHeight);
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(
        barX,
        barY + 5,
        (energyData.kinetic / maxEnergy) * barWidth,
        barHeight,
      );
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.fillText(`${energyData.kinetic.toFixed(3)} J`, barX + barWidth, barY);

      // Potential
      ctx.textAlign = "left";
      ctx.fillStyle = "#22c55e";
      ctx.fillText("Ep (potentielle)", barX, barY + 30);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(barX, barY + 35, barWidth, barHeight);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(
        barX,
        barY + 35,
        (energyData.potential / maxEnergy) * barWidth,
        barHeight,
      );
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.fillText(
        `${energyData.potential.toFixed(3)} J`,
        barX + barWidth,
        barY + 30,
      );

      // Total
      ctx.textAlign = "left";
      ctx.fillStyle = "#1e293b";
      ctx.fillText("Em (totale)", barX, barY + 60);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(barX, barY + 65, barWidth, barHeight);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(
        barX,
        barY + 65,
        (energyData.total / maxEnergy) * barWidth,
        barHeight,
      );
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.fillText(
        `${energyData.total.toFixed(3)} J`,
        barX + barWidth,
        barY + 60,
      );
    }
  }, [
    pendulums,
    mass,
    showTrajectory,
    showVectors,
    trajectoryPoints,
    experiment,
    energyData,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={500}
      className="w-full h-full"
    />
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
export const Pendulum: React.FC = () => {
  // Parameters
  const [length, setLength] = useState(2);
  const [startAngle, setStartAngle] = useState(30);
  const [mass, setMass] = useState(1);
  const [gravity, setGravity] = useState(9.81);
  const [damping, setDamping] = useState(0.05);

  // Modes
  const [viewMode, setViewMode] = useState<ViewMode>("2d");
  const [experiment, setExperiment] = useState<Experiment>("simple");

  // Display
  const [showTrajectory, setShowTrajectory] = useState(true);
  const [showVectors, setShowVectors] = useState(true);

  // Animation
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);

  // Refs
  const requestRef = useRef<number | null>(null);
  const trajectoryRef = useRef<{ x: number; y: number }[]>([]);
  const trajectory3DRef = useRef<THREE.Vector3[]>([]);

  // Physics
  const theta0 = (startAngle * Math.PI) / 180;

  const getTheta = (
    t: number,
    g: number = gravity,
    L: number = length,
    damp: number = 0,
  ) => {
    const omega = Math.sqrt(g / L);
    const dampFactor = Math.exp(-damp * t);
    return theta0 * Math.cos(omega * t) * dampFactor;
  };

  const getThetaDot = (
    t: number,
    g: number = gravity,
    L: number = length,
    damp: number = 0,
  ) => {
    const omega = Math.sqrt(g / L);
    const dampFactor = Math.exp(-damp * t);
    return (
      -theta0 *
      (omega * Math.sin(omega * t) + damp * Math.cos(omega * t)) *
      dampFactor
    );
  };

  const getEnergy = (t: number, damp: number = 0) => {
    const theta = getTheta(t, gravity, length, damp);
    const thetaDot = getThetaDot(t, gravity, length, damp);
    const h = length * (1 - Math.cos(theta));
    const potential = mass * gravity * h;
    const v = length * thetaDot;
    const kinetic = 0.5 * mass * v * v;
    return { potential, kinetic, total: potential + kinetic };
  };

  // Pendulum states based on experiment
  const pendulumStates = useMemo((): PendulumState[] => {
    switch (experiment) {
      case "simple":
        return [{ length, gravity, damping: 0, color: "#3b82f6", label: "" }];
      case "damped":
        return [
          { length, gravity, damping, color: "#ef4444", label: "Amorti" },
        ];
      case "comparison":
        return [
          { length, gravity, damping: 0, color: "#3b82f6", label: "Libre" },
          { length, gravity, damping, color: "#ef4444", label: "Amorti" },
        ];
      case "energy":
        return [{ length, gravity, damping, color: "#8b5cf6", label: "" }];
      case "multiLength":
        return [
          { length: 1, gravity, damping: 0, color: "#3b82f6", label: "L=1m" },
          { length: 2, gravity, damping: 0, color: "#22c55e", label: "L=2m" },
          { length: 3, gravity, damping: 0, color: "#f59e0b", label: "L=3m" },
        ];
      case "multiGravity":
        return [
          {
            length,
            gravity: 9.81,
            damping: 0,
            color: "#3b82f6",
            label: "Terre",
          },
          {
            length,
            gravity: 1.62,
            damping: 0,
            color: "#64748b",
            label: "Lune",
          },
          {
            length,
            gravity: 3.71,
            damping: 0,
            color: "#ef4444",
            label: "Mars",
          },
          {
            length,
            gravity: 24.79,
            damping: 0,
            color: "#f59e0b",
            label: "Jupiter",
          },
        ];
      default:
        return [{ length, gravity, damping: 0, color: "#3b82f6", label: "" }];
    }
  }, [experiment, length, gravity, damping]);

  // Current pendulum states for rendering
  const currentPendulums = pendulumStates.map((p) => ({
    theta: getTheta(time, p.gravity, p.length, p.damping),
    thetaDot: getThetaDot(time, p.gravity, p.length, p.damping),
    length: p.length,
    color: p.color,
    label: p.label,
  }));

  const currentPendulums3D = currentPendulums.map((p) => ({
    theta: p.theta,
    length: p.length,
    color: p.color,
    label: p.label,
  }));

  // Primary values
  const primaryTheta = currentPendulums[0]?.theta || 0;
  const primaryThetaDot = currentPendulums[0]?.thetaDot || 0;
  const primaryVelocity = length * primaryThetaDot;
  const omega0 = Math.sqrt(gravity / length);
  const period = (2 * Math.PI) / omega0;
  const frequency = 1 / period;
  const energy = getEnergy(
    time,
    experiment === "damped" || experiment === "energy" ? damping : 0,
  );

  // Animation loop
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        setTime((prev) => {
          const dt = 0.025;
          const newTime = prev + dt;

          // Update 2D trajectory
          const scale = 70;
          const originX = 400;
          const originY = 100;
          const theta = getTheta(
            newTime,
            pendulumStates[0].gravity,
            pendulumStates[0].length,
            pendulumStates[0].damping,
          );
          const bobX =
            originX + pendulumStates[0].length * scale * Math.sin(theta);
          const bobY =
            originY + pendulumStates[0].length * scale * Math.cos(theta);
          trajectoryRef.current.push({ x: bobX, y: bobY });
          if (trajectoryRef.current.length > 150) trajectoryRef.current.shift();

          // Update 3D trajectory
          const scale3D = 2;
          const bobX3D = pendulumStates[0].length * scale3D * Math.sin(theta);
          const bobY3D = -pendulumStates[0].length * scale3D * Math.cos(theta);
          trajectory3DRef.current.push(new THREE.Vector3(bobX3D, bobY3D, 0));
          if (trajectory3DRef.current.length > 150)
            trajectory3DRef.current.shift();

          return newTime;
        });
        requestRef.current = requestAnimationFrame(animate);
      };
      requestRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, pendulumStates]);

  useEffect(() => {
    trajectoryRef.current = [];
    trajectory3DRef.current = [];
  }, [length, startAngle, mass, gravity, damping, experiment]);

  const handleReset = () => {
    setTime(0);
    setIsPlaying(false);
    trajectoryRef.current = [];
    trajectory3DRef.current = [];
  };

  // Theory
  const theoryContent = (
    <>
      <h2>Le Pendule Simple</h2>
      <p>
        Masse <strong>m</strong> suspendue à un fil de longueur{" "}
        <strong>L</strong>.
      </p>
      <h3>Équation</h3>
      <Equation>d²θ/dt² + (g/L)θ = 0</Equation>
      <h3>Solution</h3>
      <Equation>θ(t) = θ₀ cos(ω₀t)</Equation>
      <h3>Période</h3>
      <Equation>T = 2π √(L/g)</Equation>
      <h3>Avec amortissement</h3>
      <Equation>θ(t) = θ₀ e^(-γt) cos(ω't)</Equation>
      <h3>Énergie</h3>
      <ul>
        <li>
          <strong>Ep</strong> = mgL(1 - cos θ)
        </li>
        <li>
          <strong>Ec</strong> = ½mL²(dθ/dt)²
        </li>
      </ul>
    </>
  );

  return (
    <SimulationLayout
      title="Pendule Simple"
      description="Mouvement harmonique et conservation de l'énergie"
      theoryContent={theoryContent}
    >
      <div className="h-full flex flex-col">
        {/* Experiment bar */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-slate-500">
              Expérience :
            </span>
            {(Object.keys(experiments) as Experiment[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  setExperiment(key);
                  handleReset();
                }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  experiment === key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {experiments[key].name}
              </button>
            ))}
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => setViewMode("2d")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${viewMode === "2d" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                2D
              </button>
              <button
                onClick={() => setViewMode("3d")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${viewMode === "3d" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                3D
              </button>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 p-6 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
            {/* Visualization */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              <div className="flex-1 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden `min-h-[400px]`">
                {viewMode === "2d" ? (
                  <Canvas2D
                    pendulums={currentPendulums}
                    mass={mass}
                    showTrajectory={showTrajectory}
                    showVectors={showVectors}
                    trajectoryPoints={trajectoryRef.current}
                    experiment={experiment}
                    energyData={experiment === "energy" ? energy : undefined}
                  />
                ) : (
                  <Canvas camera={{ position: [8, 4, 8], fov: 50 }}>
                    <Suspense fallback={null}>
                      <SceneLighting />
                      <Pendulum3D
                        pendulums={currentPendulums3D}
                        showTrajectory={showTrajectory}
                        trajectoryPoints={trajectory3DRef.current}
                      />
                      <OrbitControls enablePan enableZoom />
                    </Suspense>
                  </Canvas>
                )}
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard
                  label="Angle θ"
                  value={`${((primaryTheta * 180) / Math.PI).toFixed(1)}°`}
                />
                <MetricCard
                  label="Vitesse"
                  value={`${Math.abs(primaryVelocity).toFixed(2)} m/s`}
                />
                <MetricCard
                  label="Ec"
                  value={`${energy.kinetic.toFixed(3)} J`}
                />
                <MetricCard
                  label="Ep"
                  value={`${energy.potential.toFixed(3)} J`}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="lg:col-span-1 space-y-4 overflow-y-auto">
              <ControlPanel
                title="Paramètres"
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                onReset={handleReset}
              >
                {experiment !== "multiLength" && (
                  <Slider
                    label="Longueur"
                    value={length}
                    min={0.5}
                    max={4}
                    step={0.1}
                    unit="m"
                    onChange={setLength}
                  />
                )}
                <Slider
                  label="Angle initial"
                  value={startAngle}
                  min={5}
                  max={60}
                  step={1}
                  unit="°"
                  onChange={setStartAngle}
                />
                <Slider
                  label="Masse"
                  value={mass}
                  min={0.5}
                  max={5}
                  step={0.1}
                  unit="kg"
                  onChange={setMass}
                />
                {experiment !== "multiGravity" && (
                  <Slider
                    label="Gravité"
                    value={gravity}
                    min={1}
                    max={25}
                    step={0.1}
                    unit="m/s²"
                    onChange={setGravity}
                  />
                )}
                {(experiment === "damped" ||
                  experiment === "comparison" ||
                  experiment === "energy") && (
                  <Slider
                    label="Amortissement"
                    value={damping}
                    min={0}
                    max={0.2}
                    step={0.01}
                    unit=""
                    onChange={setDamping}
                  />
                )}
                <Divider />
                <Toggle
                  label="Trajectoire"
                  checked={showTrajectory}
                  onChange={setShowTrajectory}
                />
                <Toggle
                  label="Vecteurs"
                  checked={showVectors}
                  onChange={setShowVectors}
                />
              </ControlPanel>

              <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-4">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Caractéristiques
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Période T</span>
                    <span className="font-mono">{period.toFixed(3)} s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fréquence</span>
                    <span className="font-mono">{frequency.toFixed(3)} Hz</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ω₀</span>
                    <span className="font-mono">{omega0.toFixed(3)} rad/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Em totale</span>
                    <span className="font-mono">
                      {energy.total.toFixed(3)} J
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};

const MetricCard: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="bg-white rounded-xl border border-slate-200/60 p-4">
    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
      {label}
    </div>
    <div className="text-xl font-mono font-medium text-slate-900 tabular-nums">
      {value}
    </div>
  </div>
);
