import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { EnhancedStoryScene } from "@/components/enhanced-story-scene";
import { EnhancedChoiceSystem } from "@/components/enhanced-choice-system";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Story, StoryProgress, Choice, Scene, EmotionalState, PlayerStats, PlayerArchetype } from "@shared/schema";

export default function StoryPage() {
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { currentPlayer, currentProgress, setCurrentProgress } = useGameStore();
  const [choiceHistory, setChoiceHistory] = useState<Choice[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [forceRefresh, setForceRefresh] = useState(0);
  const [lastMutationTime, setLastMutationTime] = useState(0);

  // Parse URL parameters from window.location.search
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('movieId');
  const storyId = urlParams.get('story');

  // Always fetch the story directly by storyId when provided
  const { data: story, isLoading: storyLoading } = useQuery<Story>({
    queryKey: [`/api/stories/${storyId}`],
    enabled: !!storyId,
    queryFn: async () => {
      // Bypass cache with timestamp
      const response = await fetch(`/api/stories/${storyId}?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch story');
      return response.json();
    },
  });

  // Fetch story by movieId only as fallback
  const { data: stories, isLoading: storiesLoading } = useQuery<Story[]>({
    queryKey: [`/api/movies/${movieId}/stories`],
    enabled: !!movieId && !storyId,
  });

  // Use the direct story or first story from movieId query
  const currentStory = story || stories?.[0];
  const currentStoryId = currentStory?.id?.toString() || storyId || (currentProgress?.storyId.toString()) || '1';

  const { data: progress, isLoading: progressLoading } = useQuery<StoryProgress>({
    queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`],
    enabled: !!currentPlayer && !!currentStoryId,
    queryFn: async () => {
      // Bypass cache with timestamp
      const response = await fetch(`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
  });



  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice, sceneId }: { choice: Choice; sceneId: number }) => {
      // First, record the decision
      const decisionResponse = await apiRequest("POST", `/api/stories/${currentStoryId}/decisions`, {
        playerId: currentPlayer?.id || 1,
        sceneId,
        choiceId: choice.id,
        choiceText: choice.text,
        emotionalImpact: choice.emotionalImpact,
        nextScene: sceneId + 1
      });

      // Generate the next scene dynamically with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      try {
        const nextSceneResponse = await fetch(`/api/stories/${currentStoryId}/next-scene`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentScene: currentScene,
            chosenAction: choice,
            emotionalState: progress?.emotionalState || {},
            playerStats: progress?.stats || {},
            storyContext: `Player has made ${(progress?.stats as any)?.decisions || 0} decisions in "${currentStory?.title}"`
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!nextSceneResponse.ok) {
          throw new Error(`Failed to generate next scene: ${nextSceneResponse.status}`);
        }

        const nextSceneData = await nextSceneResponse.json();
        return { decision: decisionResponse, nextScene: nextSceneData };
      } catch (error: unknown) {
        clearTimeout(timeoutId);
        if ((error as Error)?.name === 'AbortError') {
          throw new Error('Story generation timed out. Please try again.');
        }
        throw error;
      }
    },
    onSuccess: async () => {
      // Immediately reset transition state
      setIsTransitioning(false);
      
      // Force refresh both queries
      await Promise.all([
        queryClient.refetchQueries({ 
          queryKey: [`/api/stories/${currentStoryId}`] 
        }),
        queryClient.refetchQueries({ 
          queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] 
        })
      ]);
      
      // Force component refresh with timestamp
      setForceRefresh(prev => prev + 1);
      setLastMutationTime(Date.now());
      
      // Aggressive failsafe - ensure loading state is cleared after short delay
      setTimeout(() => {
        setIsTransitioning(false);
      }, 500);
      
      // Force invalidate all related queries to ensure fresh data
      queryClient.invalidateQueries({ 
        queryKey: [`/api/stories`] 
      });
      queryClient.invalidateQueries({ 
        queryKey: [`/api/players`] 
      });
      
      // Force remove from cache and refetch
      queryClient.removeQueries({ 
        queryKey: [`/api/stories/${currentStoryId}`] 
      });
      queryClient.removeQueries({ 
        queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] 
      });
      
      // Clear all query cache and force fresh data fetch
      queryClient.clear();
      
      // Wait briefly then force reload to ensure fresh data
      setTimeout(() => {
        window.location.reload();
      }, 200);
      
      toast({
        title: "Your Legend Continues",
        description: "The story evolves based on your choice...",
      });
    },
    onError: (error) => {
      console.error('Decision error:', error);
      setIsTransitioning(false); // Reset loading state on error
      
      // Force clear loading state after error
      setTimeout(() => {
        setIsTransitioning(false);
      }, 100);
      
      toast({
        title: "Story Weaving Failed",
        description: "Could not continue the narrative. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      // Always clear loading state when mutation settles (success or error)
      setTimeout(() => {
        setIsTransitioning(false);
      }, 1000);
    }
  });

  const handleChoiceSelect = (choice: Choice) => {
    if (!currentStory || !progress || makeDecisionMutation.isPending) return;

    setIsTransitioning(true);
    setChoiceHistory(prev => [...prev, choice]);
    const currentSceneId = progress.currentScene;
    
    // Safety timeout to prevent infinite loading
    const safetyTimeout = setTimeout(() => {
      setIsTransitioning(false);
      queryClient.refetchQueries({ queryKey: [`/api/stories/${currentStoryId}`] });
      queryClient.refetchQueries({ queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] });
    }, 30000); // 30 second maximum loading time
    
    makeDecisionMutation.mutate({ 
      choice, 
      sceneId: currentSceneId 
    }, {
      onSettled: () => {
        clearTimeout(safetyTimeout);
      }
    });
  };

  const handleNextScene = (nextScene: Scene) => {
    toast({
      title: "Story Continues",
      description: "AI has generated the next chapter of your legend"
    });
    
    queryClient.invalidateQueries({ queryKey: [`/api/stories/${currentStoryId}`] });
  };

  const isLoading = (movieId ? storiesLoading : storyLoading) || progressLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            <i className="fas fa-play"></i>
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
          <h2 className="text-2xl font-cinematic text-cinema-gold mb-4">Story Not Found</h2>
          <p className="text-gray-300">The story you're looking for doesn't exist or couldn't be loaded.</p>
        </div>
      </div>
    );
  }

  // If no progress exists, create default progress
  if (!progress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            <i className="fas fa-play"></i>
          </div>
          <p className="text-gray-300">Initializing your legend...</p>
        </div>
      </div>
    );
  }

  // Parse scenes from JSON if needed
  const scenes = Array.isArray(currentStory.scenes) 
    ? currentStory.scenes as Scene[]
    : JSON.parse(currentStory.scenes as string) as Scene[];
  
  let currentScene = scenes.find(scene => scene.id === progress.currentScene);

  // If no scene exists for the current progress, we need to generate the next scene
  // This happens when the story progresses beyond the initially generated scenes
  const needsNextScene = !currentScene && progress.currentScene > 1;

  // Only show loading if mutation is pending - not if we're just transitioning
  const showLoading = makeDecisionMutation.isPending;



  // Mutation to update progress to next scene
  const continueStoryMutation = useMutation({
    mutationFn: async () => {
      // Update progress to the next scene
      const response = await fetch(`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene: (progress?.currentScene || 1) + 1
        }),
      });
      
      if (!response.ok) throw new Error('Failed to update progress');
      return response.json();
    },
    onSuccess: (updatedProgress) => {
      // Update the store and invalidate queries
      setCurrentProgress(updatedProgress);
      queryClient.invalidateQueries({ queryKey: [`/api/stories/${currentStoryId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] });
    },
  });

  // Show continue button when scene data becomes stale after choice
  if (needsNextScene && !makeDecisionMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4">
            ⟳
          </div>
          <h2 className="text-xl text-cinema-gold mb-4">Continue Your Legend</h2>
          <p className="text-gray-300 mb-6">
            Your next scene is ready. Click to continue your story.
          </p>
          <button
            onClick={() => continueStoryMutation.mutate()}
            disabled={continueStoryMutation.isPending}
            className="px-6 py-3 bg-cinema-gold text-cinema-black rounded-lg font-semibold hover:bg-cinema-gold/90 disabled:opacity-50"
          >
            {continueStoryMutation.isPending ? 'Loading...' : 'Continue Story'}
          </button>
        </div>
      </div>
    );
  }

  if (showLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            <i className="fas fa-feather"></i>
          </div>
          <p className="text-gray-300">Weaving the next chapter of your legend...</p>
        </div>
      </div>
    );
  }

  if (!currentScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-cinematic text-cinema-gold mb-4">Story Complete</h2>
          <p className="text-gray-300">You've reached the end of this chapter. More content coming soon!</p>
        </div>
      </div>
    );
  }

  // Sample archetype for demo purposes
  const currentArchetype: PlayerArchetype = {
    id: "redeemer",
    name: "Redeemer",
    description: "One who seeks to right the wrongs of the past",
    traits: ["Compassionate", "Just", "Hopeful", "Healing"],
    progressPercent: 35
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <div className="py-12 px-6">
        <div className="border border-gray-700 rounded-lg p-6 mb-8 bg-gray-900/50">
          <EnhancedStoryScene
            scene={currentScene}
            emotionalState={progress?.emotionalState as EmotionalState}
            stats={progress?.stats as PlayerStats}
            progress={progress?.progressPercentage || 0}
            archetype={currentArchetype}
            onChoiceSelect={handleChoiceSelect}
            isLoading={makeDecisionMutation.isPending || isTransitioning}
            directorStyle="nolan"
          />
        </div>
        
        {/* Enhanced Choice System with Custom Input */}
        <div className="mt-8 max-w-4xl mx-auto">
          <div className="border border-gray-700 rounded-lg p-4 bg-gray-900/50">
            <EnhancedChoiceSystem
              choices={currentScene?.choices || []}
              onChoiceSelect={handleChoiceSelect}
              isLoading={makeDecisionMutation.isPending || isTransitioning}
              allowCustomInput={true}
            />
          </div>
        </div>


      </div>
    </div>
  );
}
