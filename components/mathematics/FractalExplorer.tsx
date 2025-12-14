import React, { useState, useRef, useEffect } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

export const FractalExplorer: React.FC = () => {
  const [fractalType, setFractalType] = useState<'mandelbrot' | 'julia' | 'sierpinski' | 'koch'>('mandelbrot');
  const [iterations, setIterations] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [colorScheme, setColorScheme] = useState<'rainbow' | 'fire' | 'ocean' | 'monochrome'>('rainbow');
  const [isGenerating, setIsGenerating] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getColor = (iteration: number, maxIterations: number) => {
    if (iteration === maxIterations) return [0, 0, 0];

    const ratio = iteration / maxIterations;

    switch (colorScheme) {
      case 'rainbow':
        return [
          Math.floor(Math.sin(ratio * Math.PI * 2) * 127 + 128),
          Math.floor(Math.sin(ratio * Math.PI * 2 + 2) * 127 + 128),
          Math.floor(Math.sin(ratio * Math.PI * 2 + 4) * 127 + 128)
        ];
      case 'fire':
        return [
          Math.floor(ratio * 255),
          Math.floor(ratio * ratio * 200),
          Math.floor(ratio * ratio * ratio * 100)
        ];
      case 'ocean':
        return [
          Math.floor(ratio * 100),
          Math.floor(ratio * 200),
          Math.floor(ratio * 255)
        ];
      case 'monochrome':
        const gray = Math.floor(ratio * 255);
        return [gray, gray, gray];
      default:
        return [255, 255, 255];
    }
  };

  const generateMandelbrot = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.createImageData(width, height);

    for (let px = 0; px < width; px++) {
      for (let py = 0; py < height; py++) {
        const x0 = ((px - width / 2) / (0.5 * zoom * width)) + offsetX;
        const y0 = ((py - height / 2) / (0.5 * zoom * height)) + offsetY;

        let x = 0, y = 0;
        let iteration = 0;

        while (x * x + y * y <= 4 && iteration < iterations) {
          const xtemp = x * x - y * y + x0;
          y = 2 * x * y + y0;
          x = xtemp;
          iteration++;
        }

        const [r, g, b] = getColor(iteration, iterations);
        const pixelIndex = (py * width + px) * 4;
        imageData.data[pixelIndex] = r;
        imageData.data[pixelIndex + 1] = g;
        imageData.data[pixelIndex + 2] = b;
        imageData.data[pixelIndex + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const generateJulia = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.createImageData(width, height);
    const cRe = -0.7 + offsetX;
    const cIm = 0.27015 + offsetY;

    for (let px = 0; px < width; px++) {
      for (let py = 0; py < height; py++) {
        let x = ((px - width / 2) / (0.5 * zoom * width));
        let y = ((py - height / 2) / (0.5 * zoom * height));

        let iteration = 0;

        while (x * x + y * y <= 4 && iteration < iterations) {
          const xtemp = x * x - y * y + cRe;
          y = 2 * x * y + cIm;
          x = xtemp;
          iteration++;
        }

        const [r, g, b] = getColor(iteration, iterations);
        const pixelIndex = (py * width + px) * 4;
        imageData.data[pixelIndex] = r;
        imageData.data[pixelIndex + 1] = g;
        imageData.data[pixelIndex + 2] = b;
        imageData.data[pixelIndex + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const generateSierpinski = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, width, height);

    const drawTriangle = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, depth: number) => {
      if (depth === 0) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();

        const [r, g, b] = getColor(depth, iterations);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fill();
        return;
      }

      const midX1 = (x1 + x2) / 2;
      const midY1 = (y1 + y2) / 2;
      const midX2 = (x2 + x3) / 2;
      const midY2 = (y2 + y3) / 2;
      const midX3 = (x3 + x1) / 2;
      const midY3 = (y3 + y1) / 2;

      drawTriangle(x1, y1, midX1, midY1, midX3, midY3, depth - 1);
      drawTriangle(midX1, midY1, x2, y2, midX2, midY2, depth - 1);
      drawTriangle(midX3, midY3, midX2, midY2, x3, y3, depth - 1);
    };

    const size = Math.min(width, height) * 0.8 * zoom;
    const centerX = width / 2 + offsetX * 50;
    const centerY = height / 2 + offsetY * 50;

    const x1 = centerX;
    const y1 = centerY - size / Math.sqrt(3);
    const x2 = centerX - size / 2;
    const y2 = centerY + size / (2 * Math.sqrt(3));
    const x3 = centerX + size / 2;
    const y3 = centerY + size / (2 * Math.sqrt(3));

    const depth = Math.min(Math.floor(iterations / 10), 8);
    drawTriangle(x1, y1, x2, y2, x3, y3, depth);
  };

  const generateKoch = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    const drawKochSegment = (x1: number, y1: number, x2: number, y2: number, depth: number) => {
      if (depth === 0) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1;
        ctx.stroke();
        return;
      }

      const dx = x2 - x1;
      const dy = y2 - y1;

      const x3 = x1 + dx / 3;
      const y3 = y1 + dy / 3;

      const x5 = x1 + 2 * dx / 3;
      const y5 = y1 + 2 * dy / 3;

      const angle = Math.PI / 3;
      const x4 = x3 + (x5 - x3) * Math.cos(angle) - (y5 - y3) * Math.sin(angle);
      const y4 = y3 + (x5 - x3) * Math.sin(angle) + (y5 - y3) * Math.cos(angle);

      drawKochSegment(x1, y1, x3, y3, depth - 1);
      drawKochSegment(x3, y3, x4, y4, depth - 1);
      drawKochSegment(x4, y4, x5, y5, depth - 1);
      drawKochSegment(x5, y5, x2, y2, depth - 1);
    };

    const size = Math.min(width, height) * 0.6 * zoom;
    const centerX = width / 2 + offsetX * 50;
    const centerY = height / 2 + offsetY * 50;

    const depth = Math.min(Math.floor(iterations / 15), 6);

    // Draw Koch snowflake (three sides)
    const x1 = centerX - size / 2;
    const y1 = centerY + size / (2 * Math.sqrt(3));
    const x2 = centerX + size / 2;
    const y2 = y1;
    const x3 = centerX;
    const y3 = centerY - size / Math.sqrt(3);

    drawKochSegment(x1, y1, x2, y2, depth);
    drawKochSegment(x2, y2, x3, y3, depth);
    drawKochSegment(x3, y3, x1, y1, depth);
  };

  const generate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsGenerating(true);

    setTimeout(() => {
      switch (fractalType) {
        case 'mandelbrot':
          generateMandelbrot(ctx, canvas.width, canvas.height);
          break;
        case 'julia':
          generateJulia(ctx, canvas.width, canvas.height);
          break;
        case 'sierpinski':
          generateSierpinski(ctx, canvas.width, canvas.height);
          break;
        case 'koch':
          generateKoch(ctx, canvas.width, canvas.height);
          break;
      }
      setIsGenerating(false);
    }, 50);
  };

  useEffect(() => {
    generate();
  }, [fractalType, iterations, zoom, offsetX, offsetY, colorScheme]);

  const TheoryContent = (
    <div>
      <h2>Géométrie Fractale</h2>
      <p>Les fractales sont des motifs infiniment complexes qui présentent une auto-similarité à différentes échelles.</p>

      <h3>Types de Fractales</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Ensemble de Mandelbrot :</strong> Points c où z(n+1) = z(n)² + c reste borné</li>
        <li><strong>Ensemble de Julia :</strong> Similaire à Mandelbrot mais avec une constante complexe fixe</li>
        <li><strong>Triangle de Sierpiński :</strong> Fractale géométrique récursive formée par subdivision de triangles</li>
        <li><strong>Flocon de Koch :</strong> Courbe de périmètre infini enfermant une aire finie</li>
      </ul>

      <h3>Propriétés des Fractales</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Auto-similarité :</strong> Le motif se répète à chaque échelle</li>
        <li><strong>Détail infini :</strong> Le zoom révèle toujours plus de complexité</li>
        <li><strong>Dimension fractionnaire :</strong> Entre les dimensions entières (ex: 1.26 pour Sierpiński)</li>
      </ul>

      <div className="my-4 p-4 bg-purple-50 border-l-4 border-purple-500 text-purple-900 rounded">
        <strong>Fait étonnant :</strong> Les fractales apparaissent naturellement dans les côtes, montagnes, arbres et nuages !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Explorateur de Fractales"
      description="Découvrez la beauté infinie des fractales mathématiques."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
            <canvas ref={canvasRef} width={600} height={500} className="w-full h-full" />
            {isGenerating && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="bg-white px-4 py-2 rounded-lg shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium text-slate-700">Génération en cours...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de Fractale</label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'mandelbrot' as const, label: 'Mandelbrot' },
                  { id: 'julia' as const, label: 'Julia' },
                  { id: 'sierpinski' as const, label: 'Sierpiński' },
                  { id: 'koch' as const, label: 'Koch' }
                ]).map(type => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setFractalType(type.id);
                      setZoom(1);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${fractalType === type.id
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {(fractalType === 'mandelbrot' || fractalType === 'julia') && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Itérations : {iterations}</label>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="10"
                    value={iterations}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIterations(parseInt(e.target.value))}
                    className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Zoom : {zoom.toFixed(1)}×</label>
                  <input
                    type="range"
                    min="0.1"
                    max="10"
                    step="0.1"
                    value={zoom}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setZoom(parseFloat(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Palette de Couleurs</label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'rainbow' as const, label: 'Arc-en-ciel' },
                      { id: 'fire' as const, label: 'Feu' },
                      { id: 'ocean' as const, label: 'Océan' },
                      { id: 'monochrome' as const, label: 'Monochrome' }
                    ]).map(scheme => (
                      <button
                        key={scheme.id}
                        onClick={() => setColorScheme(scheme.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${colorScheme === scheme.id
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                      >
                        {scheme.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {(fractalType === 'sierpinski' || fractalType === 'koch') && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Profondeur de récursion : {iterations}</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={iterations}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIterations(parseInt(e.target.value))}
                  className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <p className="text-xs text-slate-500 mt-1">Valeurs élevées = plus de détails</p>
              </div>
            )}

            <button
              onClick={() => {
                setZoom(1);
                setOffsetX(0);
                setOffsetY(0);
                setIterations(50);
              }}
              className="w-full bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-200 transition-all"
            >
              Réinitialiser la Vue
            </button>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
            <h4 className="text-sm font-bold text-slate-800 mb-2">Infos Fractale</h4>
            <div className="space-y-1 text-xs text-slate-600">
              <p><strong>Type :</strong> {fractalType === 'mandelbrot' ? 'Mandelbrot' : fractalType === 'julia' ? 'Julia' : fractalType === 'sierpinski' ? 'Sierpiński' : 'Koch'}</p>
              <p><strong>Complexité :</strong> {iterations} {(fractalType === 'mandelbrot' || fractalType === 'julia') ? 'itérations' : 'profondeur'}</p>
              <p><strong>Niveau de Zoom :</strong> {zoom.toFixed(2)}×</p>
              {(fractalType === 'mandelbrot' || fractalType === 'julia') && (
                <p><strong>Couleur :</strong> {colorScheme === 'rainbow' ? 'Arc-en-ciel' : colorScheme === 'fire' ? 'Feu' : colorScheme === 'ocean' ? 'Océan' : 'Monochrome'}</p>
              )}
            </div>
          </div>
        </div>

        <AIChat
          topic="Géométrie Fractale"
          context="Exploration des fractales mathématiques et motifs auto-similaires."
          getParams={() => ({
            fractalType,
            iterations,
            zoom: fractalType === 'mandelbrot' || fractalType === 'julia' ? zoom : undefined,
            colorScheme: fractalType === 'mandelbrot' || fractalType === 'julia' ? colorScheme : undefined
          })}
        />
      </div>
    </SimulationLayout>
  );
};
