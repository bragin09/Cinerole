import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { EnhancedStoryScene } from "@/components/enhanced-story-scene";
import { CharacterIdentitySelection } from "@/components/character-identity-selection";
import { MoodPalette } from "@/components/mood-palette";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { applyDirectorPalette } from "@/lib/director-palettes";
import type { Story, StoryProgress, Choice, Scene, EmotionalState, PlayerStats, CharacterIdentity } from "@shared/schema";

export default function StoryPage() {
  // ALL HOOKS MUST BE DECLARED AT THE TOP - NEVER CONDITIONAL
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { currentPlayer } = useGameStore();
  const [choiceHistory, setChoiceHistory] = useState<Choice[]>([]);
  const [autoRefreshTrigger, setAutoRefreshTrigger] = useState(0);
  const [characterIdentity, setCharacterIdentity] = useState<CharacterIdentity | null>(null);
  
  // Parse URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('movieId');
  const refreshParam = urlParams.get('refresh'); // Cache-busting parameter
  const pathParts = location.split('/');
  const isTestMode = pathParts[2] === 'test';
  const storyIdFromPath = isTestMode ? pathParts[3] : pathParts[2];
  // Clean up story ID to extract just the number (remove any query parameters)
  const rawStoryId = storyIdFromPath || urlParams.get('story');
  const storyId = rawStoryId ? rawStoryId.split('?')[0] : null;
  
  console.log('Story page debug:', {
    location,
    pathParts,
    movieId,
    storyId: storyIdFromPath,
    isTestMode
  });

  // Test mode: Get preview data from test endpoint
  const { data: testData, isLoading: testLoading, error: testError } = useQuery({
    queryKey: [`/api/community/stories/${storyId}/test-data`],
    enabled: isTestMode && !!storyId,
    queryFn: async () => {
      console.log('Looking for test data for story:', storyId);
      const stored = sessionStorage.getItem(`test-story-${storyId}`);
      console.log('Found stored test data:', stored ? 'YES' : 'NO');
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('Parsed test data:', parsed);
        return parsed;
      }
      return null;
    }
  });

  // Get stories for the current movie
  const { data: stories, isLoading: storiesLoading } = useQuery<Story[]>({
    queryKey: [`/api/movies/${movieId}/stories`],
    enabled: !!movieId && !isTestMode,
    queryFn: async () => {
      console.log('Fetching stories for movieId:', movieId);
      return await apiRequest("GET", `/api/movies/${movieId}/stories`);
    }
  });

  // Get specific story data
  const currentStoryId = storyId || (stories && stories.length > 0 ? stories[0].id.toString() : null);
  const { data: story, isLoading: storyLoading, refetch: refetchStory } = useQuery({
    queryKey: [`/api/stories/${currentStoryId}`, autoRefreshTrigger, refreshParam],
    enabled: !!currentStoryId,
    staleTime: autoRefreshTrigger > 0 ? 0 : 30000,
    gcTime: 300000
  });

  // Get movie data to get the correct movie title
  const { data: movieData } = useQuery({
    queryKey: [`/api/movies/${story?.movieId}`],
    enabled: !!story?.movieId,
    queryFn: async () => {
      console.log('Fetching movie data for movieId:', story.movieId);
      const response = await apiRequest("GET", `/api/movies/${story.movieId}`);
      console.log('Movie data fetched:', response);
      return response;
    }
  });

  // Get or create player progress
  const { data: progress, isLoading: progressLoading, refetch: refetchProgress } = useQuery<StoryProgress>({
    queryKey: [`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, autoRefreshTrigger],
    enabled: !!currentPlayer?.id && !!currentStoryId && !isTestMode,
    queryFn: async () => {
      return await apiRequest("GET", `/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`);
    }
  });

  const createProgressMutation = useMutation({
    mutationFn: async (progressData: any) => {
      console.log('Creating story progress with data:', progressData);
      return await apiRequest("POST", `/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, progressData);
    },
    onSuccess: (data) => {
      console.log('Progress created successfully:', data);
      queryClient.invalidateQueries({ 
        queryKey: [`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`] 
      });
      refetchProgress();
    },
    onError: (error) => {
      console.error('Error creating progress:', error);
      toast({
        title: "Error",
        description: "Failed to initialize story progress",
        variant: "destructive",
      });
    }
  });

  // Define currentStory early so mutations can access it
  const currentStory = isTestMode ? testData?.story : story;

  const [isGeneratingOpening, setIsGeneratingOpening] = useState(false);
  
  const generateOpeningSceneMutation = useMutation({
    mutationFn: async () => {
      console.log('Generating opening scene for story:', currentStoryId);
      setIsGeneratingOpening(true);
      return await apiRequest("POST", `/api/stories/${currentStoryId}/generate-opening`, {
        playerId: currentPlayer?.id,
        movieTitle: currentStory?.title || "Custom Movie",
        genre: currentStory?.genre || "drama",
        characterIdentity: characterIdentity
      });
    },
    onSuccess: (data) => {
      console.log('Opening scene generated:', data);
      
      // Clear cache and force refresh with cache-busting
      queryClient.clear();
      
      // Navigate to story with fresh cache-busting parameter
      setTimeout(() => {
        const refreshParam = `&refresh=${Date.now()}`;
        window.location.href = `/story?story=${currentStoryId}${refreshParam}`;
      }, 1000);
    },
    onError: (error) => {
      console.error('Error generating opening scene:', error);
      setIsGeneratingOpening(false);
      toast({
        title: "Error",
        description: "Failed to generate opening scene",
        variant: "destructive",
      });
    }
  });

  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice, customChoice }: { choice?: Choice; customChoice?: string }) => {
      const progressId = progress?.id;
      if (!progressId) throw new Error('No progress found');

      if (customChoice) {
        return await apiRequest("POST", `/api/stories/${currentStoryId}/custom-choice`, {
          progressId,
          customText: customChoice,
          sceneContext: currentScene?.content || ''
        });
      } else if (choice) {
        return await apiRequest("POST", `/api/stories/${currentStoryId}/decisions`, {
          progressId,
          choiceId: choice.id,
          choiceText: choice.text,
          emotionalImpact: choice.emotionalImpact,
          storyImpact: choice.storyImpact,
          sceneId: currentScene?.id
        });
      }
    },
    onSuccess: (data) => {
      console.log('Decision recorded:', data);
      
      if (data.newScene) {
        queryClient.setQueryData([`/api/stories/${currentStoryId}`, autoRefreshTrigger], (oldData: any) => {
          if (!oldData) return oldData;
          
          const updatedScenes = Array.isArray(oldData.scenes) 
            ? [...oldData.scenes, data.newScene]
            : typeof oldData.scenes === 'string'
              ? [...JSON.parse(oldData.scenes), data.newScene]
              : [data.newScene];
          
          return {
            ...oldData,
            scenes: updatedScenes
          };
        });
      }
      
      if (data.progress) {
        queryClient.setQueryData([`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, autoRefreshTrigger], data.progress);
      }
      
      setTimeout(() => {
        setAutoRefreshTrigger(prev => prev + 1);
      }, 500);
    },
    onError: (error) => {
      console.error('Error making decision:', error);
      toast({
        title: "Error",
        description: "Failed to record your choice",
        variant: "destructive",
      });
    }
  });

  // Auto-scroll to top when new scenes load
  useEffect(() => {
    if (autoRefreshTrigger > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [autoRefreshTrigger]);

  // Parse character identity from progress data
  useEffect(() => {
    if (progress?.characterIdentity) {
      setCharacterIdentity(progress.characterIdentity);
    }
  }, [progress]);

  // Note: currentStory is defined above near mutations

  // Apply director palette based on story's director style
  useEffect(() => {
    if (currentStory) {
      const directorStyle = (currentStory as any)?.directorStyle || 'nolan';
      console.log('Applying director palette for:', directorStyle);
      applyDirectorPalette(directorStyle);
    }
  }, [currentStory]);

  // Character identity selection handler
  const handleIdentitySelected = (identity: CharacterIdentity) => {
    console.log('Identity selected:', identity);
    setCharacterIdentity(identity);
    refetchProgress();
  };

  // For test mode, use test data; otherwise use regular story data  
  // Note: currentStory is already defined in useEffect above

  // ALL CONDITIONAL RENDERING AFTER ALL HOOKS
  // Show loading state if no story ID available and not in test mode
  if (!storyId && !isTestMode) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Looking for your story...</p>
        </div>
      </div>
    );
  }



  // Loading states
  if ((!isTestMode && (storiesLoading || storyLoading || progressLoading)) || (isTestMode && testLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Loading your story...</p>
        </div>
      </div>
    );
  }

  if (!currentStory) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">Story not found</p>
        </div>
      </div>
    );
  }

  // Show character identity selection if identity hasn't been chosen yet
  console.log('Character identity check:', {
    isTestMode,
    progress,
    characterIdentity,
    identityChosen: (progress as any)?.identityChosen,
    shouldShowSelection: !isTestMode && progress && !characterIdentity && !(progress as any).identityChosen
  });
  
  if (!isTestMode && progress && !characterIdentity && !(progress as any).identityChosen) {
    console.log('Showing character identity selection');
    // Extract movie title from story title (remove " Interactive Story" suffix)
    const extractedMovieTitle = story?.title?.replace(/ Interactive Story$/, '') || "Current Story";
    console.log('Using movie title for character selection:', extractedMovieTitle);
    console.log('Story object:', story);
    
    return (
      <CharacterIdentitySelection
        storyId={parseInt(currentStoryId || '0')}
        playerId={currentPlayer?.id || 1}
        movieTitle={movieData?.title || extractedMovieTitle}
        onIdentitySelected={handleIdentitySelected}
      />
    );
  }

  // Parse scenes from story data - handle test mode differently
  let scenes: Scene[] = [];
  let currentScene: Scene | undefined;
  let needsNextScene = false;

  if (isTestMode && testData) {
    // In test mode, use the preview scene from test data
    scenes = [testData.previewScene];
    currentScene = testData.previewScene;
  } else {
    // Normal mode - parse scenes from story data
    scenes = Array.isArray(currentStory.scenes) 
      ? currentStory.scenes 
      : typeof currentStory.scenes === 'string' 
        ? JSON.parse(currentStory.scenes) 
        : [];
    currentScene = scenes.find(scene => scene.id === progress?.currentScene);
    needsNextScene = !currentScene && progress && (progress.currentScene || 0) > 1;
  }

  // Show loading during mutation
  if (makeDecisionMutation.isPending || createProgressMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Processing your choice...</p>
        </div>
      </div>
    );
  }

  // Create initial progress if none exists and not in test mode
  if (!isTestMode && currentStory && currentPlayer && !progress && !progressLoading) {
    const initialEmotionalState: EmotionalState = {
      suspicion: 0,
      trust: 50,
      determination: 40,
      fear: 0,
      confidence: 60,
      honor: 70,
      influence: 30,
      reputation: 50
    };

    const initialStats: PlayerStats = {
      decisions: 0,
      alliances: 0,
      betrayals: 0,
      discoveries: 0,
      legendaryActs: 0,
      generationalImpact: 0
    };

    createProgressMutation.mutate({
      currentScene: 1,
      progressPercentage: 0,
      decisions: [],
      emotionalState: initialEmotionalState,
      stats: initialStats,
      playerId: currentPlayer.id,
      storyId: parseInt(currentStoryId || '0')
    });

    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Initializing your legend...</p>
        </div>
      </div>
    );
  }

  // If we need a next scene but don't have one, show loading
  if (needsNextScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Generating next chapter...</p>
        </div>
      </div>
    );
  }

  // Find the current scene to display
  if (!currentScene && scenes.length > 0) {
    currentScene = scenes[0]; // Default to first scene
  }

  // If no scenes exist and we have character identity, show button to generate opening scene
  if (!currentScene && scenes.length === 0 && characterIdentity && progress && !generateOpeningSceneMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4">
            ⟳
          </div>
          <p className="text-gray-300 mb-6">Ready to begin your legend...</p>
          <button 
            onClick={() => {
              console.log('Manual opening scene generation triggered');
              generateOpeningSceneMutation.mutate();
            }}
            className="bg-cinema-gold text-cinema-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
          >
            Begin Your Legend
          </button>
        </div>
      </div>
    );
  }

  // Show loading while generating opening scene
  if (generateOpeningSceneMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Beginning your legend...</p>
        </div>
      </div>
    );
  }

  if (!currentScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">Scene not found</p>
        </div>
      </div>
    );
  }

  // Extract current emotional state and stats from progress
  const currentEmotionalState: EmotionalState = (progress?.emotionalState || {}) as EmotionalState;
  const currentStats: PlayerStats = (progress?.stats || {}) as PlayerStats;

  return (
    <div className="min-h-screen bg-cinema-black">
      <EnhancedStoryScene
        scene={currentScene}
        emotionalState={currentEmotionalState}
        playerStats={currentStats}
        characterIdentity={characterIdentity}
        onChoiceSelected={(choice) => {
          console.log('Choice selected:', choice);
          makeDecisionMutation.mutate({ choice });
        }}
        onCustomChoice={(customText) => {
          console.log('Custom choice submitted:', customText);
          makeDecisionMutation.mutate({ customChoice: customText });
        }}
        isTestMode={isTestMode}
      />
    </div>
  );
}