import React from 'react';
import { NavLink } from 'react-router-dom';
import { Subject, Simulation } from '../types';
import { ChevronLeft, Circle } from 'lucide-react';

interface SidebarProps {
  subject: Subject;
}

export const Sidebar: React.FC<SidebarProps> = ({ subject }) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            {React.createElement(subject.icon, { size: 20 })}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 tracking-tight">
              {subject.name}
            </h2>
            <p className="text-xs text-slate-400">
              {subject.simulations.length} simulations
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {subject.simulations.map((sim: Simulation) => (
            <NavLink
              key={sim.id}
              to={`/subject/${subject.id}/${sim.id}`}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl
                transition-all duration-200 group
                ${isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <span className={`
                    w-1.5 h-1.5 rounded-full transition-colors
                    ${isActive ? 'bg-white' : 'bg-slate-300 group-hover:bg-slate-500'}
                  `} />
                  <span className="text-sm font-medium truncate">
                    {sim.title}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100">
        <NavLink
          to="/"
          className="
            flex items-center justify-center gap-2 
            w-full py-2.5 rounded-xl
            text-sm font-medium text-slate-500
            hover:bg-slate-50 hover:text-slate-900
            transition-all duration-200
          "
        >
          <ChevronLeft size={16} />
          <span>Retour</span>
        </NavLink>
      </div>
    </aside>
  );
};