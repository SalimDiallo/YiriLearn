import React, { useState, useRef, useEffect } from "react";
import { AIChat } from "../AIChat";
import { SimulationLayout } from "../shared/SimulationLayout";

export const GeometryExplorer: React.FC = () => {
  const [shapeType, setShapeType] = useState<
    "circle" | "triangle" | "rectangle" | "polygon"
  >("circle");
  const [radius, setRadius] = useState(100);
  const [width, setWidth] = useState(150);
  const [height, setHeight] = useState(100);
  const [sides, setSides] = useState(6);
  const [showFormulas, setShowFormulas] = useState(true);
  const [animate, setAnimate] = useState(false);
  const [rotation, setRotation] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calculateProperties = () => {
    switch (shapeType) {
      case "circle":
        return {
          area: Math.PI * radius * radius,
          perimeter: 2 * Math.PI * radius,
          formula: `Area = πr² = ${(Math.PI * radius * radius).toFixed(2)}`,
          perimeterFormula: `Circumference = 2πr = ${(2 * Math.PI * radius).toFixed(2)}`,
        };
      case "rectangle":
        return {
          area: width * height,
          perimeter: 2 * (width + height),
          formula: `Area = w × h = ${width} × ${height} = ${(width * height).toFixed(2)}`,
          perimeterFormula: `Perimeter = 2(w + h) = ${(2 * (width + height)).toFixed(2)}`,
        };
      case "triangle":
        const base = width;
        const h = height;
        const side1 = Math.sqrt((base / 2) * (base / 2) + h * h);
        return {
          area: 0.5 * base * h,
          perimeter: base + 2 * side1,
          formula: `Area = ½bh = ½ × ${base} × ${h} = ${(0.5 * base * h).toFixed(2)}`,
          perimeterFormula: `Perimeter ≈ ${(base + 2 * side1).toFixed(2)}`,
        };
      case "polygon":
        const apothem = radius * Math.cos(Math.PI / sides);
        const sideLength = 2 * radius * Math.sin(Math.PI / sides);
        return {
          area: 0.5 * sides * sideLength * apothem,
          perimeter: sides * sideLength,
          formula: `Area = ½ × n × s × a = ${(0.5 * sides * sideLength * apothem).toFixed(2)}`,
          perimeterFormula: `Perimeter = n × s = ${(sides * sideLength).toFixed(2)}`,
        };
      default:
        return { area: 0, perimeter: 0, formula: "", perimeterFormula: "" };
    }
  };

  useEffect(() => {
    if (animate) {
      const interval = setInterval(() => {
        setRotation((prev) => (prev + 1) % 360);
      }, 16);
      return () => clearInterval(interval);
    }
  }, [animate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background gradient
    const gradient = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      250,
    );
    gradient.addColorStop(0, "#f8fafc");
    gradient.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);

    // Draw shape
    ctx.fillStyle = "rgba(59, 130, 246, 0.3)";
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 3;

    switch (shapeType) {
      case "circle":
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Radius line
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius, 0);
        ctx.stroke();

        if (showFormulas) {
          ctx.font = "bold 14px monospace";
          ctx.fillStyle = "#ef4444";
          ctx.fillText("r", radius / 2, -10);
        }
        break;

      case "rectangle":
        const rectX = -width / 2;
        const rectY = -height / 2;
        ctx.fillRect(rectX, rectY, width, height);
        ctx.strokeRect(rectX, rectY, width, height);

        if (showFormulas) {
          ctx.font = "bold 14px monospace";
          ctx.fillStyle = "#ef4444";
          ctx.fillText("w", 0, rectY - 10);
          ctx.save();
          ctx.rotate(-Math.PI / 2);
          ctx.fillText("h", 0, rectX - 10);
          ctx.restore();
        }
        break;

      case "triangle":
        const base = width;
        const h = height;
        ctx.beginPath();
        ctx.moveTo(-base / 2, h / 2);
        ctx.lineTo(base / 2, h / 2);
        ctx.lineTo(0, -h / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (showFormulas) {
          ctx.font = "bold 14px monospace";
          ctx.fillStyle = "#ef4444";
          ctx.fillText("b", 0, h / 2 + 25);
          ctx.fillText("h", 10, 0);
        }
        break;

      case "polygon":
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
          const x = radius * Math.cos(angle);
          const y = radius * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Apothem
        const apothem = radius * Math.cos(Math.PI / sides);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -apothem);
        ctx.stroke();

        if (showFormulas) {
          ctx.font = "bold 14px monospace";
          ctx.fillStyle = "#ef4444";
          ctx.fillText("a", 10, -apothem / 2);
        }
        break;
    }

    ctx.restore();

    // Center point
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#64748b";
    ctx.fill();
  }, [shapeType, radius, width, height, sides, rotation, showFormulas]);

  const props = calculateProperties();

  const TheoryContent = (
    <div>
      <h2>Explorateur de Géométrie</h2>
      <p>Découvrez les propriétés géométriques fondamentales des formes 2D.</p>

      <h3>Formules des Formes</h3>
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li>
          <strong>Cercle :</strong> Aire = πr², Périmètre = 2πr
        </li>
        <li>
          <strong>Rectangle :</strong> Aire = l×L, Périmètre = 2(l+L)
        </li>
        <li>
          <strong>Triangle :</strong> Aire = ½ × base × hauteur, Périmètre =
          somme des côtés
        </li>
        <li>
          <strong>Polygone régulier :</strong> Aire = ½ × périmètre × apothème
        </li>
      </ul>

      <h3>Concepts Clés</h3>
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li>
          <strong>Aire :</strong> Mesure de la surface intérieure d'une forme
          (en unités²).
        </li>
        <li>
          <strong>Périmètre :</strong> Longueur totale du contour d'une forme.
        </li>
        <li>
          <strong>Apothème :</strong> Distance du centre d'un polygone régulier
          au milieu d'un côté.
        </li>
        <li>
          <strong>Symétrie :</strong> Propriété de formes régulières ayant
          plusieurs axes de symétrie.
        </li>
      </ul>

      <div className="my-4 p-4 bg-purple-50 border-l-4 border-purple-500 text-purple-900 rounded">
        <strong>Astuce :</strong> Modifiez les dimensions et observez comment
        l'aire et le périmètre changent en temps réel.
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Explorateur de Géométrie"
      description="Calculez les aires et périmètres de différentes formes géométriques."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={600}
              height={500}
              className="w-full h-full"
            />
          </div>

          <div className="`bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/80 backdrop-blur rounded-lg p-4 shadow-sm">
                <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
                  Aire
                </div>
                <div className="text-3xl font-bold text-slate-800 mb-1">
                  {props.area.toFixed(2)}
                </div>
                {showFormulas && (
                  <div className="text-xs text-slate-600 font-mono">
                    {props.formula}
                  </div>
                )}
              </div>
              <div className="bg-white/80 backdrop-blur rounded-lg p-4 shadow-sm">
                <div className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1">
                  Périmètre
                </div>
                <div className="text-3xl font-bold text-slate-800 mb-1">
                  {props.perimeter.toFixed(2)}
                </div>
                {showFormulas && (
                  <div className="text-xs text-slate-600 font-mono">
                    {props.perimeterFormula}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Type de Forme
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["circle", "rectangle", "triangle", "polygon"] as const).map(
                  (type) => (
                    <button
                      key={type}
                      onClick={() => setShapeType(type)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        shapeType === type
                          ? "bg-blue-600 text-white shadow-md"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {type === "circle"
                        ? "Cercle"
                        : type === "rectangle"
                          ? "Rectangle"
                          : type === "triangle"
                            ? "Triangle"
                            : "Polygone"}
                    </button>
                  ),
                )}
              </div>
            </div>

            {shapeType === "circle" && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">
                  Rayon: {radius}px
                </label>
                <input
                  type="range"
                  min="30"
                  max="200"
                  value={radius}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRadius(parseInt(e.target.value))
                  }
                  className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            )}

            {(shapeType === "rectangle" || shapeType === "triangle") && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Largeur: {width}px
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="250"
                    value={width}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setWidth(parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Hauteur: {height}px
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="250"
                    value={height}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setHeight(parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
              </>
            )}

            {shapeType === "polygon" && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Rayon: {radius}px
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    value={radius}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setRadius(parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Sides: {sides}
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={sides}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setSides(parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>
              </>
            )}

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFormulas}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setShowFormulas(e.target.checked)
                  }
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-slate-700">Show Formulas</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={animate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setAnimate(e.target.checked)
                  }
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-slate-700">Animate Rotation</span>
              </label>
            </div>
          </div>
        </div>

        <AIChat
          topic="Geometry"
          context="Exploring 2D geometric shapes and their properties."
          getParams={() => ({
            shape: shapeType,
            area: props.area.toFixed(2),
            perimeter: props.perimeter.toFixed(2),
            dimensions:
              shapeType === "circle"
                ? { radius }
                : shapeType === "polygon"
                  ? { radius, sides }
                  : { width, height },
          })}
        />
      </div>
    </SimulationLayout>
  );
};
