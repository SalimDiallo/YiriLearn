import React from 'react';
import { NavLink } from 'react-router-dom';
import { Subject, Simulation } from '../types';
import { ChevronLeft, Atom, FlaskConical, Activity } from 'lucide-react';

interface SidebarProps {
  subject: Subject;
}

export const Sidebar: React.FC<SidebarProps> = ({ subject }) => {
  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0 border-r border-slate-800 shadow-xl z-20">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-${subject.color}-500/10 text-${subject.color}-400`}>
          {React.createElement(subject.icon, { size: 24 })}
        </div>
        <div>
          <h2 className="text-white font-bold text-lg tracking-tight capitalize">{subject.name}</h2>
          <p className="text-xs text-slate-500 font-medium">Bibliothèque de modules</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {subject.simulations.map((sim: Simulation) => (
          <NavLink
            key={sim.id}
            to={`/subject/${subject.id}/${sim.id}`}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
              ${isActive
                ? `bg-gradient-to-r from-${subject.color}-600 to-${subject.color}-700 text-white shadow-lg`
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'}
            `}
          >
            {({ isActive }) => (
              <>
                <Activity size={18} className={isActive ? 'animate-pulse' : ''} />
                <span className="font-medium text-sm">{sim.title}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <NavLink
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ChevronLeft size={16} />
          Retour aux matières
        </NavLink>
      </div>
    </aside>
  );
};