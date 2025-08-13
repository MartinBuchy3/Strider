import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ImagePanel from './components/ImagePanel';
import StoryPanel from './components/StoryPanel';
import Loader from './components/Loader';
import { generateStoryTurn, generateImage } from './services/geminiService';
import type { GameState, StoryTurn } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [storyHistory, setStoryHistory] = useState<StoryTurn[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const handleChoice = useCallback(async (choice: string) => {
    setIsLoading(true);
    setError(null);

    const currentHistory = [...storyHistory];
    if (storyHistory.length > 0) {
       currentHistory.push({ role: 'user', text: choice });
    }

    try {
      // Step 1: Generate new story and image prompt
      const newStoryData = await generateStoryTurn(currentHistory, choice);
      setGameState(prevState => ({ ...prevState, ...newStoryData, imageUrl: prevState?.imageUrl || '' }));
      
      const newModelTurn: StoryTurn = { role: 'model', text: JSON.stringify(newStoryData) };
      setStoryHistory([...currentHistory, newModelTurn]);
      
      // Step 2: Generate new image
      setIsImageLoading(true);
      const newImageUrl = await generateImage(newStoryData.image_prompt);
      setGameState(prevState => {
        if (!prevState) return null;
        return { ...prevState, imageUrl: newImageUrl };
      });
      setIsImageLoading(false);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [storyHistory]);

  useEffect(() => {
    // Start the game on initial mount
    handleChoice("Begin the adventure.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderContent = () => {
    if (isLoading && !gameState) {
      return <Loader message="Opening the old book..." />;
    }
    if (error) {
      return (
        <div className="text-center p-8 text-red-900">
          <h2 className="text-3xl font-bold mb-4">A shadow falls...</h2>
          <p className="text-xl">{error}</p>
          <button
            onClick={() => handleChoice("Let's turn back a page.")}
            className="mt-6 px-6 py-2 bg-[#a57e65] text-white rounded-sm hover:bg-[#7d5e4f] transition-colors"
          >
            Retry
          </button>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-8 h-full">
        <div className="lg:col-span-3">
          <ImagePanel imageUrl={gameState?.imageUrl || ''} isLoading={isImageLoading} />
        </div>
        <div className="lg:col-span-2">
          {isLoading && gameState ? 
            <Loader message="Turning the page..." /> :
            <StoryPanel gameState={gameState} onChoice={handleChoice} isLoading={isLoading} />
          }
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col p-4 sm:p-6 lg:p-8">
      <div className="parchment-container w-full max-w-7xl mx-auto flex-grow flex flex-col">
        <Header />
        <main className="flex-grow p-4 lg:p-6">
          {renderContent()}
        </main>
        <footer className="text-center p-4 text-sm text-[#8a6c6a]">
          <p>Powered by Google Gemini. An interactive fiction experience.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;