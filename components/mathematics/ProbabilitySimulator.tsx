import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';
import { Dices, Coins } from 'lucide-react';

export const ProbabilitySimulator: React.FC = () => {
  const [experimentType, setExperimentType] = useState<'dice' | 'coin' | 'cards'>('dice');
  const [numTrials, setNumTrials] = useState(100);
  const [numDice, setNumDice] = useState(2);
  const [numCoins, setNumCoins] = useState(3);
  const [results, setResults] = useState<Record<string, number>>({});
  const [totalExperiments, setTotalExperiments] = useState(0);

  const runExperiment = () => {
    const newResults: Record<string, number> = {};

    for (let i = 0; i < numTrials; i++) {
      let outcome: string;

      switch (experimentType) {
        case 'dice':
          const sum = Array.from({ length: numDice }, () => Math.floor(Math.random() * 6) + 1)
            .reduce((a, b) => a + b, 0);
          outcome = sum.toString();
          break;

        case 'coin':
          const heads = Array.from({ length: numCoins }, () => Math.random() < 0.5 ? 1 : 0)
            .reduce((a, b) => a + b, 0);
          outcome = `${heads} Face${heads > 1 ? 's' : ''}`;
          break;

        case 'cards':
          const suits = ['♠', '♥', '♦', '♣'];
          outcome = suits[Math.floor(Math.random() * 4)];
          break;

        default:
          outcome = '0';
      }

      newResults[outcome] = (newResults[outcome] || 0) + 1;
    }

    setResults(prev => {
      const updated = { ...prev };
      Object.keys(newResults).forEach(key => {
        updated[key] = (updated[key] || 0) + newResults[key];
      });
      return updated;
    });

    setTotalExperiments(prev => prev + numTrials);
  };

  const reset = () => {
    setResults({});
    setTotalExperiments(0);
  };

  useEffect(() => {
    reset();
  }, [experimentType, numDice, numCoins]);

  const getChartData = () => {
    return Object.entries(results)
      .map(([key, value]) => ({
        outcome: key,
        count: value,
        probability: ((value / totalExperiments) * 100).toFixed(2),
        theoretical: getTheoreticalProbability(key)
      }))
      .sort((a, b) => {
        if (experimentType === 'dice') {
          return parseInt(a.outcome) - parseInt(b.outcome);
        }
        return a.outcome.localeCompare(b.outcome);
      });
  };

  const getTheoreticalProbability = (outcome: string): number => {
    switch (experimentType) {
      case 'dice':
        const sum = parseInt(outcome);
        const total = Math.pow(6, numDice);

        const countDiceCombinations = (remaining: number, dice: number): number => {
          if (dice === 0) return remaining === 0 ? 1 : 0;
          let count = 0;
          for (let i = 1; i <= Math.min(6, remaining); i++) {
            count += countDiceCombinations(remaining - i, dice - 1);
          }
          return count;
        };

        const count = countDiceCombinations(sum, numDice);
        return (count / total) * 100;

      case 'coin':
        const headsMatch = outcome.match(/(\d+)/);
        if (!headsMatch) return 0;
        const heads = parseInt(headsMatch[1]);
        const combinations = factorial(numCoins) / (factorial(heads) * factorial(numCoins - heads));
        return (combinations / Math.pow(2, numCoins)) * 100;

      case 'cards':
        return 25;

      default:
        return 0;
    }
  };

  const factorial = (n: number): number => {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  };

  const TheoryContent = (
    <div>
      <h2>Théorie des Probabilités</h2>
      <p>Explorez les principes de la probabilité à travers des expériences interactives.</p>

      <h3>Concepts Clés</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Probabilité Expérimentale :</strong> P(E) = (Nombre de résultats favorables) / (Nombre total d'essais)</li>
        <li><strong>Probabilité Théorique :</strong> La probabilité attendue basée sur l'analyse mathématique</li>
        <li><strong>Loi des Grands Nombres :</strong> Plus on répète une expérience, plus la fréquence se rapproche de la probabilité théorique</li>
      </ul>

      <h3>Expériences</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Dés :</strong> Lancer plusieurs dés et calculer la somme des résultats</li>
        <li><strong>Pièces :</strong> Lancer plusieurs pièces et compter les faces</li>
        <li><strong>Cartes :</strong> Tirer des cartes et observer la distribution des couleurs</li>
      </ul>

      <div className="my-4 p-4 bg-purple-50 border-l-4 border-purple-500 text-purple-900 rounded">
        <strong>Astuce :</strong> Effectuez plus d'essais pour voir la probabilité expérimentale converger vers les valeurs théoriques !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Simulateur de Probabilités"
      description="Exécutez des expériences pour découvrir les lois de probabilité."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/80 backdrop-blur rounded-lg p-4 shadow-sm">
                <div className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1">Total des Essais</div>
                <div className="text-3xl font-bold text-slate-800">{totalExperiments}</div>
              </div>
              <div className="bg-white/80 backdrop-blur rounded-lg p-4 shadow-sm">
                <div className="text-xs font-semibold text-pink-600 uppercase tracking-wider mb-1">Résultats Uniques</div>
                <div className="text-3xl font-bold text-slate-800">{Object.keys(results).length}</div>
              </div>
              <div className="bg-white/80 backdrop-blur rounded-lg p-4 shadow-sm">
                <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Expérience</div>
                <div className="text-2xl font-bold text-slate-800 capitalize">
                  {experimentType === 'dice' ? 'Dés' : experimentType === 'coin' ? 'Pièces' : 'Cartes'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800">Distribution des Probabilités</h3>
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-1 rounded bg-purple-100 text-purple-700">Expérimentale</span>
                <span className="px-2 py-1 rounded bg-green-100 text-green-700">Théorique</span>
              </div>
            </div>

            {totalExperiments > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="outcome" />
                  <YAxis label={{ value: 'Nombre', angle: -90, position: 'insideLeft' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
                            <p className="font-bold text-slate-800">Résultat : {data.outcome}</p>
                            <p className="text-sm text-purple-600">Nombre : {data.count}</p>
                            <p className="text-sm text-purple-600">Expérimentale : {data.probability}%</p>
                            <p className="text-sm text-green-600">Théorique : {data.theoretical.toFixed(2)}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {getChartData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${270 + index * 15}, 70%, 60%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[350px] flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <Dices size={48} className="mx-auto mb-2 opacity-50" />
                  <p>Lancez une expérience pour voir les résultats</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type d'Expérience</label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'dice' as const, label: 'Dés' },
                  { id: 'coin' as const, label: 'Pièces' },
                  { id: 'cards' as const, label: 'Cartes' }
                ]).map(type => (
                  <button
                    key={type.id}
                    onClick={() => setExperimentType(type.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${experimentType === type.id
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Essais par lancer : {numTrials}</label>
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={numTrials}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumTrials(parseInt(e.target.value))}
                className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>

            {experimentType === 'dice' && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Nombre de dés : {numDice}</label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  value={numDice}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumDice(parseInt(e.target.value))}
                  className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            )}

            {experimentType === 'coin' && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Nombre de pièces : {numCoins}</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={numCoins}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumCoins(parseInt(e.target.value))}
                  className="w-full h-2 bg-yellow-100 rounded-lg appearance-none cursor-pointer accent-yellow-600"
                />
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex gap-2">
              <button
                onClick={runExperiment}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg"
              >
                Lancer l'Expérience
              </button>
              <button
                onClick={reset}
                className="px-4 py-3 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all font-semibold"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {totalExperiments > 0 && (
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-4 border border-purple-200">
              <h4 className="text-sm font-bold text-slate-800 mb-3">Comparaison des Probabilités</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {getChartData().map((data, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-slate-700">{data.outcome}</span>
                    <div className="flex gap-2">
                      <span className="text-purple-600">{data.probability}%</span>
                      <span className="text-slate-400">vs</span>
                      <span className="text-green-600">{data.theoretical.toFixed(2)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <AIChat
          topic="Théorie des Probabilités"
          context="Expériences de probabilité pour comprendre les distributions."
          getParams={() => ({
            experimentType: experimentType === 'dice' ? 'Dés' : experimentType === 'coin' ? 'Pièces' : 'Cartes',
            totalTrials: totalExperiments,
            numDice: experimentType === 'dice' ? numDice : undefined,
            numCoins: experimentType === 'coin' ? numCoins : undefined,
            uniqueOutcomes: Object.keys(results).length
          })}
        />
      </div>
    </SimulationLayout>
  );
};
