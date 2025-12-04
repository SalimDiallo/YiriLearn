import React from 'react';
import { Play, Pause, RefreshCw } from 'lucide-react';

export const ControlPanel = ({ title, children, onReset, isPlaying, setIsPlaying }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
    <div className="flex justify-between items-center border-b border-slate-100 pb-4">
      <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
      <div className="flex gap-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-2 rounded-lg transition-colors ${isPlaying ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          onClick={onReset}
          className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
        >
          <RefreshCw size={20} />
        </button>
      </div>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

export const Slider = ({ label, value, min, max, step, onChange, unit }: any) => (
  <div>
    <div className="flex justify-between mb-1">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <span className="text-sm text-slate-500 font-mono">{value} {unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step || (max - min) / 100}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
    />
  </div>
);
