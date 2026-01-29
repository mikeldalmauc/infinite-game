
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, GameStatus, Scene } from './types';
import { generateStoryResponse, generateSceneImage } from './services/gemini';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';

// Define the interface to resolve TypeScript errors and match existing global definitions.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    // Declaring aistudio with correct type and readonly modifier to avoid duplicate declaration conflicts.
    readonly aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [gameState, setGameState] = useState<GameState>({
    currentScene: null,
    inventory: [],
    activeQuests: [],
    history: [],
    isApiKeySelected: false,
    imageSize: '1K',
    worldTheme: 'Grimdark High Fantasy',
    protagonistDescription: 'A weary wandering knight in silver armor with a scar over their left eye.'
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // API Key is loaded from environment variables, not from window.aistudio
    // Skip the check and set the flag to true so the app doesn't block
    setGameState(prev => ({ ...prev, isApiKeySelected: true }));
  }, []);

  const handleSelectKey = async () => {
    // API Key is already loaded from environment variables
    // This button is now just for legacy support
    setGameState(prev => ({ ...prev, isApiKeySelected: true }));
  };

  const startAdventure = async () => {
    setStatus(GameStatus.LOADING);
    setError(null);

    try {
      const firstScene = await generateStoryResponse(
        [], 
        "Once upon a time...", 
        [], 
        [], 
        gameState.worldTheme
      );
      
      const imageUrl = await generateSceneImage(
        firstScene.description, 
        gameState.worldTheme, 
        gameState.protagonistDescription,
        gameState.imageSize
      );

      setGameState(prev => ({
        ...prev,
        currentScene: { ...firstScene, imageUrl },
        inventory: firstScene.inventoryUpdate,
        activeQuests: firstScene.questUpdate,
        history: [...prev.history, firstScene.description]
      }));
      setStatus(GameStatus.PLAYING);
    } catch (err: any) {
      // Handle the case where the API key is invalid or not from a paid project.
      if (err.message && err.message.includes("Requested entity was not found")) {
        setGameState(prev => ({ ...prev, isApiKeySelected: false }));
        setError("Your API key was rejected. Please select a valid key from a paid project.");
      } else {
        setError(err.message || "An error occurred starting the journey.");
      }
      setStatus(GameStatus.CONFIGURING);
    }
  };

  const makeChoice = async (choiceText: string) => {
    setStatus(GameStatus.LOADING);
    setError(null);

    try {
      const nextScene = await generateStoryResponse(
        gameState.history,
        choiceText,
        gameState.inventory,
        gameState.activeQuests,
        gameState.worldTheme
      );

      const imageUrl = await generateSceneImage(
        nextScene.description,
        gameState.worldTheme,
        gameState.protagonistDescription,
        gameState.imageSize
      );

      setGameState(prev => ({
        ...prev,
        currentScene: { ...nextScene, imageUrl },
        inventory: nextScene.inventoryUpdate,
        activeQuests: nextScene.questUpdate,
        history: [...prev.history, choiceText, nextScene.description]
      }));
      setStatus(GameStatus.PLAYING);
    } catch (err: any) {
      if (err.message && err.message.includes("Requested entity was not found")) {
        setGameState(prev => ({ ...prev, isApiKeySelected: false }));
        setError("Your API key session expired. Please select a key again.");
        setStatus(GameStatus.START);
      } else {
        setError(err.message || "Failed to progress the story.");
        setStatus(GameStatus.PLAYING);
      }
    }
  };

  const renderStart = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-[url('https://picsum.photos/seed/adventure/1600/900')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm"></div>
      <div className="relative z-10 max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        <h1 className="font-header text-6xl text-amber-500 mb-4 drop-shadow-lg">Chronicles of the Infinite</h1>
        <p className="text-zinc-300 text-lg mb-8 font-story italic">Your story. Endless worlds. Real-time visions.</p>
        
        {!gameState.isApiKeySelected ? (
          <div className="bg-zinc-900/80 border border-zinc-700 p-8 rounded-xl backdrop-blur-md">
            <h2 className="text-xl font-semibold mb-4">Initializing...</h2>
            <p className="text-sm text-zinc-400">Loading API configuration...</p>
          </div>
        ) : (
          <button 
            onClick={() => setStatus(GameStatus.CONFIGURING)}
            className="px-10 py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-full font-bold text-xl transition-all shadow-xl hover:shadow-amber-500/30 active:scale-95"
          >
            Enter the Void
          </button>
        )}
        {error && <p className="mt-4 text-red-400 text-sm bg-red-900/20 py-2 rounded">{error}</p>}
      </div>
    </div>
  );

  const renderConfig = () => (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-500">
        <h2 className="font-header text-3xl text-amber-500 mb-8 border-b border-zinc-800 pb-4">Define Your World</h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">World Theme</label>
            <input 
              value={gameState.worldTheme}
              onChange={e => setGameState(prev => ({ ...prev, worldTheme: e.target.value }))}
              placeholder="e.g. Cyberpunk Noir, Grimdark Fantasy..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-200 focus:border-amber-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Protagonist Description (for consistency)</label>
            <textarea 
              rows={3}
              value={gameState.protagonistDescription}
              onChange={e => setGameState(prev => ({ ...prev, protagonistDescription: e.target.value }))}
              placeholder="Describe your hero for the AI artist..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-200 focus:border-amber-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Image Resolution</label>
            <div className="grid grid-cols-3 gap-3">
              {(['1K', '2K', '4K'] as const).map(size => (
                <button 
                  key={size}
                  onClick={() => setGameState(prev => ({ ...prev, imageSize: size }))}
                  className={`py-2 rounded-lg border transition-all font-bold ${
                    gameState.imageSize === size 
                      ? 'bg-amber-600 border-amber-500 text-white' 
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-zinc-500 mt-2 italic">Higher resolutions require more processing time.</p>
          </div>

          <button 
            onClick={startAdventure}
            className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold text-lg mt-4 shadow-lg active:scale-95 transition-all"
          >
            Forge Your Destiny
          </button>
          
          <button 
            onClick={() => setStatus(GameStatus.START)}
            className="w-full text-zinc-500 hover:text-zinc-300 text-sm mt-2 transition-colors"
          >
            Cancel
          </button>
        </div>
        {error && <p className="mt-4 text-red-400 text-sm bg-red-900/20 py-2 rounded text-center">{error}</p>}
      </div>
    </div>
  );

  const renderGame = () => (
    <div className="flex flex-col md:flex-row min-h-screen bg-zinc-950 text-zinc-200">
      <Sidebar inventory={gameState.inventory} quests={gameState.activeQuests} />
      
      <main className="flex-1 flex flex-col relative overflow-y-auto h-screen pb-24 md:pb-0">
        <div className="p-4 md:p-8 max-w-4xl mx-auto w-full">
          {gameState.currentScene && (
            <div className="space-y-8 animate-in fade-in duration-1000">
              {/* Scene Header */}
              <div className="text-center">
                <h2 className="font-header text-3xl md:text-5xl text-amber-500 mb-2">{gameState.currentScene.title}</h2>
                <div className="h-0.5 w-24 bg-amber-600/30 mx-auto rounded-full"></div>
              </div>

              {/* Scene Image */}
              <div className="relative group">
                <div className="absolute inset-0 bg-amber-500/10 blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
                {gameState.currentScene.imageUrl ? (
                   <img 
                    src={gameState.currentScene.imageUrl} 
                    alt="Current Scene" 
                    className="relative w-full aspect-video object-cover rounded-xl shadow-2xl border border-zinc-800"
                  />
                ) : (
                  <div className="w-full aspect-video bg-zinc-900 rounded-xl animate-pulse flex items-center justify-center border border-zinc-800">
                    <span className="text-zinc-500">Manifesting visual...</span>
                  </div>
                )}
              </div>

              {/* Narrative Text */}
              <div className="font-story text-xl md:text-2xl leading-relaxed text-zinc-300 first-letter:text-5xl first-letter:font-header first-letter:text-amber-500 first-letter:float-left first-letter:mr-3 first-letter:mt-1">
                {gameState.currentScene.description}
              </div>

              {/* Choices */}
              <div className="grid grid-cols-1 gap-4 pt-8">
                {gameState.currentScene.choices.map((choice, i) => (
                  <button
                    key={i}
                    disabled={status === GameStatus.LOADING}
                    onClick={() => makeChoice(choice.text)}
                    className="p-5 text-left border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 hover:border-amber-600/50 rounded-xl group transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-4"
                  >
                    <span className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-xs group-hover:border-amber-500 group-hover:text-amber-500 transition-colors">
                      {i + 1}
                    </span>
                    <span className="flex-1 font-semibold group-hover:translate-x-1 transition-transform">
                      {choice.text}
                    </span>
                    <i className="fa-solid fa-chevron-right text-zinc-700 group-hover:text-amber-500 group-hover:translate-x-1 transition-all"></i>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {status === GameStatus.LOADING && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
             <div className="w-16 h-16 border-4 border-amber-600/20 border-t-amber-600 rounded-full animate-spin mb-6"></div>
             <p className="font-header text-amber-500 text-xl animate-pulse">Consulting the Oracle...</p>
             <p className="text-zinc-400 text-sm mt-2 italic">Generating your next chapter and visions...</p>
          </div>
        )}

        {error && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-900/90 border border-red-500 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 animate-bounce">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-2 hover:text-red-200">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}
      </main>

      <Chatbot context={`Theme: ${gameState.worldTheme}. Inventory: ${gameState.inventory.join(', ')}. Current Scene Description: ${gameState.currentScene?.description}`} />
    </div>
  );

  switch (status) {
    case GameStatus.CONFIGURING: return renderConfig();
    case GameStatus.PLAYING:
    case GameStatus.LOADING: return renderGame();
    default: return renderStart();
  }
};

export default App;
