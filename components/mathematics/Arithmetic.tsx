import React, { useState } from "react";
import { SimulationLayout } from "../shared/SimulationLayout";
import { Divider } from "../shared/Controls";

export const Arithmetic: React.FC = () => {
  const [numA, setNumA] = useState(24);
  const [numB, setNumB] = useState(36);

  const getGCD = (a: number, b: number): number => (!b ? a : getGCD(b, a % b));
  const pgcd = getGCD(numA, numB);
  const ppcm = (numA * numB) / pgcd;

  const getPrimeFactors = (n: number) => {
    const factors = [];
    let d = 2;
    let temp = n;
    while (temp >= d * d) {
      if (temp % d === 0) {
        factors.push(d);
        temp /= d;
      } else d++;
    }
    factors.push(temp);
    return factors.join(" × ");
  };

  return (
    <SimulationLayout
      title="Arithmétique & Nombres"
      description="PGCD, PPCM et Facteurs Premiers"
      theoryContent={
        <p>
          L'algorithme d'Euclide permet de trouver le PGCD par divisions
          successives.
        </p>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            value={numA}
            onChange={(e) => setNumA(+e.target.value)}
            className="p-2 border rounded"
          />
          <input
            type="number"
            value={numB}
            onChange={(e) => setNumB(+e.target.value)}
            className="p-2 border rounded"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <span className="block text-sm text-blue-600">PGCD</span>
            <span className="text-2xl font-bold">{pgcd}</span>
          </div>
          <div className="p-4 bg-green-50 rounded-lg text-center">
            <span className="block text-sm text-green-600">PPCM</span>
            <span className="text-2xl font-bold">{ppcm}</span>
          </div>
        </div>
        <Divider />
        <div className="space-y-2">
          <p>
            <strong>Décomposition de {numA} :</strong> {getPrimeFactors(numA)}
          </p>
          <p>
            <strong>Décomposition de {numB} :</strong> {getPrimeFactors(numB)}
          </p>
        </div>
      </div>
    </SimulationLayout>
  );
};
