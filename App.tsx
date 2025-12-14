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
    name: 'Physique',
    description: 'Explorez les lois du mouvement, de l\'énergie et des forces.',
    icon: Atom,
    color: 'blue',
    simulations: [
      { id: 'projectile', title: 'Mouvement de projectile', description: 'Lancez des objets et étudiez les trajectoires paraboliques.', component: ProjectileMotion },
      { id: 'pendulum', title: 'Pendule simple', description: 'Analysez la période, la fréquence et le mouvement harmonique.', component: Pendulum },
      { id: 'spring', title: 'Système masse-ressort', description: 'Visualisez la loi de Hooke et les oscillations.', component: SpringMass },
      { id: 'waves', title: 'Interférence des ondes', description: 'Observez les interférences constructives et destructives.', component: WaveInterference },
    ]
  },
  [SubjectType.CHEMISTRY]: {
    id: SubjectType.CHEMISTRY,
    name: 'Chimie',
    description: 'Étudiez la matière, les réactions et les structures moléculaires.',
    icon: FlaskConical,
    color: 'emerald',
    simulations: [
      { id: 'idealgas', title: 'Loi des gaz parfaits', description: 'Découvrez comment pression, volume et température interagissent.', component: IdealGas },
      { id: 'atom', title: 'Constructeur d\'atomes', description: 'Construisez des atomes avec protons, neutrons et électrons.', component: AtomBuilder },
      { id: 'phscale', title: 'Échelle de pH', description: 'Comprenez l\'acidité et la basicité des liquides courants.', component: PhScale },
      { id: 'reaction', title: 'Vitesse de réaction', description: 'Visualisez la théorie des collisions et la cinétique.', component: ReactionRate },
    ]
  },
  [SubjectType.MATHEMATICS]: {
    id: SubjectType.MATHEMATICS,
    name: 'Mathématiques',
    description: 'Découvrez les motifs, les fonctions et la beauté mathématique.',
    icon: Calculator,
    color: 'purple',
    simulations: [
      { id: 'functions', title: 'Grapheur de fonctions', description: 'Visualisez des fonctions et explorez les opérations de calcul.', component: FunctionGrapher },
      { id: 'geometry', title: 'Explorateur de géométrie', description: 'Calculez les aires et périmètres des formes géométriques.', component: GeometryExplorer },
      { id: 'probability', title: 'Simulateur de probabilités', description: 'Lancez des expériences pour découvrir les lois de probabilité.', component: ProbabilitySimulator },
      { id: 'fractals', title: 'Explorateur de fractales', description: 'Explorez la beauté infinie des fractales mathématiques.', component: FractalExplorer },
      { id: 'matrix', title: 'Transformations matricielles', description: 'Visualisez les transformations linéaires avec des matrices.', component: MatrixTransformations },
      { id: 'numbertheory', title: 'Théorie des nombres', description: 'Explorez les nombres premiers, Fibonacci, diviseurs et PGCD.', component: NumberTheory },
      { id: 'vectorfields', title: 'Champs vectoriels', description: 'Visualisez les champs vectoriels 2D et les flux.', component: VectorFields },
      { id: 'parametric', title: 'Courbes paramétriques', description: 'Créez de belles courbes avec des équations paramétriques.', component: ParametricCurves },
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
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SciSim <span className="text-slate-400 font-normal">Labo</span></h1>
          </div>
          <a href="#" className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">À propos</a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Maîtrisez les sciences par la <span className="text-indigo-600">simulation</span></h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Choisissez une matière pour plonger dans des expériences interactives. Visualisez des concepts complexes et apprenez en pratiquant avec nos modules assistés par IA.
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
                  Entrer au laboratoire <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-500 text-sm">
        <p>&copy; 2024 SciSim Interactif. Conçu pour l'éducation.</p>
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
          <Link to="/" className="font-bold text-slate-900">SciSim Labo</Link>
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
