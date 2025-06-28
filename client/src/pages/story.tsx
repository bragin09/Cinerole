import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { EnhancedStoryScene } from "@/components/enhanced-story-scene";
import { useToast } from "@/hooks/use-toast";
import type { Story, StoryProgress, Choice, Scene, EmotionalState, PlayerStats } from "@shared/schema";

export default function StoryPage() {
  // All hooks at the top level - never conditional
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { currentPlayer } = useGameStore();
  const [choiceHistory, setChoiceHistory] = useState<Choice[]>([]);
  const [autoRefreshTrigger, setAutoRefreshTrigger] = useState(0);

  // Parse URL parameters early
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('movieId');
  const pathParts = location.split('/');
  const storyIdFromPath = pathParts[2];
  const storyId = storyIdFromPath || urlParams.get('story');



  // Always call all queries - use enabled to control execution
  const { data: story, isLoading: storyLoading, refetch: refetchStory } = useQuery<Story>({
    queryKey: [`/api/stories/${storyId || 'none'}`],
    enabled: !!storyId,
    queryFn: async () => {
      const response = await fetch(`/api/stories/${storyId}?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch story');
      return response.json();
    },
  });

  const { data: stories, isLoading: storiesLoading } = useQuery<Story[]>({
    queryKey: [`/api/movies/${movieId || 'none'}/stories`],
    enabled: !!movieId && !storyId,
  });

  const currentStory = story || stories?.[0];
  const currentStoryId = currentStory?.id?.toString() || storyId || '1';

  const { data: progress, isLoading: progressLoading, refetch: refetchProgress } = useQuery<StoryProgress>({
    queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`],
    enabled: !!currentPlayer && !!currentStoryId,
    queryFn: async () => {
      const response = await fetch(`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
  });

  // Decision mutation with automatic progression
  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice, sceneId }: { choice: Choice; sceneId: number }) => {
      // Record the decision
      const decisionResponse = await fetch(`/api/stories/${currentStoryId}/decisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId,
          choiceId: choice.id,
          choiceText: choice.text,
          emotionalImpact: choice.emotionalImpact,
          playerId: currentPlayer?.id || 1,
        }),
      });

      if (!decisionResponse.ok) throw new Error('Failed to record decision');

      // Generate next scene
      const nextSceneResponse = await fetch(`/api/stories/${currentStoryId}/next-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene: {
            id: sceneId,
            title: "Current Scene",
            location: "Current Location", 
            narrative: "Current narrative",
            choices: [choice],
          },
          chosenAction: choice,
          emotionalState: progress?.emotionalState || {
            suspicion: 0, trust: 50, determination: 40, fear: 0,
            confidence: 60, honor: 70, influence: 30, reputation: 50
          },
          playerStats: progress?.stats || {
            decisions: 0, alliances: 0, betrayals: 0, discoveries: 0,
            legendaryActs: 0, generationalImpact: 0
          },
          storyContext: currentStory?.description || "Story context"
        }),
      });

      if (!nextSceneResponse.ok) throw new Error('Failed to generate next scene');
      const nextSceneData = await nextSceneResponse.json();
      return { decision: await decisionResponse.json(), nextScene: nextSceneData };
    },
    onSuccess: (data, variables) => {
      setChoiceHistory(prev => [...prev, variables.choice]);
      
      // Trigger automatic refresh after a short delay
      setTimeout(() => {
        setAutoRefreshTrigger(prev => prev + 1);
      }, 1500);
      
      toast({
        title: "Choice Made",
        description: "Your story continues...",
      });
    },
    onError: (error) => {
      console.error('Decision error:', error);
      toast({
        title: "Error",
        description: "Failed to process your choice. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefreshTrigger > 0) {
      const refreshData = async () => {
        try {
          await Promise.all([
            refetchStory(),
            refetchProgress()
          ]);
          // Scroll to top of page when new scene loads
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
          console.error('Auto-refresh failed:', error);
        }
      };
      refreshData();
    }
  }, [autoRefreshTrigger, refetchStory, refetchProgress]);

  // Early returns after all hooks
  if (storyLoading || storiesLoading || progressLoading) {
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

  // If no progress exists, create it automatically
  const createProgressMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: currentPlayer?.id,
          storyId: parseInt(currentStoryId),
          currentScene: 1,
          emotionalState: {
            suspicion: 0, trust: 50, determination: 40, fear: 0,
            confidence: 60, honor: 70, influence: 30, reputation: 50
          },
          stats: {
            decisions: 0, alliances: 0, betrayals: 0, discoveries: 0,
            legendaryActs: 0, generationalImpact: 0
          }
        })
      });
      if (!response.ok) throw new Error('Failed to create progress');
      return response.json();
    },
    onSuccess: () => {
      refetchProgress();
      toast({
        title: "Story Started",
        description: "Your adventure begins...",
      });
    }
  });

  // Auto-create progress if it doesn't exist
  useEffect(() => {
    if (currentStory && currentPlayer && !progress && !progressLoading && !createProgressMutation.isPending) {
      createProgressMutation.mutate();
    }
  }, [currentStory, currentPlayer, progress, progressLoading]);

  if (!progress && !createProgressMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Initializing your story...</p>
        </div>
      </div>
    );
  }

  // Parse scenes from story data
  const scenes: Scene[] = Array.isArray(currentStory.scenes) 
    ? currentStory.scenes 
    : typeof currentStory.scenes === 'string' 
      ? JSON.parse(currentStory.scenes) 
      : [];
  const currentScene = scenes.find(scene => scene.id === progress.currentScene);
  const needsNextScene = !currentScene && progress.currentScene > 1;

  // Show loading during mutation
  if (makeDecisionMutation.isPending) {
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

  // Show loading when waiting for next scene
  if (needsNextScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Loading next scene...</p>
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

  const handleChoiceSelect = (choice: Choice) => {
    makeDecisionMutation.mutate({
      choice,
      sceneId: currentScene.id,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cinema-black via-cinema-dark to-cinema-black">
      <div className="container mx-auto px-4 py-8">
        <EnhancedStoryScene
          scene={currentScene}
          emotionalState={progress.emotionalState as EmotionalState}
          stats={progress.stats as PlayerStats}
          progress={(progress.currentScene / 10) * 100}
          onChoiceSelect={handleChoiceSelect}
          isLoading={makeDecisionMutation.isPending}
          directorStyle="nolan"
        />
      </div>
    </div>
  );
}