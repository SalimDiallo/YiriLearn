import React, { useState, useRef, useEffect } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Slider, Metric, Divider } from "../shared/Controls";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const Electrochemistry: React.FC = () => {
  const [cellType, setCellType] = useState<"galvanic" | "electrolytic">(
    "galvanic",
  );
  const [resistance, setResistance] = useState(10);
  const [temperature, setTemperature] = useState(25);
  const [time, setTime] = useState(0);
  const [data, setData] = useState<
    Array<{ t: number; voltage: number; current: number }>
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  // Galvanic (Voltaic) cell: Zn/Cu with SHE
  const E_Zn = -0.76;
  const E_Cu = 0.34;
  const EMF_theoretical = E_Cu - E_Zn;

  // Temperature effect (Nernst equation)
  const tempFactor = (temperature - 25) * 0.000857;
  const EMF = EMF_theoretical + tempFactor;

  // Ohm's law: V = I * R, I = V/R
  const current = (EMF / resistance) * 1000;
  const power = (EMF * current) / 1000;

  // Faraday's law: moles = I*t/F (where F = 96485 C/mol)
  const F = 96485;
  const molesDeposited = ((current / 1000) * time) / F;
  const massDeposited = molesDeposited * 63.5;

  useEffect(() => {
    setData((prev) => {
      if (prev.length > 50) prev.shift();
      return [
        ...prev,
        {
          t: time,
          voltage: parseFloat(EMF.toFixed(2)),
          current: parseFloat(current.toFixed(2)),
        },
      ];
    });
  }, [time, EMF, current]);

  useEffect(() => {
    if (time < 100) {
      const timer = setTimeout(() => setTime(time + 1), 300);
      return () => clearTimeout(timer);
    }
  }, [time]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;

      // Gradient background (purple/gold theme)
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#faf5ff");
      bgGrad.addColorStop(1, "#f3e8ff");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#6b21a8";
      ctx.font = "bold 21px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Électrochimie: Cellule Galvanique", width / 2, 35);

      // Galvanic cell diagram
      const cellX = 60;
      const cellY = 80;
      const cellW = 150;
      const cellH = 180;

      // Anode (Zn) chamber
      ctx.fillStyle = "rgba(100, 150, 200, 0.1)";
      ctx.fillRect(cellX, cellY, cellW / 2 - 5, cellH);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.strokeRect(cellX, cellY, cellW / 2 - 5, cellH);

      // Zn electrode
      ctx.fillStyle = "rgba(150, 150, 150, 0.6)";
      ctx.fillRect(cellX + (cellW / 2 - 5) / 2 - 12, cellY - 20, 24, 30);
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.strokeRect(cellX + (cellW / 2 - 5) / 2 - 12, cellY - 20, 24, 30);

      ctx.fillStyle = "#333";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Zn (Anode)", cellX + (cellW / 2 - 5) / 2, cellY - 35);
      ctx.font = "9px Arial";
      ctx.fillText("E° = -0.76V", cellX + (cellW / 2 - 5) / 2, cellY - 50);

      // Cathode (Cu) chamber
      ctx.fillStyle = "rgba(200, 100, 100, 0.1)";
      ctx.fillRect(cellX + cellW / 2, cellY, cellW / 2 - 5, cellH);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.strokeRect(cellX + cellW / 2, cellY, cellW / 2 - 5, cellH);

      // Cu electrode
      ctx.fillStyle = "rgba(200, 120, 60, 0.7)";
      ctx.fillRect(cellX + cellW - 12, cellY - 20, 24, 30);
      ctx.strokeStyle = "#7c3f0e";
      ctx.lineWidth = 2;
      ctx.strokeRect(cellX + cellW - 12, cellY - 20, 24, 30);

      ctx.fillStyle = "#333";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        "Cu (Cathode)",
        cellX + cellW / 2 + (cellW / 2 - 5) / 2,
        cellY - 35,
      );
      ctx.font = "9px Arial";
      ctx.fillText(
        "E° = +0.34V",
        cellX + cellW / 2 + (cellW / 2 - 5) / 2,
        cellY - 50,
      );

      // Solution labels
      ctx.fillStyle = "#2563eb";
      ctx.font = "10px Arial";
      ctx.textAlign = "center";
      ctx.fillText("ZnSO₄", cellX + (cellW / 2 - 5) / 2, cellY + cellH + 20);

      ctx.fillStyle = "#dc2626";
      ctx.fillText(
        "CuSO₄",
        cellX + cellW / 2 + (cellW / 2 - 5) / 2,
        cellY + cellH + 20,
      );

      // Salt bridge (middle separator)
      ctx.fillStyle = "rgba(100, 100, 100, 0.3)";
      ctx.fillRect(cellX + cellW / 2 - 2.5, cellY + 20, 5, cellH - 40);
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 1;
      ctx.strokeRect(cellX + cellW / 2 - 2.5, cellY + 20, 5, cellH - 40);

      ctx.fillStyle = "#666";
      ctx.font = "8px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Salt", cellX + cellW / 2, cellY + cellH + 35);

      // External circuit
      const circuitX = cellX + cellW + 50;
      const circuitY = cellY + 40;

      // Wire from Zn
      ctx.strokeStyle = "rgba(150, 150, 150, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cellX + (cellW / 2 - 5) / 2, cellY - 20);
      ctx.lineTo(cellX + (cellW / 2 - 5) / 2, cellY - 40);
      ctx.lineTo(circuitX + 20, circuitY);
      ctx.stroke();

      // Resistor symbol
      const resistorX = circuitX + 50;
      const resistorY = circuitY;

      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const x1 = resistorX + i * 4;
        const x2 = resistorX + (i + 1) * 4;
        const y1 = resistorY + (i % 2) * 4;
        const y2 = resistorY + ((i + 1) % 2) * 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      ctx.fillStyle = "#333";
      ctx.font = "bold 10px Arial";
      ctx.textAlign = "center";
      ctx.fillText("R", resistorX + 12, resistorY - 15);
      ctx.font = "9px Arial";
      ctx.fillText(`${resistance}Ω`, resistorX + 12, resistorY - 30);

      // Wire to Cu
      ctx.strokeStyle = "rgba(150, 150, 150, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(resistorX + 24, resistorY);
      ctx.lineTo(circuitX + 100, circuitY);
      ctx.lineTo(cellX + cellW - 12, cellY - 20);
      ctx.stroke();

      // Current indicators
      const arrowX = circuitX + 50;
      const arrowY = cellY;

      for (let i = 0; i < 3; i++) {
        const x = arrowX + i * 20;
        ctx.fillStyle = "rgba(255, 215, 0, 0.7)";
        ctx.beginPath();
        ctx.moveTo(x, arrowY - 15);
        ctx.lineTo(x - 5, arrowY - 20);
        ctx.lineTo(x - 5, arrowY - 10);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = "#b8860b";
      ctx.font = "bold 10px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Électrons", circuitX + 50, arrowY + 20);

      // Ion movement in salt bridge
      ctx.fillStyle = "rgba(100, 200, 50, 0.6)";
      ctx.beginPath();
      ctx.arc(cellX + cellW / 2, cellY + 40, 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = "rgba(200, 50, 50, 0.6)";
      ctx.beginPath();
      ctx.arc(cellX + cellW / 2, cellY + 100, 4, 0, 2 * Math.PI);
      ctx.fill();

      // Info panel
      const infoY = height - 100;
      const boxW = (width - 60) / 3;

      // EMF box
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(20, infoY, boxW - 5, 90);
      ctx.strokeStyle = "#7c3f0e";
      ctx.lineWidth = 2;
      ctx.strokeRect(20, infoY, boxW - 5, 90);

      ctx.fillStyle = "#6b21a8";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("FEM (Voltage)", 20 + (boxW - 5) / 2, infoY + 20);
      ctx.font = "bold 16px Courier New";
      ctx.fillText(`${EMF.toFixed(2)} V`, 20 + (boxW - 5) / 2, infoY + 55);

      // Current box
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(20 + boxW, infoY, boxW - 5, 90);
      ctx.strokeStyle = "#7c3f0e";
      ctx.lineWidth = 2;
      ctx.strokeRect(20 + boxW, infoY, boxW - 5, 90);

      ctx.fillStyle = "#6b21a8";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Courant", 20 + boxW + (boxW - 5) / 2, infoY + 20);
      ctx.font = "bold 16px Courier New";
      ctx.fillText(
        `${current.toFixed(1)} mA`,
        20 + boxW + (boxW - 5) / 2,
        infoY + 55,
      );

      // Power box
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(20 + 2 * boxW, infoY, boxW - 5, 90);
      ctx.strokeStyle = "#7c3f0e";
      ctx.lineWidth = 2;
      ctx.strokeRect(20 + 2 * boxW, infoY, boxW - 5, 90);

      ctx.fillStyle = "#6b21a8";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Puissance", 20 + 2 * boxW + (boxW - 5) / 2, infoY + 20);
      ctx.font = "bold 16px Courier New";
      ctx.fillText(
        `${power.toFixed(2)} mW`,
        20 + 2 * boxW + (boxW - 5) / 2,
        infoY + 55,
      );

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [EMF, current, power]);

  const handleReset = () => setTime(0);

  return (
    <SimulationLayout
      title="Électrochimie"
      description="Cellules galvaniques, réactions d'oxydoréduction, potentiels standards"
      theoryContent={
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Électrochimie</h3>
          <p>Étude des réactions redox et de la production d'électricité.</p>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-300 space-y-2">
            <p className="text-sm">
              <strong>Cellule Galvanique:</strong> Convertit l'énergie chimique
              en électricité
            </p>
            <p className="text-sm">
              <strong>FEM = E° cathode - E° anode</strong>
            </p>
          </div>
          <h4 className="font-semibold mt-4">Exemple Zn/Cu:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Anode (Zn): Zn → Zn²⁺ + 2e⁻ (oxydation)</li>
            <li>Cathode (Cu): Cu²⁺ + 2e⁻ → Cu (réduction)</li>
            <li>FEM = 0.34V - (-0.76V) = 1.10V</li>
          </ul>
          <h4 className="font-semibold mt-4">Loi de Faraday:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Moles = (I × t) / F (où F = 96 485 C/mol)</li>
            <li>Calcul de la masse déposée à la cathode</li>
          </ul>
        </div>
      }
    >
      <div className="space-y-6">
        <Slider
          label="Résistance externe"
          value={resistance}
          onChange={setResistance}
          min={1}
          max={100}
          step={5}
          unit="Ω"
        />
        <Slider
          label="Température"
          value={temperature}
          onChange={setTemperature}
          min={0}
          max={100}
          step={5}
          unit="°C"
        />
        <Slider
          label="Temps écoulé"
          value={time}
          onChange={setTime}
          min={0}
          max={100}
          step={1}
          unit="s"
        />

        <button
          onClick={handleReset}
          className="w-full py-3 px-4 bg-linear-to-r from-purple-600 to-purple-800 text-white rounded-lg hover:from-purple-700 hover:to-purple-900 font-bold text-lg shadow-lg"
        >
          🔄 Réinitialiser
        </button>

        <Divider />

        <canvas
          ref={canvasRef}
          width={700}
          height={350}
          className="w-full border-2 border-purple-400 rounded-lg shadow-lg bg-white"
        />

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="t"
              stroke="#666"
              label={{
                value: "Temps (s)",
                position: "insideBottom",
                offset: -5,
              }}
            />
            <YAxis
              stroke="#666"
              yAxisId="left"
              label={{
                value: "Voltage (V)",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <YAxis
              stroke="#666"
              yAxisId="right"
              orientation="right"
              label={{
                value: "Courant (mA)",
                angle: 90,
                position: "insideRight",
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "2px solid #666",
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="voltage"
              stroke="#7c3f0e"
              strokeWidth={2.5}
              name="Voltage (V)"
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="current"
              stroke="#9333ea"
              strokeWidth={2.5}
              name="Courant (mA)"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-3 gap-4">
          <div className=" `bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border-2 border-purple-300">
            <div className="text-sm font-semibold text-purple-800">
              FEM théorique
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-2">
              {EMF_theoretical.toFixed(2)} V
            </div>
            <div className="text-xs text-purple-700 mt-1">Zn/Cu standard</div>
          </div>
          <div className=" `bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-lg border-2 border-amber-300">
            <div className="text-sm font-semibold text-amber-800">
              Cu déposé
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-2">
              {massDeposited.toFixed(3)} mg
            </div>
            <div className="text-xs text-amber-700 mt-1">
              {molesDeposited.toFixed(5)} mol
            </div>
          </div>
          <div className=" `bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border-2 border-orange-300">
            <div className="text-sm font-semibold text-orange-800">
              Charge totale
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-2">
              {((current * time) / 1000).toFixed(1)} C
            </div>
            <div className="text-xs text-orange-700 mt-1">
              Coulombs transférés
            </div>
          </div>
        </div>
      </div>
    </SimulationLayout>
  );
};
