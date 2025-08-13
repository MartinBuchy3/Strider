import React from 'react';
import type { GameState } from '../types';

interface StoryPanelProps {
  gameState: GameState | null;
  onChoice: (choice: string) => void;
  isLoading: boolean;
}

const StoryPanel: React.FC<StoryPanelProps> = ({ gameState, onChoice, isLoading }) => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-6">
      <div className="prose max-w-none overflow-y-auto pr-2">
        <p className="text-2xl leading-relaxed whitespace-pre-wrap">
          {gameState?.situation || "The wilderness awaits your command..."}
        </p>
      </div>
      <div className="mt-6">
        <h3 className="text-2xl font-bold mb-4">What will you do?</h3>
        <div className="grid grid-cols-1 gap-3">
          {gameState?.choices.map((choice, index) => (
            <button
              key={index}
              onClick={() => onChoice(choice)}
              disabled={isLoading}
              className="w-full text-left text-xl p-4 bg-transparent border-2 border-[#8a6c6a]/60 rounded-sm hover:bg-[#e9e0c5] hover:border-[#6a3825] focus:outline-none focus:ring-2 focus:ring-[#a57e65] focus:ring-offset-2 focus:ring-offset-[#f5e9d3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{choice}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StoryPanel;