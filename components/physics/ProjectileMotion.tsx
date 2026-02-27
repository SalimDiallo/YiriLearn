import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  Suspense,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Grid,
  Text,
  Line,
  Billboard,
  Html,
} from "@react-three/drei";
import * as THREE from "three";
import { SimulationLayout, Equation } from "../shared/SimulationLayout";
import { ControlPanel, Slider, Toggle, Divider } from "../shared/Controls";

// ============================================
// TYPES & CONFIGURATIONS
// ============================================

type ViewMode = "2d" | "3d";
type Experiment =
  | "freefall"
  | "projectile"
  | "horizontal"
  | "comparison"
  | "multiangle"
  | "target";
type Environment = "earth" | "moon" | "mars" | "vacuum";

interface EnvironmentConfig {
  name: string;
  gravity: number;
  airDensity: number;
  color: string;
}

interface TrajectoryPoint {
  x: number;
  y: number;
  z: number;
  t: number;
  vx: number;
  vy: number;
  vz: number;
}

const environments: Record<Environment, EnvironmentConfig> = {
  earth: { name: "Terre", gravity: 9.81, airDensity: 1.225, color: "#3b82f6" },
  moon: { name: "Lune", gravity: 1.62, airDensity: 0, color: "#64748b" },
  mars: { name: "Mars", gravity: 3.71, airDensity: 0.02, color: "#ef4444" },
  vacuum: { name: "Vide", gravity: 9.81, airDensity: 0, color: "#8b5cf6" },
};

const experiments: Record<
  Experiment,
  { name: string; description: string; icon: string }
> = {
  freefall: {
    name: "Chute libre",
    description: "Étude de la chute sans vitesse initiale horizontale",
    icon: "⬇️",
  },
  projectile: {
    name: "Tir oblique",
    description: "Trajectoire parabolique classique",
    icon: "🎯",
  },
  horizontal: {
    name: "Tir horizontal",
    description: "Lancement depuis une hauteur avec v₀ horizontale",
    icon: "➡️",
  },
  comparison: {
    name: "Comparaison",
    description: "Comparez avec et sans résistance de l'air",
    icon: "⚖️",
  },
  multiangle: {
    name: "Multi-angles",
    description: "Visualisez plusieurs trajectoires simultanément",
    icon: "📐",
  },
  target: {
    name: "Défi cible",
    description: "Atteignez la cible avec précision!",
    icon: "🎯",
  },
};

// ============================================
// PHYSICS ENGINE
// ============================================

const calculateTrajectory = (
  v0: number,
  angle: number,
  azimuth: number,
  h0: number,
  g: number,
  airDensity: number,
  mass: number = 1,
  dragCoeff: number = 0.47,
  radius: number = 0.05,
  dt: number = 0.02,
): TrajectoryPoint[] => {
  const rad = (angle * Math.PI) / 180;
  const azimuthRad = (azimuth * Math.PI) / 180;

  let x = 0,
    y = h0,
    z = 0;
  let vx = v0 * Math.cos(rad) * Math.cos(azimuthRad);
  let vy = v0 * Math.sin(rad);
  let vz = v0 * Math.cos(rad) * Math.sin(azimuthRad);
  let t = 0;

  const points: TrajectoryPoint[] = [{ x, y, z, t, vx, vy, vz }];
  const area = Math.PI * radius * radius;
  const k = (0.5 * airDensity * dragCoeff * area) / mass;

  while (y >= 0 && t < 30) {
    const v = Math.sqrt(vx * vx + vy * vy + vz * vz);

    // Drag force (proportional to v²)
    const ax = k > 0.0001 ? -k * v * vx : 0;
    const ay = -g + (k > 0.0001 ? -k * v * vy : 0);
    const az = k > 0.0001 ? -k * v * vz : 0;

    vx += ax * dt;
    vy += ay * dt;
    vz += az * dt;

    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    t += dt;

    if (y < 0) {
      // Interpolate to find exact landing point
      const ratio =
        points[points.length - 1].y / (points[points.length - 1].y - y);
      x =
        points[points.length - 1].x + ratio * (x - points[points.length - 1].x);
      z =
        points[points.length - 1].z + ratio * (z - points[points.length - 1].z);
      y = 0;
    }

    points.push({ x, y, z, t, vx, vy, vz });

    if (y <= 0) break;
  }

  return points;
};

// ============================================
// 3D COMPONENTS
// ============================================

// Ground plane with grid
const Ground: React.FC<{ size?: number }> = ({ size = 200 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[size / 4, -0.01, 0]}>
      <planeGeometry args={[size, size * 0.6]} />
      <meshStandardMaterial color="#e2e8f0" />
    </mesh>
    <Grid
      args={[size, size * 0.6]}
      position={[size / 4, 0, 0]}
      cellSize={5}
      cellThickness={0.5}
      cellColor="#cbd5e1"
      sectionSize={20}
      sectionThickness={1}
      sectionColor="#94a3b8"
      fadeDistance={150}
    />
  </group>
);

