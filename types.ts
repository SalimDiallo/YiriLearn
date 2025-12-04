import React from 'react';

export enum SubjectType {
  PHYSICS = 'physics',
  CHEMISTRY = 'chemistry',
  MATHEMATICS = 'mathematics'
}

export interface Simulation {
  id: string;
  title: string;
  description: string;
  component: React.FC;
}

export interface Subject {
  id: SubjectType;
  name: string;
  description: string;
  icon: React.FC<any>;
  color: string; // Tailwind class partial, e.g., 'blue'
  simulations: Simulation[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
