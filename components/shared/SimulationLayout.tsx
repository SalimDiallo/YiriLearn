import React, { useState } from 'react';
import { BookOpen, Play, ChevronRight } from 'lucide-react';

interface SimulationLayoutProps {
  title: string;
  description: string;
  theoryContent: React.ReactNode;
  children: React.ReactNode;
}

export const SimulationLayout: React.FC<SimulationLayoutProps> = ({ 
  title, 
  description, 
  theoryContent, 
  children 
}) => {
  const [activeTab, setActiveTab] = useState<'sim' | 'theory'>('sim');

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header épuré */}
      <header className="bg-white border-b border-slate-200/60 px-6 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              {description}
            </p>
          </div>
          
          {/* Tabs minimalistes */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <TabButton
              active={activeTab === 'sim'}
              onClick={() => setActiveTab('sim')}
              icon={<Play size={14} />}
              label="Simulation"
            />
            <TabButton
              active={activeTab === 'theory'}
              onClick={() => setActiveTab('theory')}
              icon={<BookOpen size={14} />}
              label="Théorie"
            />
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'sim' ? (
          <div className="h-full overflow-y-auto">
            {children}
          </div>
        ) : (
          <div className="h-full overflow-y-auto bg-white">
            <div className="max-w-3xl mx-auto px-6 py-10">
              <TheoryWrapper>
                {theoryContent}
              </TheoryWrapper>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// Tab button component
interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium
      transition-all duration-200
      ${active 
        ? 'bg-white text-slate-900 shadow-sm' 
        : 'text-slate-500 hover:text-slate-700'
      }
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// Wrapper pour le contenu théorique avec styles
const TheoryWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="
    prose prose-slate prose-sm max-w-none
    prose-headings:font-semibold
    prose-headings:tracking-tight
    prose-h2:text-xl
    prose-h2:text-slate-900
    prose-h2:border-b
    prose-h2:border-slate-100
    prose-h2:pb-3
    prose-h2:mb-4
    prose-h3:text-base
    prose-h3:text-slate-800
    prose-p:text-slate-600
    prose-p:leading-relaxed
    prose-li:text-slate-600
    prose-strong:text-slate-900
    prose-strong:font-semibold
    [&_pre]:bg-slate-900
    [&_pre]:rounded-xl
    [&_code]:text-slate-900
    [&_code]:bg-slate-100
    [&_code]:px-1.5
    [&_code]:py-0.5
    [&_code]:rounded
    [&_code]:text-sm
    [&_code]:font-mono
  ">
    {children}
  </div>
);

// Export un composant pour les équations
export const Equation: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="my-6 p-6 bg-slate-50 border border-slate-200 rounded-xl">
    <div className="text-center font-mono text-lg text-slate-800">
      {children}
    </div>
  </div>
);

// Card pour les informations théoriques
export const InfoCard: React.FC<{ 
  title: string; 
  children: React.ReactNode;
  variant?: 'default' | 'tip' | 'warning';
}> = ({ title, children, variant = 'default' }) => {
  const styles = {
    default: 'bg-slate-50 border-slate-200',
    tip: 'bg-emerald-50 border-emerald-200',
    warning: 'bg-amber-50 border-amber-200'
  };

  return (
    <div className={`p-4 rounded-xl border ${styles[variant]}`}>
      <h4 className="font-semibold text-slate-900 mb-2">{title}</h4>
      <div className="text-sm text-slate-600">{children}</div>
    </div>
  );
};
