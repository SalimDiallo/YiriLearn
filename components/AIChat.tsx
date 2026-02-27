import React, { useState } from "react";
import { Sparkles, MessageSquare, X, ChevronRight } from "lucide-react";
import { getExplanation } from "../services/geminiService";

interface AIChatProps {
  topic: string;
  context: string;
  getParams: () => Record<string, any>;
}

export const AIChat: React.FC<AIChatProps> = ({
  topic,
  context,
  getParams,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const handleAskAI = async () => {
    setLoading(true);
    setResponse(null);
    setIsOpen(true);

    const params = getParams();
    const result = await getExplanation(topic, params, context);

    setResponse(result);
    setLoading(false);
  };

  if (!isOpen && !loading) {
    return (
      <button
        onClick={handleAskAI}
        className="fixed bottom-6 right-6 flex items-center gap-2 `bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 z-50 font-medium"
      >
        <Sparkles size={20} className="animate-pulse" />
        Demander au Tuteur IA
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden flex flex-col animate-in slide-in-from-bottom-4 duration-300">
      <div className="`bg-gradient-to-r from-violet-600 to-indigo-600 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Sparkles size={18} />
          <h3 className="font-semibold">Tuteur Scientifique IA</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-white/20 p-1 rounded-full transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-5 `max-h-[400px] overflow-y-auto bg-slate-50 `min-h-[150px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-3 py-4">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 animate-pulse">
              Analyse des données de simulation...
            </p>
          </div>
        ) : (
          <div className="prose prose-sm prose-slate">
            <p className="text-slate-800 leading-relaxed">{response}</p>
          </div>
        )}
      </div>

      {!loading && (
        <div className="p-3 bg-white border-t border-slate-100 flex justify-end">
          <button
            onClick={handleAskAI}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Actualiser l'explication <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
