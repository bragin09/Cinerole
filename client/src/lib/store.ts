import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Player, StoryProgress, EmotionalState, PlayerStats } from '@shared/schema';

interface GameState {
  currentPlayer: Player | null;
  currentProgress: StoryProgress | null;
  isInStory: boolean;
  setCurrentPlayer: (player: Player) => void;
  setCurrentProgress: (progress: StoryProgress) => void;
  updateEmotionalState: (emotions: Partial<EmotionalState>) => void;
  updateStats: (stats: Partial<PlayerStats>) => void;
  setInStory: (inStory: boolean) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentPlayer: null,
      currentProgress: null,
      isInStory: false,
      
      setCurrentPlayer: (player) => set({ currentPlayer: player }),
      
      setCurrentProgress: (progress) => set({ currentProgress: progress }),
      
      updateEmotionalState: (emotions) => {
        const { currentProgress } = get();
        if (currentProgress) {
          const currentEmotions = currentProgress.emotionalState as EmotionalState;
          const updatedEmotions = {
            ...currentEmotions,
            ...emotions
          };
          set({
            currentProgress: {
              ...currentProgress,
              emotionalState: updatedEmotions
            }
          });
        }
      },
      
      updateStats: (stats) => {
        const { currentProgress } = get();
        if (currentProgress) {
          const currentStats = currentProgress.stats as PlayerStats;
          const updatedStats = {
            ...currentStats,
            ...stats
          };
          set({
            currentProgress: {
              ...currentProgress,
              stats: updatedStats
            }
          });
        }
      },
      
      setInStory: (inStory) => set({ isInStory: inStory }),
      
      resetGame: () => set({ 
        currentPlayer: null, 
        currentProgress: null, 
        isInStory: false 
      })
    }),
    {
      name: 'cinerole-game-state',
    }
  )
);
