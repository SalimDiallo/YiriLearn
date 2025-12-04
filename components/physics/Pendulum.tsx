import React, { useState, useEffect, useRef } from 'react';

export const Pendulum: React.FC = () => {
  const [length, setLength] = useState(2);
  const [startAngle, setStartAngle] = useState(30);
  const [mass, setMass] = useState(1);
  const [gravity, setGravity] = useState(9.8);
  const [damping, setDamping] = useState(0.05);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [showTrajectory, setShowTrajectory] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [activeTab, setActiveTab] = useState('simulation');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  const trajectoryRef = useRef<{x: number, y: number}[]>([]);
  const lastTimeRef = useRef(0);
  
  // Calculs physiques
  const theta0 = (startAngle * Math.PI) / 180;
  const omega0 = Math.sqrt(gravity / length);
  const period = 2 * Math.PI / omega0;
  const frequency = 1 / period;
  
  const getTheta = (t: number) => {
    const dampingFactor = Math.exp(-damping * t);
    return theta0 * Math.cos(omega0 * t) * dampingFactor;
  };
  
  const getThetaDot = (t: number) => {
    const dampingFactor = Math.exp(-damping * t);
    return -theta0 * (omega0 * Math.sin(omega0 * t) + damping * Math.cos(omega0 * t)) * dampingFactor;
  };
  
  const getEnergy = (t: number) => {
    const theta = getTheta(t);
    const thetaDot = getThetaDot(t);
    const height = length * (1 - Math.cos(theta));
    const potentialEnergy = mass * gravity * height;
    const velocity = length * thetaDot;
    const kineticEnergy = 0.5 * mass * velocity * velocity;
    const totalEnergy = potentialEnergy + kineticEnergy;
    return { potential: potentialEnergy, kinetic: kineticEnergy, total: totalEnergy };
  };

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    if(!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const scale = 80;
    const originX = width / 2;
    const originY = 80;

    ctx.clearRect(0, 0, width, height);
    
    const theta = getTheta(t);
    const thetaDot = getThetaDot(t);
    const bobX = originX + length * scale * Math.sin(theta);
    const bobY = originY + length * scale * Math.cos(theta);
    
    // Trajectoire
    if(showTrajectory && isPlaying) {
      trajectoryRef.current.push({x: bobX, y: bobY});
      if(trajectoryRef.current.length > 150) trajectoryRef.current.shift();
      
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trajectoryRef.current.forEach((pt, i) => {
        if(i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }
    
    // Support
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(originX - 40, originY - 15, 80, 15);
    ctx.beginPath();
    ctx.arc(originX, originY - 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    
    // Fil
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Bob
    const bobRadius = 12 + (mass * 3);
    ctx.beginPath();
    ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
    const gradient = ctx.createRadialGradient(bobX - 5, bobY - 5, 0, bobX, bobY, bobRadius);
    gradient.addColorStop(0, '#ef4444');
    gradient.addColorStop(1, '#b91c1c');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Vecteurs
    if(showVectors) {
      const velocity = length * thetaDot;
      const velX = -velocity * Math.cos(theta) * scale * 0.5;
      const velY = velocity * Math.sin(theta) * scale * 0.5;
      
      // Vecteur vitesse (bleu)
      ctx.beginPath();
      ctx.moveTo(bobX, bobY);
      ctx.lineTo(bobX + velX, bobY + velY);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Flèche
      const angle = Math.atan2(velY, velX);
      ctx.beginPath();
      ctx.moveTo(bobX + velX, bobY + velY);
      ctx.lineTo(
        bobX + velX - 10 * Math.cos(angle - Math.PI / 6),
        bobY + velY - 10 * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(bobX + velX, bobY + velY);
      ctx.lineTo(
        bobX + velX - 10 * Math.cos(angle + Math.PI / 6),
        bobY + velY - 10 * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
      
      // Force de gravité (rouge)
      const forceY = mass * gravity * 2;
      ctx.beginPath();
      ctx.moveTo(bobX, bobY);
      ctx.lineTo(bobX, bobY + forceY);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(bobX, bobY + forceY);
      ctx.lineTo(bobX - 5, bobY + forceY - 10);
      ctx.moveTo(bobX, bobY + forceY);
      ctx.lineTo(bobX + 5, bobY + forceY - 10);
      ctx.stroke();
      
      // Légende
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('v', bobX + velX + 10, bobY + velY - 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillText('F', bobX + 10, bobY + forceY);
    }
    
    // Angle
    ctx.beginPath();
    ctx.arc(originX, originY, 30, Math.PI / 2, Math.PI / 2 + theta, theta < 0);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`θ = ${(theta * 180 / Math.PI).toFixed(1)}°`, originX + 40, originY + 30);
  };

  const animate = () => {
    const dt = 0.03;
    setTime(prev => {
       const newTime = prev + dt;
       draw(newTime);
       return newTime;
    });
    if(isPlaying) requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if(isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if(requestRef.current) cancelAnimationFrame(requestRef.current);
      draw(time);
    }
    return () => {
      if(requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  useEffect(() => {
    trajectoryRef.current = [];
    draw(time);
  }, [length, startAngle, mass, gravity, damping, showVectors, showTrajectory]);

  const handleReset = () => {
    setTime(0);
    setIsPlaying(false);
    trajectoryRef.current = [];
    draw(0);
  };

  const energy = getEnergy(time);
  const currentAngle = getTheta(time) * 180 / Math.PI;
  const currentVelocity = length * getThetaDot(time);

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Étude Complète du Pendule Simple</h1>
          <p className="text-slate-600">Analyse physique et mathématique approfondie</p>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'simulation' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Simulation
          </button>
          <button
            onClick={() => setActiveTab('theory')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'theory' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Théorie
          </button>
          <button
            onClick={() => setActiveTab('equations')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'equations' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Équations
          </button>
          <button
            onClick={() => setActiveTab('energy')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'energy' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Énergie
          </button>
        </div>

        {activeTab === 'simulation' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[500px] flex items-center justify-center">
                <canvas ref={canvasRef} width={600} height={500} className="w-full h-full object-contain" />
              </div>

              {/* Infos dynamiques sous le dessin */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center">
                  <div className="font-mono text-2xl text-blue-800 mb-2">{currentAngle.toFixed(2)}°</div>
                  <div className="text-slate-500 text-xs">Angle instantané</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center">
                  <div className="font-mono text-2xl text-blue-800 mb-2">{currentVelocity.toFixed(2)}&nbsp;m/s</div>
                  <div className="text-slate-500 text-xs">Vitesse instantanée</div>
                </div>
              </div>

              {/* Évolution énergie */}
              <div className="mt-6 bg-white rounded-xl border border-slate-200 p-4">
                <h4 className="font-semibold text-slate-700 mb-2">Énergie (Joules)</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col items-center">
                    <span className="font-mono text-green-600 text-lg">{energy.potential.toFixed(2)}</span>
                    <span className="text-xs text-slate-500">Potentielle</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="font-mono text-blue-600 text-lg">{energy.kinetic.toFixed(2)}</span>
                    <span className="text-xs text-slate-500">Cinétique</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="font-mono text-purple-600 text-lg">{energy.total.toFixed(2)}</span>
                    <span className="text-xs text-slate-500">Totale</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow border border-slate-200 p-6 flex flex-col gap-4">
                <h3 className="font-semibold text-lg mb-2 text-slate-800">Contrôles</h3>
                <div>
                  <label className="block mb-1 text-sm font-medium text-slate-700">
                    Longueur du fil: {length} m
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="4"
                    step="0.01"
                    value={length}
                    onChange={(e) => setLength(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-slate-700">
                    Angle initial: {startAngle}°
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    step="1"
                    value={startAngle}
                    onChange={(e) => setStartAngle(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-slate-700">
                    Masse du bob: {mass} kg
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="5"
                    step="0.1"
                    value={mass}
                    onChange={(e) => setMass(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-slate-700">
                    Gravité: {gravity} m/s²
                  </label>
                  <input
                    type="range"
                    min="1.6"
                    max="20"
                    step="0.1"
                    value={gravity}
                    onChange={(e) => setGravity(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-slate-700">
                    Amortissement (γ): {damping.toFixed(3)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="0.3"
                    step="0.01"
                    value={damping}
                    onChange={(e) => setDamping(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="pt-4 space-y-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                  >
                    {isPlaying ? '⏸ Pause' : '▶ Démarrer'}
                  </button>
                  <button
                    onClick={handleReset}
                    className="w-full bg-slate-600 hover:bg-slate-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                  >
                    ↺ Réinitialiser
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200">
                  <h4 className="font-semibold text-slate-800 mb-3">Caractéristiques</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Période (T):</span>
                      <span className="font-medium">{period.toFixed(3)} s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Fréquence (f):</span>
                      <span className="font-medium">{frequency.toFixed(3)} Hz</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Pulsation (ω₀):</span>
                      <span className="font-medium">{omega0.toFixed(3)} rad/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Énergie totale:</span>
                      <span className="font-medium">{energy.total.toFixed(2)} J</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'theory' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Théorie du Pendule Simple</h2>
            
            <div className="prose max-w-none">
              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">1. Description</h3>
              <p className="text-slate-700 leading-relaxed">
                Un pendule simple est constitué d'une masse ponctuelle <strong>m</strong> suspendue à un fil inextensible 
                de longueur <strong>L</strong>, fixé à un point d'appui. Le système oscille sous l'effet de la gravité.
              </p>

              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">2. Hypothèses</h3>
              <ul className="list-disc pl-6 text-slate-700 space-y-2">
                <li>La masse est ponctuelle (dimensions négligeables)</li>
                <li>Le fil est inextensible et sans masse</li>
                <li>Oscillations dans un plan vertical</li>
                <li>Frottements négligeables (ou amortissement faible)</li>
                <li>Petites oscillations: sin(θ) ≈ θ (approximation linéaire)</li>
              </ul>

              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">3. Forces en Présence</h3>
              <ul className="list-disc pl-6 text-slate-700 space-y-2">
                <li><strong>Poids:</strong> P = mg (vertical, vers le bas)</li>
                <li><strong>Tension du fil:</strong> T (le long du fil, vers le haut)</li>
                <li><strong>Force de rappel:</strong> F = -mg sin(θ) (tangentielle)</li>
              </ul>

              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">4. Période d'Oscillation</h3>
              <p className="text-slate-700 leading-relaxed">
                Pour les petites amplitudes, la période est indépendante de la masse et de l'amplitude:
              </p>
              <div className="bg-blue-50 border-l-4 border-blue-600 p-6 my-4">
                <p className="text-2xl font-mono text-center text-slate-800">
                  T = 2π √(L/g)
                </p>
              </div>

              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">5. Propriétés Remarquables</h3>
              <ul className="list-disc pl-6 text-slate-700 space-y-2">
                <li><strong>Isochronisme:</strong> La période ne dépend pas de l'amplitude (petites oscillations)</li>
                <li><strong>Indépendance de la masse:</strong> Tous les pendules de même longueur ont la même période</li>
                <li><strong>Influence de g:</strong> La période diminue quand g augmente</li>
              </ul>

              <h3 className="text-2xl font-semibold text-slate-800 mt-6 mb-4">6. Applications</h3>
              <ul className="list-disc pl-6 text-slate-700 space-y-2">
                <li>Horloges mécaniques (pendule de Galilée)</li>
                <li>Mesure de l'accélération de la pesanteur</li>
                <li>Détection des séismes (sismographes)</li>
                <li>Étude des oscillations harmoniques</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'equations' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Équations du Mouvement</h2>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">1. Équation Différentielle</h3>
                <p className="text-slate-700 mb-4">L'application du principe fondamental de la dynamique donne:</p>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center">
                  d²θ/dt² + (g/L) sin(θ) = 0
                </div>
                <p className="text-slate-600 mt-4 text-sm">Équation non-linéaire pour les grandes amplitudes</p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">2. Approximation des Petits Angles</h3>
                <p className="text-slate-700 mb-4">Pour θ ≪ 1 rad, sin(θ) ≈ θ:</p>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center">
                  d²θ/dt² + ω₀² θ = 0
                </div>
                <p className="text-slate-600 mt-4 text-sm">où ω₀ = √(g/L) est la pulsation propre</p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">3. Solution Générale</h3>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center">
                  θ(t) = θ₀ cos(ω₀t + φ)
                </div>
                <p className="text-slate-600 mt-4 text-sm">où θ₀ est l'amplitude et φ la phase initiale</p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">4. Vitesse Angulaire</h3>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center">
                  dθ/dt = -θ₀ ω₀ sin(ω₀t + φ)
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">5. Avec Amortissement</h3>
                <p className="text-slate-700 mb-4">En présence de frottements (coefficient γ):</p>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center mb-4">
                  d²θ/dt² + 2γ dθ/dt + ω₀² θ = 0
                </div>
                <p className="text-slate-700 mb-4">Solution pour amortissement faible (γ &lt; ω₀):</p>
                <div className="bg-slate-100 p-6 rounded-lg font-mono text-lg text-center">
                  θ(t) = θ₀ e^(-γt) cos(ω't + φ)
                </div>
                <p className="text-slate-600 mt-4 text-sm">où ω' = √(ω₀² - γ²) est la pseudo-pulsation</p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">6. Relations Importantes</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-800 mb-2">Période</p>
                    <p className="font-mono">T = 2π/ω₀ = 2π√(L/g)</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-800 mb-2">Fréquence</p>
                    <p className="font-mono">f = 1/T = (1/2π)√(g/L)</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-800 mb-2">Pulsation</p>
                    <p className="font-mono">ω₀ = 2πf = √(g/L)</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-800 mb-2">Vitesse max</p>
                    <p className="font-mono">v_max = Lθ₀ω₀</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'energy' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Conservation de l'Énergie</h2>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">1. Énergie Potentielle</h3>
                <p className="text-slate-700 mb-4">
                  Référence à la position d'équilibre (θ = 0):
                </p>
                <div className="bg-green-50 p-6 rounded-lg font-mono text-lg text-center mb-4">
                  E_p = mgh = mgL(1 - cos θ)
                </div>
                <p className="text-slate-600 text-sm">
                  Pour petits angles: E_p ≈ (1/2)mgLθ²
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">2. Énergie Cinétique</h3>
                <p className="text-slate-700 mb-4">
                  La vitesse du bob est v = L(dθ/dt):
                </p>
                <div className="bg-blue-50 p-6 rounded-lg font-mono text-lg text-center mb-4">
                  E_c = (1/2)mv² = (1/2)mL²(dθ/dt)²
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">3. Énergie Mécanique Totale</h3>
                <p className="text-slate-700 mb-4">
                  Sans frottements, l'énergie mécanique se conserve:
                </p>
                <div className="bg-purple-50 p-6 rounded-lg font-mono text-lg text-center mb-4">
                  E_m = E_c + E_p = constante
                </div>
                <p className="text-slate-700 mb-4">
                  Lorsque l’amortissement est présent, l’énergie totale diminue graduellement au fil du temps à cause des pertes dues aux frottements.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">4. Visualisation de l'énergie</h3>
                <p className="text-slate-700 mb-4">
                  Le graphique sous la simulation illustre l'évolution de l’énergie potentielle, cinétique et totale au cours du temps pour le pendule.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}