import React, { useState, useEffect } from 'react';
import { AIChat } from '../AIChat';
import { SimulationLayout } from '../shared/SimulationLayout';

export const NumberTheory: React.FC = () => {
  const [explorerType, setExplorerType] = useState<'primes' | 'fibonacci' | 'divisors' | 'gcd'>('primes');
  const [numberInput, setNumberInput] = useState(100);
  const [secondNumber, setSecondNumber] = useState(75);
  const [primes, setPrimes] = useState<number[]>([]);
  const [fibonacci, setFibonacci] = useState<number[]>([]);
  const [divisors, setDivisors] = useState<{ divisor: number; isPrime: boolean }[]>([]);
  const [gcdResult, setGcdResult] = useState<{ gcd: number; steps: string[] }>({ gcd: 0, steps: [] });
  const [showVisualization, setShowVisualization] = useState(true);

  // Sieve of Eratosthenes for finding primes
  const sieveOfEratosthenes = (limit: number): number[] => {
    if (limit < 2) return [];
    const sieve = Array(limit + 1).fill(true);
    sieve[0] = sieve[1] = false;

    for (let i = 2; i * i <= limit; i++) {
      if (sieve[i]) {
        for (let j = i * i; j <= limit; j += i) {
          sieve[j] = false;
        }
      }
    }

    return sieve.map((isPrime, num) => isPrime ? num : -1).filter(num => num !== -1);
  };

  // Generate Fibonacci sequence
  const generateFibonacci = (limit: number): number[] => {
    const fib = [0, 1];
    while (true) {
      const next = fib[fib.length - 1] + fib[fib.length - 2];
      if (next > limit) break;
      fib.push(next);
    }
    return fib;
  };

  // Find all divisors
  const findDivisors = (n: number): { divisor: number; isPrime: boolean }[] => {
    const divisors: { divisor: number; isPrime: boolean }[] = [];
    const primeSet = new Set(sieveOfEratosthenes(n));

    for (let i = 1; i <= Math.sqrt(n); i++) {
      if (n % i === 0) {
        divisors.push({ divisor: i, isPrime: primeSet.has(i) });
        if (i !== n / i) {
          divisors.push({ divisor: n / i, isPrime: primeSet.has(n / i) });
        }
      }
    }

    return divisors.sort((a, b) => a.divisor - b.divisor);
  };

  // Euclidean algorithm for GCD with steps
  const euclideanGCD = (a: number, b: number): { gcd: number; steps: string[] } => {
    const steps: string[] = [];
    let x = Math.max(a, b);
    let y = Math.min(a, b);

    steps.push(`Start: gcd(${x}, ${y})`);

    while (y !== 0) {
      const quotient = Math.floor(x / y);
      const remainder = x % y;
      steps.push(`${x} = ${y} × ${quotient} + ${remainder}`);
      x = y;
      y = remainder;
    }

    steps.push(`GCD = ${x}`);
    return { gcd: x, steps };
  };

  // Check if a number is prime
  const isPrime = (n: number): boolean => {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(n); i += 2) {
      if (n % i === 0) return false;
    }
    return true;
  };

  // Prime factorization
  const primeFactorization = (n: number): Map<number, number> => {
    const factors = new Map<number, number>();
    let num = n;

    for (let i = 2; i <= Math.sqrt(num); i++) {
      while (num % i === 0) {
        factors.set(i, (factors.get(i) || 0) + 1);
        num /= i;
      }
    }

    if (num > 1) {
      factors.set(num, (factors.get(num) || 0) + 1);
    }

    return factors;
  };

  useEffect(() => {
    switch (explorerType) {
      case 'primes':
        setPrimes(sieveOfEratosthenes(numberInput));
        break;
      case 'fibonacci':
        setFibonacci(generateFibonacci(numberInput));
        break;
      case 'divisors':
        setDivisors(findDivisors(numberInput));
        break;
      case 'gcd':
        setGcdResult(euclideanGCD(numberInput, secondNumber));
        break;
    }
  }, [explorerType, numberInput, secondNumber]);

  const getColorForNumber = (num: number, max: number): string => {
    const hue = (num / max) * 270; // 0-270 degrees (blue to purple)
    return `hsl(${hue}, 70%, 60%)`;
  };

  const TheoryContent = (
    <div>
      <h2>Théorie des Nombres</h2>
      <p>La branche des mathématiques consacrée à l'étude des entiers et de leurs propriétés.</p>

      <h3>Concepts Clés</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Nombres Premiers :</strong> Entiers naturels supérieurs à 1 n'ayant pas de diviseurs autres que 1 et eux-mêmes</li>
        <li><strong>Suite de Fibonacci :</strong> F(n) = F(n-1) + F(n-2), commençant par 0, 1</li>
        <li><strong>Diviseurs :</strong> Nombres qui divisent un autre nombre sans reste</li>
        <li><strong>PGCD (Plus Grand Commun Diviseur) :</strong> Le plus grand nombre qui divise deux entiers</li>
      </ul>

      <h3>Théorèmes Importants</h3>
      <ul className="list-disc pl-5 space-y-2">
        <li><strong>Théorème Fondamental de l'Arithmétique :</strong> Tout entier supérieur à 1 peut être factorisé de façon unique en nombres premiers</li>
        <li><strong>Algorithme d'Euclide :</strong> Méthode efficace pour trouver le PGCD par divisions successives</li>
        <li><strong>Théorème des Nombres Premiers :</strong> Les nombres premiers deviennent moins fréquents à mesure que les nombres augmentent</li>
      </ul>

      <div className="my-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-900 rounded">
        <strong>Fait Amusant :</strong> Il existe une infinité de nombres premiers (prouvé par Euclide vers 300 av. J.-C.) !
      </div>
    </div>
  );

  return (
    <SimulationLayout
      title="Explorateur de Théorie des Nombres"
      description="Découvrez les motifs et propriétés fascinantes des entiers."
      theoryContent={TheoryContent}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full p-4">
        <div className="lg:col-span-2 space-y-4">
          {explorerType === 'primes' && (
            <>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-blue-600 uppercase mb-1">Trouvés</div>
                    <div className="text-3xl font-bold text-slate-800">{primes.length}</div>
                    <div className="text-xs text-slate-600">nombres premiers</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-indigo-600 uppercase mb-1">Plus Grand</div>
                    <div className="text-3xl font-bold text-slate-800">{primes[primes.length - 1] || 0}</div>
                    <div className="text-xs text-slate-600">dans la plage</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-purple-600 uppercase mb-1">Densité</div>
                    <div className="text-3xl font-bold text-slate-800">
                      {((primes.length / numberInput) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-600">des nombres</div>
                  </div>
                </div>
              </div>

              {showVisualization && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-800 mb-4">Visualisation des Nombres Premiers</h3>
                  <div className="grid grid-cols-10 gap-1">
                    {Array.from({ length: Math.min(numberInput, 100) }, (_, i) => i + 1).map(num => {
                      const prime = isPrime(num);
                      return (
                        <div
                          key={num}
                          className={`aspect-square flex items-center justify-center text-xs font-mono rounded transition-all ${prime
                              ? 'bg-blue-500 text-white font-bold shadow-md'
                              : 'bg-slate-100 text-slate-400'
                            }`}
                          title={`${num}${prime ? ' (premier)' : ''}`}
                        >
                          {num}
                        </div>
                      );
                    })}
                  </div>
                  {numberInput > 100 && (
                    <p className="text-xs text-slate-500 mt-2 text-center">
                      Affichage des 100 premiers nombres. {primes.length} premiers trouvés jusqu'à {numberInput}.
                    </p>
                  )}
                </div>
              )}

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-3">Liste des Nombres Premiers</h3>
                <div className="max-h-48 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                    {primes.map((prime, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full text-sm font-mono font-semibold"
                        style={{
                          backgroundColor: getColorForNumber(prime, numberInput),
                          color: 'white'
                        }}
                      >
                        {prime}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {explorerType === 'fibonacci' && (
            <>
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-yellow-600 uppercase mb-1">Termes</div>
                    <div className="text-3xl font-bold text-slate-800">{fibonacci.length}</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-orange-600 uppercase mb-1">Plus Grand</div>
                    <div className="text-2xl font-bold text-slate-800 font-mono">
                      {fibonacci[fibonacci.length - 1]?.toLocaleString() || 0}
                    </div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-red-600 uppercase mb-1">Nombre d'Or</div>
                    <div className="text-3xl font-bold text-slate-800">
                      {fibonacci.length > 2
                        ? (fibonacci[fibonacci.length - 1] / fibonacci[fibonacci.length - 2]).toFixed(4)
                        : '1.618'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-3">Suite de Fibonacci</h3>
                <div className="max-h-64 overflow-y-auto">
                  <div className="space-y-2">
                    {fibonacci.map((fib, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="text-sm text-slate-500 font-mono w-8">F({idx})</span>
                        <div
                          className="flex-1 h-8 rounded-lg flex items-center px-3 text-white font-mono font-bold shadow-sm"
                          style={{
                            width: `${Math.min((fib / fibonacci[fibonacci.length - 1]) * 100, 100)}%`,
                            backgroundColor: getColorForNumber(idx, fibonacci.length)
                          }}
                        >
                          {fib.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {explorerType === 'divisors' && (
            <>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-green-600 uppercase mb-1">Nombre</div>
                    <div className="text-3xl font-bold text-slate-800">{numberInput}</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-emerald-600 uppercase mb-1">Diviseurs</div>
                    <div className="text-3xl font-bold text-slate-800">{divisors.length}</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-teal-600 uppercase mb-1">Premier ?</div>
                    <div className="text-2xl font-bold text-slate-800">
                      {isPrime(numberInput) ? 'Oui' : 'Non'}
                    </div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-cyan-600 uppercase mb-1">Somme</div>
                    <div className="text-2xl font-bold text-slate-800">
                      {divisors.reduce((sum, d) => sum + d.divisor, 0)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-3">Factorisation en Nombres Premiers</h3>
                <div className="flex flex-wrap gap-2 items-center text-lg font-mono">
                  <span className="text-slate-600">{numberInput} =</span>
                  {Array.from(primeFactorization(numberInput).entries()).map(([prime, power], idx, arr) => (
                    <React.Fragment key={prime}>
                      <span className="px-3 py-1 bg-green-500 text-white rounded-lg font-bold shadow-sm">
                        {prime}
                        {power > 1 && <sup className="text-xs">{power}</sup>}
                      </span>
                      {idx < arr.length - 1 && <span className="text-slate-400">×</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-3">Tous les Diviseurs</h3>
                <div className="grid grid-cols-5 gap-2">
                  {divisors.map(({ divisor, isPrime: divIsPrime }) => (
                    <div
                      key={divisor}
                      className={`px-3 py-2 rounded-lg text-center font-mono font-semibold text-sm ${divIsPrime
                          ? 'bg-green-500 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700'
                        }`}
                    >
                      {divisor}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {explorerType === 'gcd' && (
            <>
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-purple-600 uppercase mb-1">Premier</div>
                    <div className="text-3xl font-bold text-slate-800">{numberInput}</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-pink-600 uppercase mb-1">Second</div>
                    <div className="text-3xl font-bold text-slate-800">{secondNumber}</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur rounded-lg p-4">
                    <div className="text-xs font-semibold text-red-600 uppercase mb-1">PGCD</div>
                    <div className="text-4xl font-bold text-slate-800">{gcdResult.gcd}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4">Étapes de l'Algorithme d'Euclide</h3>
                <div className="space-y-2 font-mono text-sm">
                  {gcdResult.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg ${idx === 0
                          ? 'bg-purple-50 border border-purple-200 font-bold'
                          : idx === gcdResult.steps.length - 1
                            ? 'bg-green-50 border border-green-200 font-bold text-green-700'
                            : 'bg-slate-50'
                        }`}
                    >
                      {step.replace('Start:', 'Début :').replace('GCD =', 'PGCD =')}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                <h3 className="font-bold text-slate-800 mb-3">Informations Supplémentaires</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">PPCM (Plus Petit Commun Multiple) :</span>
                    <span className="font-bold text-slate-800">
                      {((numberInput * secondNumber) / gcdResult.gcd).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Sont copremiers ?</span>
                    <span className="font-bold text-slate-800">{gcdResult.gcd === 1 ? 'Oui' : 'Non'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Étapes effectuées :</span>
                    <span className="font-bold text-slate-800">{gcdResult.steps.length - 2}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type d'Exploration</label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'primes' as const, label: 'Premiers' },
                  { id: 'fibonacci' as const, label: 'Fibonacci' },
                  { id: 'divisors' as const, label: 'Diviseurs' },
                  { id: 'gcd' as const, label: 'PGCD' }
                ]).map(type => (
                  <button
                    key={type.id}
                    onClick={() => setExplorerType(type.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${explorerType === type.id
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                {explorerType === 'gcd' ? 'Premier Nombre' : explorerType === 'primes' ? 'Trouver les premiers jusqu\'à' : 'Nombre'} : {numberInput}
              </label>
              <input
                type="range"
                min={explorerType === 'divisors' ? '2' : '10'}
                max={explorerType === 'primes' ? '1000' : explorerType === 'fibonacci' ? '100000' : '10000'}
                step={explorerType === 'primes' ? '10' : '1'}
                value={numberInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumberInput(parseInt(e.target.value))}
                className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {explorerType === 'gcd' && (
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Second Nombre : {secondNumber}</label>
                <input
                  type="range"
                  min="1"
                  max="10000"
                  value={secondNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSecondNumber(parseInt(e.target.value))}
                  className="w-full h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-pink-600"
                />
              </div>
            )}

            {explorerType === 'primes' && (
              <div className="pt-4 border-t border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showVisualization}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShowVisualization(e.target.checked)}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span className="text-sm text-slate-700">Afficher la Visualisation en Grille</span>
                </label>
              </div>
            )}
          </div>
        </div>

        <AIChat
          topic="Théorie des Nombres"
          context="Exploration des propriétés des entiers : nombres premiers, Fibonacci, diviseurs et PGCD."
          getParams={() => ({
            explorerType,
            number: numberInput,
            result:
              explorerType === 'primes'
                ? `${primes.length} premiers trouvés`
                : explorerType === 'fibonacci'
                  ? `${fibonacci.length} termes`
                  : explorerType === 'divisors'
                    ? `${divisors.length} diviseurs`
                    : `PGCD = ${gcdResult.gcd}`
          })}
        />
      </div>
    </SimulationLayout>
  );
};
