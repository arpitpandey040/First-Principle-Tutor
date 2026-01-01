
import React from 'react';
import { ProcessStep } from '../types';

interface ProcessTrackerProps {
  currentStep: ProcessStep;
}

const STEPS = Object.values(ProcessStep);

export const ProcessTracker: React.FC<ProcessTrackerProps> = ({ currentStep }) => {
  const currentIndex = STEPS.indexOf(currentStep);

  return (
    <div className="flex flex-col gap-4 p-6 bg-neutral-900 border-l border-neutral-800 h-full w-80">
      <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-4">Process Methodology</h2>
      <div className="space-y-6">
        {STEPS.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          
          return (
            <div key={step} className="relative flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2
                  ${isActive ? 'border-blue-500 bg-blue-500/10 text-blue-400' : ''}
                  ${isCompleted ? 'border-emerald-500 bg-emerald-500 text-black' : ''}
                  ${!isActive && !isCompleted ? 'border-neutral-700 text-neutral-600' : ''}
                  transition-all duration-300
                `}>
                  {isCompleted ? '✓' : index + 1}
                </div>
                {index !== STEPS.length - 1 && (
                  <div className={`w-0.5 h-10 mt-2 ${isCompleted ? 'bg-emerald-500/50' : 'bg-neutral-800'}`} />
                )}
              </div>
              <div className="flex flex-col">
                <span className={`text-sm font-medium ${isActive ? 'text-white' : isCompleted ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  {step}
                </span>
                {isActive && (
                  <span className="text-[10px] text-blue-400 mt-1 animate-pulse uppercase tracking-wider">Active Stage</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-auto p-4 bg-neutral-950 rounded-lg border border-neutral-800">
        <p className="text-[11px] text-neutral-500 italic leading-relaxed">
          "The first principle is that you must not fool yourself and you are the easiest person to fool."
          <br/>
          <span className="not-italic text-neutral-400 mt-1 block">— Richard Feynman</span>
        </p>
      </div>
    </div>
  );
};
