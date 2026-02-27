import React from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

interface ControlPanelProps {
  title: string;
  children: React.ReactNode;
  onReset: () => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  title,
  children,
  onReset,
  isPlaying,
  setIsPlaying,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
    {/* Header */}
    <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 tracking-wide uppercase">
          {title}
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`
              flex items-center justify-center w-9 h-9 rounded-xl
              transition-all duration-200 
              ${
                isPlaying
                  ? "bg-slate-900 text-white hover:bg-slate-800"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }
            `}
            aria-label={isPlaying ? "Pause" : "Démarrer"}
          >
            {isPlaying ? (
              <Pause size={16} />
            ) : (
              <Play size={16} className="ml-0.5" />
            )}
          </button>
          <button
            onClick={onReset}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-all duration-200"
            aria-label="Réinitialiser"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>

    {/* Content */}
    <div className="p-5 space-y-5">{children}</div>
  </div>
);

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  unit: string;
  hint?: string;
}

export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit,
  hint,
}) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-slate-600">{label}</label>
        <span className="text-sm font-mono text-slate-900 tabular-nums">
          {typeof value === "number"
            ? value.toFixed(step && step < 1 ? 2 : 0)
            : value}
          <span className="text-slate-400 ml-0.5">{unit}</span>
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step || (max - min) / 100}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="
            w-full h-1.5 rounded-full appearance-none cursor-pointer
            bg-slate-200
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-slate-900
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:duration-150
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:w-4
            [&::-moz-range-thumb]:h-4
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-slate-900
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:shadow-md
          "
          style={{
            background: `linear-gradient(to right, #1e293b ${percentage}%, #e2e8f0 ${percentage}%)`,
          }}
        />
      </div>

      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
};

// Composant pour afficher une métrique
interface MetricProps {
  label: string;
  value: string | number;
  unit?: string;
  accent?: "default" | "primary" | "success" | "warning";
}

export const Metric: React.FC<MetricProps> = ({
  label,
  value,
  unit,
  accent = "default",
}) => {
  const accentColors = {
    default: "text-slate-900",
    primary: "text-blue-600",
    success: "text-emerald-600",
    warning: "text-amber-600",
  };

  return (
    <div className="flex flex-col">
      <span className="text-xs text-slate-400 uppercase tracking-wide">
        {label}
      </span>
      <span
        className={`text-lg font-mono font-medium tabular-nums ${accentColors[accent]}`}
      >
        {value}
        {unit && <span className="text-slate-400 text-sm ml-0.5">{unit}</span>}
      </span>
    </div>
  );
};

// Toggle switch pour les options
interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between cursor-pointer group">
    <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
      {label}
    </span>
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`
        relative w-10 h-5 rounded-full transition-colors duration-200
        ${checked ? "bg-slate-900" : "bg-slate-200"}
      `}
    >
      <span
        className={`
          absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm
          transition-transform duration-200
          ${checked ? "translate-x-5" : "translate-x-0"}
        `}
      />
    </button>
  </label>
);

// Divider subtil
export const Divider: React.FC = () => (
  <div className="border-t border-slate-100 my-4" />
);

// Conteneur simple pour les contrôles
interface ControlsProps {
  children: React.ReactNode;
}

export const Controls: React.FC<ControlsProps> = ({ children }) => (
  <div className="space-y-4">{children}</div>
);
