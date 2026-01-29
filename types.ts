
export interface GameState {
  currentScene: Scene | null;
  inventory: string[];
  activeQuests: string[];
  history: string[];
  isApiKeySelected: boolean;
  imageSize: '1K' | '2K' | '4K';
  worldTheme: string;
  protagonistDescription: string;
}

export interface Scene {
  title: string;
  description: string;
  choices: Choice[];
  inventoryUpdate: string[];
  questUpdate: string[];
  imageUrl?: string;
}

export interface Choice {
  text: string;
  outcome_prompt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum GameStatus {
  START = 'START',
  CONFIGURING = 'CONFIGURING',
  PLAYING = 'PLAYING',
  LOADING = 'LOADING'
}
