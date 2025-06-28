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

  // Always call all queries and mutations at top level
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

  // Create progress mutation - always declared at top level
  const createProgressMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: currentPlayer?.id,
          storyId: parseInt(currentStoryId),
          currentScene: 1,
          decisions: [],
          emotionalState: {
            suspicion: 0, trust: 50, determination: 40, fear: 0,
            confidence: 60, honor: 70, influence: 30, reputation: 50
          },
          progressPercentage: 0,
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

  // Generate next scene mutation - must be at top level
  const generateNextSceneMutation = useMutation({
    mutationFn: async () => {
      if (!currentStory || !progress || !choiceHistory.length) {
        throw new Error('Missing required data for scene generation');
      }

      const lastChoice = choiceHistory[choiceHistory.length - 1];
      const scenes: Scene[] = Array.isArray(currentStory.scenes) 
        ? currentStory.scenes 
        : typeof currentStory.scenes === 'string' 
          ? JSON.parse(currentStory.scenes) 
          : [];
      const lastScene = scenes.find(scene => scene.id === progress.currentScene - 1);
      
      if (!lastScene || !lastChoice) {
        throw new Error('Cannot generate scene without previous context');
      }

      const response = await fetch(`/api/stories/${currentStory.id}/next-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene: lastScene,
          chosenAction: lastChoice,
          emotionalState: progress.emotionalState,
          playerStats: progress.stats,
          storyContext: currentStory.description
        }),
      });

      if (!response.ok) throw new Error('Failed to generate next scene');
      return response.json();
    },
    onSuccess: (newScene: Scene) => {
      // Add the new scene to story data and refresh
      const scenes: Scene[] = Array.isArray(currentStory.scenes) 
        ? currentStory.scenes 
        : typeof currentStory.scenes === 'string' 
          ? JSON.parse(currentStory.scenes) 
          : [];
      const updatedScenes = [...scenes, newScene];
      queryClient.setQueryData([`/api/stories/${currentStory?.id}`], {
        ...currentStory,
        scenes: updatedScenes
      });
      
      toast({
        title: "Scene Generated",
        description: "Your story continues...",
      });
    },
    onError: (error) => {
      console.error('Scene generation error:', error);
      toast({
        title: "Error", 
        description: "Failed to generate next scene. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Decision mutation
  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice }: { choice: Choice }) => {
      if (!currentPlayer || !currentStory || !progress) {
        throw new Error('Missing required data');
      }

      // Record the decision
      const decisionResponse = await fetch(`/api/stories/${currentStory.id}/decisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyProgressId: progress.id,
          sceneId: progress.currentScene,
          choiceId: choice.id,
          choiceText: choice.text,
          emotionalImpact: choice.emotionalImpact,
        }),
      });

      if (!decisionResponse.ok) throw new Error('Failed to record decision');

      // Update progress to next scene
      const nextSceneNumber = progress.currentScene + 1;
      const progressUpdateResponse = await fetch(`/api/progress/${progress.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene: nextSceneNumber,
          progressPercentage: Math.round(Math.min(100, (nextSceneNumber / 8) * 100))
        }),
      });

      if (!progressUpdateResponse.ok) throw new Error('Failed to update progress');
      
      return { 
        decision: await decisionResponse.json(), 
        updatedProgress: await progressUpdateResponse.json() 
      };
    },
    onSuccess: (data, variables) => {
      setChoiceHistory(prev => [...prev, variables.choice]);
      
      // Force refresh the progress data
      refetchProgress();
      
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
    },
  });

  // Auto-create progress effect - always declared at top level
  useEffect(() => {
    if (currentStory && currentPlayer && !progress && !progressLoading && !createProgressMutation.isPending) {
      createProgressMutation.mutate();
    }
  }, [currentStory, currentPlayer, progress, progressLoading, createProgressMutation]);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefreshTrigger > 0) {
      refetchStory();
      refetchProgress();
    }
  }, [autoRefreshTrigger, refetchStory, refetchProgress]);

  // Loading states
  if (storyLoading || storiesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black flex items-center justify-center">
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

  if (!progress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Creating progress...</p>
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

  // Auto-generate scene when needed - using the mutation defined at top level
  useEffect(() => {
    if (needsNextScene && !generateNextSceneMutation.isPending && !generateNextSceneMutation.isSuccess) {
      generateNextSceneMutation.mutate();
    }
  }, [needsNextScene, generateNextSceneMutation.isPending]);

  // Show loading when waiting for next scene
  if (needsNextScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Generating next scene...</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black">
      <EnhancedStoryScene
        scene={currentScene}
        emotionalState={progress.emotionalState}
        stats={progress.stats}
        progress={progress.progressPercentage}
        onChoiceSelect={(choice) => makeDecisionMutation.mutate({ choice })}
        isLoading={makeDecisionMutation.isPending}
      />
    </div>
  );
}