// Axis helper with labels
const AxisLabels: React.FC = () => (
  <group>
    <Line
      points={[
        [0, 0, 0],
        [20, 0, 0],
      ]}
      color="#ef4444"
      lineWidth={2}
    />
    <Line
      points={[
        [0, 0, 0],
        [0, 20, 0],
      ]}
      color="#22c55e"
      lineWidth={2}
    />
    <Line
      points={[
        [0, 0, 0],
        [0, 0, 20],
      ]}
      color="#3b82f6"
      lineWidth={2}
    />

    <Billboard position={[22, 0, 0]}>
      <Text fontSize={1.5} color="#ef4444">
        X (m)
      </Text>
    </Billboard>
    <Billboard position={[0, 22, 0]}>
      <Text fontSize={1.5} color="#22c55e">
        Y (m)
      </Text>
    </Billboard>
    <Billboard position={[0, 0, 22]}>
      <Text fontSize={1.5} color="#3b82f6">
        Z (m)
      </Text>
    </Billboard>
  </group>
);

// Trajectory path
const TrajectoryPath: React.FC<{
  points: TrajectoryPoint[];
  color?: string;
  lineWidth?: number;
  dashed?: boolean;
}> = ({ points, color = "#1e293b", lineWidth = 2, dashed = false }) => {
  if (points.length < 2) return null;

  const linePoints = points.map((p) => new THREE.Vector3(p.x, p.y, p.z));

  return (
    <Line
      points={linePoints}
      color={color}
      lineWidth={lineWidth}
      dashed={dashed}
      dashSize={1}
      gapSize={0.5}
    />
  );
};

