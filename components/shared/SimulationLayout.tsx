import React, { useState } from 'react';
import { BookOpen, Activity } from 'lucide-react';

interface SimulationLayoutProps {
  title: string;
  description: string;
  theoryContent: React.ReactNode;
  children: React.ReactNode;
}

export const SimulationLayout: React.FC<SimulationLayoutProps> = ({ title, description, theoryContent, children }) => {
  const [activeTab, setActiveTab] = useState<'sim' | 'theory'>('sim');

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 mt-1 max-w-2xl">{description}</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg self-start">
           <button
             onClick={() => setActiveTab('sim')}
             className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'sim' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <Activity size={16} /> Simulation
           </button>
           <button
             onClick={() => setActiveTab('theory')}
             className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'theory' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <BookOpen size={16} /> Theory
           </button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
        {activeTab === 'sim' ? (
          <div className="h-full overflow-y-auto p-1">
             {children}
          </div>
        ) : (
          <div className="h-full p-8 overflow-y-auto bg-slate-50/50">
            <div className="prose prose-slate max-w-4xl mx-auto">
              {theoryContent}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
