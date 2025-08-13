
export interface GameState {
  situation: string;
  choices: string[];
  imageUrl: string;
  imagePrompt: string;
}

export interface StoryTurn {
  role: 'user' | 'model';
  text: string;
}