// Animated projectile sphere
const Projectile: React.FC<{
  trajectory: TrajectoryPoint[];
  progress: number;
  color?: string;
  showVelocity?: boolean;
}> = ({ trajectory, progress, color = "#1e293b", showVelocity = false }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const currentIndex = Math.min(
    Math.floor(progress * (trajectory.length - 1)),
    trajectory.length - 1,
  );
  const point = trajectory[currentIndex] || {
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
  };

  return (
    <group position={[point.x, point.y, point.z]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>

      {showVelocity && (
        <>
          {/* Velocity vector X */}
          <Line
            points={[
              [0, 0, 0],
              [point.vx * 0.1, 0, 0],
            ]}
            color="#ef4444"
            lineWidth={3}
          />
          {/* Velocity vector Y */}
          <Line
            points={[
              [0, 0, 0],
              [0, point.vy * 0.1, 0],
            ]}
            color="#22c55e"
            lineWidth={3}
          />
        </>
      )}
    </group>
  );
};

// Cannon/Launcher
const Cannon: React.FC<{ angle: number; azimuth: number; height: number }> = ({
  angle,
  azimuth,
  height,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group position={[0, height, 0]}>
      {/* Platform */}
      {height > 0 && (
        <mesh position={[-1, -height / 2, 0]}>
          <boxGeometry args={[3, height, 3]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      )}

      {/* Cannon base */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.5, 0.8, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Cannon barrel */}
      <group rotation={[0, (azimuth * Math.PI) / 180, 0]}>
        <group rotation={[0, 0, (angle * Math.PI) / 180]}>
          <mesh position={[2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.4, 0.5, 4, 32]} />
            <meshStandardMaterial
              color="#1e293b"
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// Target for challenge mode
const Target: React.FC<{
  position: [number, number, number];
  hit?: boolean;
}> = ({ position, hit = false }) => (
  <group position={position}>
    <mesh rotation={[0, Math.PI / 2, 0]}>
      <cylinderGeometry args={[3, 3, 0.3, 32]} />
      <meshStandardMaterial color={hit ? "#22c55e" : "#ef4444"} />
    </mesh>
    <mesh rotation={[0, Math.PI / 2, 0]} position={[0.1, 0, 0]}>
      <cylinderGeometry args={[2, 2, 0.3, 32]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh rotation={[0, Math.PI / 2, 0]} position={[0.2, 0, 0]}>
      <cylinderGeometry args={[1, 1, 0.3, 32]} />
      <meshStandardMaterial color={hit ? "#22c55e" : "#ef4444"} />
    </mesh>
  </group>
);

// Landing marker
const LandingMarker: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0.1, z]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.8, 1.2, 32]} />
      <meshStandardMaterial color="#1e293b" side={THREE.DoubleSide} />
    </mesh>
    <Billboard position={[0, 3, 0]}>
      <Text fontSize={1} color="#1e293b">
        {x.toFixed(1)}m
      </Text>
    </Billboard>
  </group>
);

// Scene controller for camera
const SceneController: React.FC<{ trajectories: TrajectoryPoint[][] }> = ({
  trajectories,
}) => {
  const { camera } = useThree();

  useEffect(() => {
    // Calculate bounding box of all trajectories
    let maxX = 50,
      maxY = 30;
    trajectories.forEach((traj) => {
      traj.forEach((p) => {
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      });
    });

    // Position camera to see everything
    camera.position.set(maxX * 0.6, maxY * 1.2, maxX * 0.8);
    camera.lookAt(maxX * 0.4, maxY * 0.3, 0);
  }, [trajectories, camera]);

  return null;
};

// ============================================
// 2D CANVAS RENDERER - ENHANCED WITH COLORS
// ============================================

const Canvas2D: React.FC<{
  trajectories: {
    points: TrajectoryPoint[];
    color: string;
    label?: string;
    angle?: number;
  }[];
  currentProgress: number;
  showVectors: boolean;
  targetPosition?: { x: number; y: number };
  launchAngle: number;
  launchVelocity: number;
  launchHeight: number;
}> = ({
  trajectories,
  currentProgress,
  showVectors,
  targetPosition,
  launchAngle,
  launchVelocity,
  launchHeight,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Color palette
  const colors = {
    vx: "#ef4444", // Rouge vif pour Vx
    vy: "#3b82f6", // Bleu vif pour Vy
    vTotal: "#10b981", // Vert pour V total
    angle: "#f59e0b", // Orange pour l'angle
    trajectory: "#8b5cf6", // Violet pour trajectoire
    grid: "#e2e8f0",
    axis: "#334155",
    text: "#1e293b",
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const padding = 70;

    // Calculate scale
    let maxX = 50,
      maxY = 30;
    trajectories.forEach(({ points }) => {
      points.forEach((p) => {
        maxX = Math.max(maxX, p.x * 1.1);
        maxY = Math.max(maxY, p.y * 1.1);
      });
    });

    const scaleX = (width - padding * 2) / maxX;
    const scaleY = (height - padding * 2) / maxY;
    const scale = Math.min(scaleX, scaleY);

    const toCanvasX = (x: number) => padding + x * scale;
    const toCanvasY = (y: number) => height - padding - y * scale;
    const launchY = toCanvasY(launchHeight);

    // Clear
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;

    for (let x = 0; x <= maxX; x += 10) {
      ctx.beginPath();
      ctx.moveTo(toCanvasX(x), padding);
      ctx.lineTo(toCanvasX(x), height - padding);
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(`${x}`, toCanvasX(x), height - padding + 15);
    }

    for (let y = 0; y <= maxY; y += 10) {
      ctx.beginPath();
      ctx.moveTo(padding, toCanvasY(y));
      ctx.lineTo(width - padding, toCanvasY(y));
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px system-ui";
      ctx.textAlign = "right";
      ctx.fillText(`${y}`, padding - 8, toCanvasY(y) + 4);
    }

    // Axes
    ctx.strokeStyle = colors.axis;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(padding, padding);
    ctx.stroke();

    // Axis labels with units
    ctx.fillStyle = colors.text;
    ctx.font = "bold 12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Distance X (m)", width / 2, height - 12);
    ctx.save();
    ctx.translate(18, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Hauteur Y (m)", 0, 0);
    ctx.restore();

    // Platform if launch height > 0
    if (launchHeight > 0) {
      ctx.fillStyle = "#475569";
      ctx.fillRect(padding - 15, launchY, 30, height - padding - launchY);
      ctx.fillStyle = "#334155";
      ctx.fillRect(padding - 15, launchY - 3, 30, 3);
    }

    // === CANNON ===
    const cannonX = padding;
    const cannonY = launchY;
    const cannonLength = 35;
    const rad = (launchAngle * Math.PI) / 180;

    // Cannon barrel
    ctx.save();
    ctx.translate(cannonX, cannonY);
    ctx.rotate(-rad);

    // Barrel gradient
    const barrelGrad = ctx.createLinearGradient(0, -6, 0, 6);
    barrelGrad.addColorStop(0, "#64748b");
    barrelGrad.addColorStop(0.5, "#334155");
    barrelGrad.addColorStop(1, "#64748b");
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(0, -6, cannonLength, 12, 3);
    ctx.fill();

    ctx.restore();

    // Cannon base
    ctx.beginPath();
    ctx.arc(cannonX, cannonY, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();

    // === ANGLE INDICATOR ===
    ctx.beginPath();
    ctx.arc(cannonX, cannonY, 45, 0, -rad, true);
    ctx.strokeStyle = colors.angle;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Angle label
    const angleLabelRad = rad / 2;
    const angleLabelX = cannonX + 55 * Math.cos(angleLabelRad);
    const angleLabelY = cannonY - 55 * Math.sin(angleLabelRad);

    ctx.fillStyle = colors.angle;
    ctx.font = "bold 14px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`θ = ${launchAngle}°`, angleLabelX + 20, angleLabelY);

    // === INITIAL VELOCITY VECTOR ===
    const v0x = launchVelocity * Math.cos(rad);
    const v0y = launchVelocity * Math.sin(rad);
    const vecScale = 1.2;

    // V0 total vector (green)
    ctx.beginPath();
    ctx.moveTo(cannonX, cannonY);
    ctx.lineTo(
      cannonX + launchVelocity * vecScale * Math.cos(rad),
      cannonY - launchVelocity * vecScale * Math.sin(rad),
    );
    ctx.strokeStyle = colors.vTotal;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Arrow head for V0
    const v0EndX = cannonX + launchVelocity * vecScale * Math.cos(rad);
    const v0EndY = cannonY - launchVelocity * vecScale * Math.sin(rad);
    ctx.beginPath();
    ctx.moveTo(v0EndX, v0EndY);
    ctx.lineTo(
      v0EndX - 10 * Math.cos(rad - Math.PI / 6),
      v0EndY + 10 * Math.sin(rad - Math.PI / 6),
    );
    ctx.lineTo(
      v0EndX - 10 * Math.cos(rad + Math.PI / 6),
      v0EndY + 10 * Math.sin(rad + Math.PI / 6),
    );
    ctx.closePath();
    ctx.fillStyle = colors.vTotal;
    ctx.fill();

    // V0 label
    ctx.fillStyle = colors.vTotal;
    ctx.font = "bold 13px system-ui";
    ctx.fillText(`V₀ = ${launchVelocity} m/s`, v0EndX + 15, v0EndY - 10);

    // V0x component (red, dashed)
    ctx.beginPath();
    ctx.setLineDash([5, 3]);
    ctx.moveTo(cannonX, cannonY);
    ctx.lineTo(cannonX + v0x * vecScale, cannonY);
    ctx.strokeStyle = colors.vx;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // V0x label
    ctx.fillStyle = colors.vx;
    ctx.font = "11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(
      `V₀ₓ = ${v0x.toFixed(1)}`,
      cannonX + (v0x * vecScale) / 2,
      cannonY + 18,
    );

    // V0y component (blue, dashed)
    ctx.beginPath();
    ctx.setLineDash([5, 3]);
    ctx.moveTo(cannonX + v0x * vecScale, cannonY);
    ctx.lineTo(cannonX + v0x * vecScale, cannonY - v0y * vecScale);
    ctx.strokeStyle = colors.vy;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // V0y label
    ctx.save();
    ctx.translate(
      cannonX + v0x * vecScale + 15,
      cannonY - (v0y * vecScale) / 2,
    );
    ctx.fillStyle = colors.vy;
    ctx.font = "11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(`V₀ᵧ = ${v0y.toFixed(1)}`, 0, 0);
    ctx.restore();

    // Target
    if (targetPosition) {
      const tx = toCanvasX(targetPosition.x);
      const ty = toCanvasY(targetPosition.y);

      // Outer ring
      ctx.beginPath();
      ctx.arc(tx, ty, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#fef3c7";
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Middle ring
      ctx.beginPath();
      ctx.arc(tx, ty, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#fecaca";
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Center
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ef4444";
      ctx.fill();
    }

    // Draw trajectories
    const trajectoryColors = [
      "#8b5cf6",
      "#06b6d4",
      "#f97316",
      "#84cc16",
      "#ec4899",
    ];

    trajectories.forEach(({ points, color, label }, trajIndex) => {
      if (points.length < 2) return;

      const trajColor =
        trajectoryColors[trajIndex % trajectoryColors.length] || color;

      // Full trajectory (dashed preview)
      ctx.beginPath();
      ctx.strokeStyle = trajColor + "40";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      points.forEach((p, i) => {
        const x = toCanvasX(p.x);
        const y = toCanvasY(p.y);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated trajectory
      const currentIndex = Math.floor(currentProgress * (points.length - 1));
      const visiblePoints = points.slice(0, currentIndex + 1);

      if (visiblePoints.length > 1) {
        // Gradient stroke effect
        ctx.beginPath();
        ctx.strokeStyle = trajColor;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        visiblePoints.forEach((p, i) => {
          const x = toCanvasX(p.x);
          const y = toCanvasY(p.y);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      // Current position - projectile
      const current = visiblePoints[visiblePoints.length - 1];
      if (current) {
        const cx = toCanvasX(current.x);
        const cy = toCanvasY(current.y);

        // Glow effect
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = trajColor + "30";
        ctx.fill();

        // Projectile
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        const projGrad = ctx.createRadialGradient(
          cx - 3,
          cy - 3,
          0,
          cx,
          cy,
          10,
        );
        projGrad.addColorStop(0, "#ffffff");
        projGrad.addColorStop(0.5, trajColor);
        projGrad.addColorStop(1, trajColor);
        ctx.fillStyle = projGrad;
        ctx.fill();
        ctx.strokeStyle = "#00000030";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Velocity vectors on projectile
        if (showVectors && currentProgress > 0) {
          const vecScale = 0.6;
          const speed = Math.sqrt(current.vx ** 2 + current.vy ** 2);

          // Vx vector (red)
          if (Math.abs(current.vx) > 0.5) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + current.vx * vecScale, cy);
            ctx.strokeStyle = colors.vx;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Arrow
            const dir = current.vx > 0 ? 1 : -1;
            ctx.beginPath();
            ctx.moveTo(cx + current.vx * vecScale, cy);
            ctx.lineTo(cx + current.vx * vecScale - dir * 8, cy - 5);
            ctx.lineTo(cx + current.vx * vecScale - dir * 8, cy + 5);
            ctx.closePath();
            ctx.fillStyle = colors.vx;
            ctx.fill();

            // Label
            ctx.fillStyle = colors.vx;
            ctx.font = "bold 11px system-ui";
            ctx.textAlign = "center";
            ctx.fillText(
              `${Math.abs(current.vx).toFixed(1)}`,
              cx + (current.vx * vecScale) / 2,
              cy + 20,
            );
          }

          // Vy vector (blue)
          if (Math.abs(current.vy) > 0.5) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx, cy - current.vy * vecScale);
            ctx.strokeStyle = colors.vy;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Arrow
            const dir = current.vy > 0 ? 1 : -1;
            ctx.beginPath();
            ctx.moveTo(cx, cy - current.vy * vecScale);
            ctx.lineTo(cx - 5, cy - current.vy * vecScale + dir * 8);
            ctx.lineTo(cx + 5, cy - current.vy * vecScale + dir * 8);
            ctx.closePath();
            ctx.fillStyle = colors.vy;
            ctx.fill();

            // Label
            ctx.fillStyle = colors.vy;
            ctx.font = "bold 11px system-ui";
            ctx.textAlign = "left";
            ctx.fillText(
              `${Math.abs(current.vy).toFixed(1)}`,
              cx + 15,
              cy - (current.vy * vecScale) / 2,
            );
          }

          // Speed badge
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.roundRect(cx - 25, cy - 35, 50, 18, 9);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 10px system-ui";
          ctx.textAlign = "center";
          ctx.fillText(`${speed.toFixed(1)} m/s`, cx, cy - 22);
        }
      }

      // Label at max height
      if (label && points.length > 0) {
        const maxPoint = points.reduce(
          (max, p) => (p.y > max.y ? p : max),
          points[0],
        );

        // Background for label
        ctx.fillStyle = trajColor;
        const labelWidth = ctx.measureText(label).width + 16;
        ctx.beginPath();
        ctx.roundRect(
          toCanvasX(maxPoint.x) - labelWidth / 2,
          toCanvasY(maxPoint.y) - 28,
          labelWidth,
          20,
          4,
        );
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(label, toCanvasX(maxPoint.x), toCanvasY(maxPoint.y) - 14);
      }
    });

    // Landing markers with distance
    trajectories.forEach(({ points }, trajIndex) => {
      const trajColor = trajectoryColors[trajIndex % trajectoryColors.length];
      const landing = points[points.length - 1];
      if (landing && landing.y <= 0.1) {
        const lx = toCanvasX(landing.x);

        // Landing circle
        ctx.beginPath();
        ctx.arc(lx, height - padding, 8, 0, Math.PI * 2);
        ctx.fillStyle = trajColor;
        ctx.fill();

        // Distance label
        ctx.fillStyle = trajColor;
        ctx.font = "bold 11px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(`${landing.x.toFixed(1)}m`, lx, height - padding + 22);
      }
    });

    // Legend
    const legendX = width - 160;
    const legendY = 25;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(legendX - 10, legendY - 10, 150, 75);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.strokeRect(legendX - 10, legendY - 10, 150, 75);

    ctx.font = "bold 10px system-ui";

    // Vx legend
    ctx.fillStyle = colors.vx;
    ctx.fillRect(legendX, legendY, 15, 3);
    ctx.fillText("Vₓ (horizontal)", legendX + 22, legendY + 5);

    // Vy legend
    ctx.fillStyle = colors.vy;
    ctx.fillRect(legendX, legendY + 18, 15, 3);
    ctx.fillText("Vᵧ (vertical)", legendX + 22, legendY + 23);

    // V total legend
    ctx.fillStyle = colors.vTotal;
    ctx.fillRect(legendX, legendY + 36, 15, 3);
    ctx.fillText("V₀ (initiale)", legendX + 22, legendY + 41);

    // Angle legend
    ctx.fillStyle = colors.angle;
    ctx.beginPath();
    ctx.arc(legendX + 7, legendY + 54, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText("θ (angle)", legendX + 22, legendY + 58);
  }, [
    trajectories,
    currentProgress,
    showVectors,
    targetPosition,
    launchAngle,
    launchVelocity,
    launchHeight,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={900}
      height={450}
      className="w-full h-full"
    />
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const ProjectileMotion: React.FC = () => {
  // Core parameters
  const [velocity, setVelocity] = useState(35);
  const [angle, setAngle] = useState(45);
  const [azimuth, setAzimuth] = useState(0);
  const [launchHeight, setLaunchHeight] = useState(0);
  const [mass, setMass] = useState(1);

  // Mode & Environment
  const [viewMode, setViewMode] = useState<ViewMode>("2d");
  const [experiment, setExperiment] = useState<Experiment>("projectile");
  const [environment, setEnvironment] = useState<Environment>("earth");

  // Display options
  const [showVectors, setShowVectors] = useState(true);
  const [showWithAir, setShowWithAir] = useState(true);
  const [showWithoutAir, setShowWithoutAir] = useState(false);

  // Animation
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const animationRef = useRef<number | null>(null);

  // Target for challenge
  const [targetPosition, setTargetPosition] = useState({ x: 80, y: 15 });
  const [score, setScore] = useState(0);
  const [hitTarget, setHitTarget] = useState(false);

  // Multi-angle presets
  const multiAngles = [15, 30, 45, 60, 75];

  const env = environments[environment];

  // Generate trajectories based on experiment
  const trajectories = useMemo(() => {
    const result: {
      points: TrajectoryPoint[];
      color: string;
      label?: string;
    }[] = [];

    switch (experiment) {
      case "freefall":
        result.push({
          points: calculateTrajectory(0, 90, 0, 50, env.gravity, 0),
          color: "#1e293b",
          label: "Chute libre",
        });
        break;

      case "projectile":
        if (showWithAir) {
          result.push({
            points: calculateTrajectory(
              velocity,
              angle,
              azimuth,
              launchHeight,
              env.gravity,
              env.airDensity,
              mass,
            ),
            color: "#1e293b",
            label: "Avec air",
          });
        }
        if (showWithoutAir) {
          result.push({
            points: calculateTrajectory(
              velocity,
              angle,
              azimuth,
              launchHeight,
              env.gravity,
              0,
              mass,
            ),
            color: "#64748b",
            label: "Sans air",
          });
        }
        break;

      case "horizontal":
        result.push({
          points: calculateTrajectory(
            velocity,
            0,
            0,
            30,
            env.gravity,
            env.airDensity,
            mass,
          ),
          color: "#1e293b",
          label: "Tir horizontal",
        });
        break;

      case "comparison":
        result.push({
          points: calculateTrajectory(
            velocity,
            angle,
            0,
            launchHeight,
            env.gravity,
            env.airDensity,
            mass,
          ),
          color: "#1e293b",
          label: "Avec résistance",
        });
        result.push({
          points: calculateTrajectory(
            velocity,
            angle,
            0,
            launchHeight,
            env.gravity,
            0,
            mass,
          ),
          color: "#94a3b8",
          label: "Sans résistance",
        });
        break;

      case "multiangle":
        multiAngles.forEach((a, i) => {
          const colors = [
            "#1e293b",
            "#475569",
            "#64748b",
            "#94a3b8",
            "#cbd5e1",
          ];
          result.push({
            points: calculateTrajectory(velocity, a, 0, 0, env.gravity, 0),
            color: colors[i],
            label: `${a}°`,
          });
        });
        break;

      case "target":
        result.push({
          points: calculateTrajectory(
            velocity,
            angle,
            0,
            launchHeight,
            env.gravity,
            env.airDensity,
            mass,
          ),
          color: hitTarget ? "#22c55e" : "#1e293b",
        });
        break;
    }

    return result;
  }, [
    velocity,
    angle,
    azimuth,
    launchHeight,
    mass,
    environment,
    experiment,
    showWithAir,
    showWithoutAir,
    hitTarget,
  ]);

  // Animation loop
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        setProgress((prev) => {
          const newProgress = prev + 0.008;
          if (newProgress >= 1) {
            setIsPlaying(false);

            // Check target hit
            if (experiment === "target") {
              const traj = trajectories[0]?.points || [];
              const landing = traj[traj.length - 1];
              if (landing) {
                const dist = Math.sqrt(
                  (landing.x - targetPosition.x) ** 2 +
                    (landing.y - targetPosition.y) ** 2,
                );
                if (dist < 5) {
                  setHitTarget(true);
                  setScore((prev) => prev + 100);
                }
              }
            }

            return 1;
          }
          return newProgress;
        });
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, experiment, trajectories, targetPosition]);

  const reset = () => {
    setProgress(0);
    setIsPlaying(false);
    setHitTarget(false);
  };

  // Calculated metrics
  const primaryTrajectory = trajectories[0]?.points || [];
  const maxHeight = Math.max(...primaryTrajectory.map((p) => p.y), 0);
  const range =
    primaryTrajectory.length > 0
      ? primaryTrajectory[primaryTrajectory.length - 1].x
      : 0;
  const flightTime =
    primaryTrajectory.length > 0
      ? primaryTrajectory[primaryTrajectory.length - 1].t
      : 0;
  const currentIndex = Math.floor(progress * (primaryTrajectory.length - 1));
  const currentPoint = primaryTrajectory[currentIndex] || {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    t: 0,
  };
  const currentSpeed = Math.sqrt(currentPoint.vx ** 2 + currentPoint.vy ** 2);

  // Theory content
  const theoryContent = (
    <>
      <h2>Mouvement de Projectile</h2>
      <p>
        Le mouvement d'un projectile combine un{" "}
        <strong>mouvement rectiligne uniforme</strong> (horizontal) et une{" "}
        <strong>chute libre</strong> (vertical). La trajectoire résultante est
        une <strong>parabole</strong>.
      </p>

      <h3>Équations du mouvement (sans résistance)</h3>
      <Equation>x(t) = v₀ · cos(θ) · t</Equation>
      <Equation>y(t) = h₀ + v₀ · sin(θ) · t - ½gt²</Equation>

      <h3>Caractéristiques</h3>
      <Equation>H_max = h₀ + v₀²sin²(θ) / 2g</Equation>
      <Equation>Portée = v₀²sin(2θ) / g</Equation>
      <Equation>Temps = 2v₀sin(θ) / g</Equation>

      <h3>Avec résistance de l'air</h3>
      <p>La force de traînée est proportionnelle au carré de la vitesse :</p>
      <Equation>F_traînée = ½ρv²C_D·A</Equation>
      <p>
        où ρ est la densité de l'air, C_D le coefficient de traînée et A la
        section.
      </p>

      <h3>Points clés</h3>
      <ul>
        <li>
          <strong>45°</strong> donne la portée maximale (sans air)
        </li>
        <li>Avec résistance, l'angle optimal est inférieur à 45°</li>
        <li>La trajectoire n'est plus symétrique avec résistance</li>
      </ul>
    </>
  );

  return (
    <SimulationLayout
      title="Mouvement de Projectile"
      description="Explorez la physique des projectiles en 2D et 3D"
      theoryContent={theoryContent}
    >
      <div className="h-full flex flex-col">
        {/* Top bar - Experiments */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm font-medium text-slate-500">
              Expérience :
            </span>
            {(Object.keys(experiments) as Experiment[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  setExperiment(key);
                  reset();
                }}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                  ${
                    experiment === key
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }
                `}
              >
                {experiments[key].name}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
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

        {/* Main content */}
        <div className="flex-1 p-6 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
            {/* Visualization */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              {/* Canvas / 3D View */}
              <div className="flex-1 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden `min-h-[400px]`">
                {viewMode === "2d" ? (
                  <Canvas2D
                    trajectories={trajectories}
                    currentProgress={progress}
                    showVectors={showVectors}
                    targetPosition={
                      experiment === "target" ? targetPosition : undefined
                    }
                    launchAngle={angle}
                    launchVelocity={velocity}
                    launchHeight={launchHeight}
                  />
                ) : (
                  <Canvas camera={{ position: [50, 40, 60], fov: 50 }} shadows>
                    <Suspense fallback={null}>
                      <ambientLight intensity={0.6} />
                      <directionalLight
                        position={[50, 100, 50]}
                        intensity={1}
                        castShadow
                      />

                      <Ground />
                      <AxisLabels />
                      <Cannon
                        angle={angle}
                        azimuth={azimuth}
                        height={launchHeight}
                      />

                      {trajectories.map((traj, i) => (
                        <React.Fragment key={i}>
                          <TrajectoryPath
                            points={traj.points}
                            color={traj.color}
                            dashed={progress < 1}
                          />
                          <Projectile
                            trajectory={traj.points}
                            progress={progress}
                            color={traj.color}
                            showVelocity={showVectors}
                          />
                          {traj.points.length > 0 && (
                            <LandingMarker
                              x={traj.points[traj.points.length - 1].x}
                              z={traj.points[traj.points.length - 1].z}
                            />
                          )}
                        </React.Fragment>
                      ))}

                      {experiment === "target" && (
                        <Target
                          position={[targetPosition.x, targetPosition.y, 0]}
                          hit={hitTarget}
                        />
                      )}

                      <SceneController
                        trajectories={trajectories.map((t) => t.points)}
                      />
                      <OrbitControls
                        enablePan={true}
                        enableZoom={true}
                        maxPolarAngle={Math.PI / 2 - 0.1}
                      />
                    </Suspense>
                  </Canvas>
                )}
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <MetricCard
                  label="Temps"
                  value={`${currentPoint.t.toFixed(2)} s`}
                />
                <MetricCard
                  label="Distance X"
                  value={`${currentPoint.x.toFixed(1)} m`}
                />
                <MetricCard
                  label="Hauteur"
                  value={`${currentPoint.y.toFixed(1)} m`}
                />
                <MetricCard
                  label="Vitesse"
                  value={`${currentSpeed.toFixed(1)} m/s`}
                />
                <MetricCard
                  label="Portée"
                  value={`${range.toFixed(1)} m`}
                  highlight
                />
              </div>

              {/* Additional metrics row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                    Hauteur max
                  </div>
                  <div className="text-lg font-mono font-medium text-slate-900">
                    {maxHeight.toFixed(1)} m
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                    Temps de vol
                  </div>
                  <div className="text-lg font-mono font-medium text-slate-900">
                    {flightTime.toFixed(2)} s
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                    Énergie cin.
                  </div>
                  <div className="text-lg font-mono font-medium text-slate-900">
                    {(0.5 * mass * currentSpeed * currentSpeed).toFixed(1)} J
                  </div>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="lg:col-span-1 space-y-4 overflow-y-auto">
              <ControlPanel
                title="Paramètres"
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                onReset={reset}
              >
                <Slider
                  label="Vitesse initiale"
                  value={velocity}
                  min={5}
                  max={80}
                  step={1}
                  unit="m/s"
                  onChange={setVelocity}
                />

                {experiment !== "freefall" &&
                  experiment !== "horizontal" &&
                  experiment !== "multiangle" && (
                    <Slider
                      label="Angle de tir"
                      value={angle}
                      min={5}
                      max={85}
                      step={1}
                      unit="°"
                      onChange={setAngle}
                    />
                  )}

                {viewMode === "3d" && experiment === "projectile" && (
                  <Slider
                    label="Azimut"
                    value={azimuth}
                    min={-45}
                    max={45}
                    step={1}
                    unit="°"
                    onChange={setAzimuth}
                  />
                )}

                {experiment !== "horizontal" && experiment !== "multiangle" && (
                  <Slider
                    label="Hauteur initiale"
                    value={launchHeight}
                    min={0}
                    max={30}
                    step={1}
                    unit="m"
                    onChange={setLaunchHeight}
                  />
                )}

                <Slider
                  label="Masse"
                  value={mass}
                  min={0.1}
                  max={5}
                  step={0.1}
                  unit="kg"
                  onChange={setMass}
                />

                <Divider />

                <Toggle
                  label="Vecteurs vitesse"
                  checked={showVectors}
                  onChange={setShowVectors}
                />

                {(experiment === "projectile" ||
                  experiment === "comparison") && (
                  <>
                    <Toggle
                      label="Avec résistance air"
                      checked={showWithAir}
                      onChange={setShowWithAir}
                    />
                    <Toggle
                      label="Sans résistance"
                      checked={showWithoutAir}
                      onChange={setShowWithoutAir}
                    />
                  </>
                )}
              </ControlPanel>

              {/* Environment selector */}
              <div className="bg-white rounded-2xl border border-slate-200/60 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Environnement
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(environments) as Environment[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => {
                        setEnvironment(key);
                        reset();
                      }}
                      className={`
                        px-3 py-2 rounded-lg text-xs font-medium transition-all
                        ${
                          environment === key
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }
                      `}
                    >
                      {environments[key].name}
                    </button>
                  ))}
                </div>
                <div className="text-xs text-slate-500 pt-2 space-y-1">
                  <div className="flex justify-between">
                    <span>Gravité</span>
                    <span className="font-mono">{env.gravity} m/s²</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Densité air</span>
                    <span className="font-mono">{env.airDensity} kg/m³</span>
                  </div>
                </div>
              </div>

              {/* Target controls (challenge mode) */}
              {experiment === "target" && (
                <div className="bg-white rounded-2xl border border-slate-200/60 p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                    Défi Cible
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Score</span>
                    <span className="text-xl font-bold text-slate-900">
                      {score}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setTargetPosition({
                        x: 40 + Math.random() * 80,
                        y: Math.random() * 20,
                      });
                      setHitTarget(false);
                      reset();
                    }}
                    className="w-full py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
                  >
                    Nouvelle cible
                  </button>
                </div>
              )}

              {/* Formula card */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200/60 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Composantes v₀
                </h4>
                <div className="font-mono text-sm text-slate-700 space-y-1">
                  <div>
                    v₀ₓ ={" "}
                    {(velocity * Math.cos((angle * Math.PI) / 180)).toFixed(2)}{" "}
                    m/s
                  </div>
                  <div>
                    v₀ᵧ ={" "}
                    {(velocity * Math.sin((angle * Math.PI) / 180)).toFixed(2)}{" "}
                    m/s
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

// Metric card component
const MetricCard: React.FC<{
  label: string;
  value: string;
  highlight?: boolean;
}> = ({ label, value, highlight = false }) => (
  <div
    className={`rounded-xl p-3 ${highlight ? "bg-slate-900 text-white" : "bg-white border border-slate-200/60"}`}
  >
    <div
      className={`text-xs uppercase tracking-wide mb-0.5 ${highlight ? "text-slate-400" : "text-slate-500"}`}
    >
      {label}
    </div>
    <div
      className={`text-lg font-mono font-medium tabular-nums ${highlight ? "text-white" : "text-slate-900"}`}
    >
      {value}
    </div>
  </div>
);
