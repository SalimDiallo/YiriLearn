import React from 'react';
import { HashRouter, Routes, Route, Link, useParams, Navigate } from 'react-router-dom';
import { Atom, FlaskConical, ArrowRight, BookOpen, Calculator } from 'lucide-react';
import { SubjectType, Subject } from './types';
import { Sidebar } from './components/Sidebar';

// Physics Imports
import { ProjectileMotion } from './components/physics/ProjectileMotion';
import { Pendulum } from './components/physics/Pendulum';
import { SpringMass } from './components/physics/SpringMass';
import { WaveInterference } from './components/physics/WaveInterference';

// Chemistry Imports
import { IdealGas } from './components/chemistry/IdealGas';
import { AtomBuilder } from './components/chemistry/AtomBuilder';
import { PhScale } from './components/chemistry/PhScale';
import { ReactionRate } from './components/chemistry/ReactionRate';

// Mathematics Imports
import { FunctionGrapher } from './components/mathematics/FunctionGrapher';
import { GeometryExplorer } from './components/mathematics/GeometryExplorer';
import { ProbabilitySimulator } from './components/mathematics/ProbabilitySimulator';
import { FractalExplorer } from './components/mathematics/FractalExplorer';
import { MatrixTransformations } from './components/mathematics/MatrixTransformations';
import { NumberTheory } from './components/mathematics/NumberTheory';
import { VectorFields } from './components/mathematics/VectorFields';
import { ParametricCurves } from './components/mathematics/ParametricCurves';

// --- Data Configuration ---
const subjects: Record<string, Subject> = {
  [SubjectType.PHYSICS]: {
    id: SubjectType.PHYSICS,
    name: 'Physics',
    description: 'Explore the laws of motion, energy, and forces.',
    icon: Atom,
    color: 'blue',
    simulations: [
      { id: 'projectile', title: 'Projectile Motion', description: 'Launch objects and study parabolic trajectories.', component: ProjectileMotion },
      { id: 'pendulum', title: 'Simple Pendulum', description: 'Analyze period, frequency, and harmonic motion.', component: Pendulum },
      { id: 'spring', title: 'Mass-Spring System', description: 'Visualize Hookes Law and oscillation.', component: SpringMass },
      { id: 'waves', title: 'Wave Interference', description: 'Observe constructive and destructive interference.', component: WaveInterference },
    ]
  },
  [SubjectType.CHEMISTRY]: {
    id: SubjectType.CHEMISTRY,
    name: 'Chemistry',
    description: 'Investigate matter, reactions, and molecular structures.',
    icon: FlaskConical,
    color: 'emerald',
    simulations: [
      { id: 'idealgas', title: 'Ideal Gas Law', description: 'See how pressure, volume, and temperature interact.', component: IdealGas },
      { id: 'atom', title: 'Atom Builder', description: 'Construct atoms from protons, neutrons, and electrons.', component: AtomBuilder },
      { id: 'phscale', title: 'pH Scale', description: 'Understand acidity and basicity of everyday liquids.', component: PhScale },
      { id: 'reaction', title: 'Reaction Rates', description: 'Visualize collision theory and kinetics.', component: ReactionRate },
    ]
  },
  [SubjectType.MATHEMATICS]: {
    id: SubjectType.MATHEMATICS,
    name: 'Mathematics',
    description: 'Discover patterns, functions, and mathematical beauty.',
    icon: Calculator,
    color: 'purple',
    simulations: [
      { id: 'functions', title: 'Function Grapher', description: 'Visualize functions and explore calculus operations.', component: FunctionGrapher },
      { id: 'geometry', title: 'Geometry Explorer', description: 'Calculate areas and perimeters of geometric shapes.', component: GeometryExplorer },
      { id: 'probability', title: 'Probability Simulator', description: 'Run experiments to discover probability patterns.', component: ProbabilitySimulator },
      { id: 'fractals', title: 'Fractal Explorer', description: 'Explore the infinite beauty of mathematical fractals.', component: FractalExplorer },
      { id: 'matrix', title: 'Matrix Transformations', description: 'Visualize linear transformations with matrices.', component: MatrixTransformations },
      { id: 'numbertheory', title: 'Number Theory', description: 'Explore primes, Fibonacci, divisors, and GCD.', component: NumberTheory },
      { id: 'vectorfields', title: 'Vector Fields', description: 'Visualize 2D vector fields and flow patterns.', component: VectorFields },
      { id: 'parametric', title: 'Parametric Curves', description: 'Create beautiful curves with parametric equations.', component: ParametricCurves },
    ]
  }
};

// --- Page Components ---

const HomePage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
               <BookOpen className="text-white h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SciSim <span className="text-slate-400 font-normal">Lab</span></h1>
          </div>
          <a href="#" className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">About</a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Master Science through <span className="text-indigo-600">Simulation</span></h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Select a subject to dive into interactive experiments. Visualize complex concepts and learn by doing with our AI-assisted modules.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {Object.values(subjects).map((subject) => (
            <Link 
              key={subject.id} 
              to={`/subject/${subject.id}`}
              className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-200 p-8 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-${subject.color}-100 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110 opacity-50`}></div>
              
              <div className="relative z-10">
                <div className={`w-14 h-14 rounded-xl bg-${subject.color}-100 flex items-center justify-center text-${subject.color}-600 mb-6 group-hover:bg-${subject.color}-600 group-hover:text-white transition-colors duration-300`}>
                  {React.createElement(subject.icon, { size: 28 })}
                </div>
                
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{subject.name}</h3>
                <p className="text-slate-500 mb-6">{subject.description}</p>
                
                <div className="flex items-center text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  Enter Laboratory <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-500 text-sm">
        <p>&copy; 2024 SciSim Interactive. Built for education.</p>
      </footer>
    </div>
  );
};

const SubjectLayout = () => {
  const { subjectId, simId } = useParams();
  const subject = subjects[subjectId as string];

  if (!subject) return <Navigate to="/" />;
  
  // Default to first simulation if none selected
  if (!simId && subject.simulations.length > 0) {
    return <Navigate to={`/subject/${subjectId}/${subject.simulations[0].id}`} />;
  }

  const activeSimulation = subject.simulations.find(s => s.id === simId);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <div className="hidden md:block">
        <Sidebar subject={subject} />
      </div>
      
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center px-4 justify-between z-20">
             <Link to="/" className="font-bold text-slate-900">SciSim</Link>
             <span className="text-sm font-medium text-slate-500">{subject.name}</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
            <div className="max-w-7xl mx-auto h-full flex flex-col">
                 {activeSimulation && React.createElement(activeSimulation.component)}
            </div>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/subject/:subjectId" element={<SubjectLayout />} />
        <Route path="/subject/:subjectId/:simId" element={<SubjectLayout />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
