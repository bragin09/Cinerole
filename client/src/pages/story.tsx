import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { EnhancedStoryScene } from "@/components/enhanced-story-scene";
import { EnhancedChoiceSystem } from "@/components/enhanced-choice-system";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Story, StoryProgress, Choice, Scene, EmotionalState, PlayerStats } from "@shared/schema";

export default function StoryPage() {
  // All hooks at the top level - never conditional
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { currentPlayer, currentProgress, setCurrentProgress } = useGameStore();
  const [choiceHistory, setChoiceHistory] = useState<Choice[]>([]);

  // Parse URL parameters from both path and query
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('movieId');
  
  // Extract story ID from URL path (e.g., /story/37) or query params
  const pathParts = location.split('/');
  const storyIdFromPath = pathParts[2]; // /story/37 -> pathParts[2] = "37"
  const storyId = storyIdFromPath || urlParams.get('story');

  // Always call all queries - use enabled to control execution
  const { data: story, isLoading: storyLoading } = useQuery<Story>({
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

  // Determine current story and ID
  const currentStory = story || stories?.[0];
  const currentStoryId = currentStory?.id?.toString() || storyId || '1';

  const { data: progress, isLoading: progressLoading } = useQuery<StoryProgress>({
    queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`],
    enabled: !!currentPlayer && !!currentStoryId,
    queryFn: async () => {
      const response = await fetch(`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
  });

  // Always define mutations at top level
  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice, sceneId }: { choice: Choice; sceneId: number }) => {
      if (!currentStory || !progress) throw new Error('Missing story or progress data');
      
      // Record the decision
      const decisionResponse = await apiRequest("POST", `/api/stories/${currentStoryId}/decisions`, {
        playerId: currentPlayer?.id || 1,
        sceneId,
        choiceId: choice.id,
        choiceText: choice.text,
        emotionalImpact: choice.emotionalImpact,
        nextScene: sceneId + 1
      });

      // Parse current scene for next scene generation
      const scenes = Array.isArray(currentStory.scenes) 
        ? currentStory.scenes as Scene[]
        : JSON.parse(currentStory.scenes as string) as Scene[];
      const currentScene = scenes.find(scene => scene.id === sceneId);

      // Generate next scene
      const nextSceneResponse = await fetch(`/api/stories/${currentStoryId}/next-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene,
          chosenAction: choice,
          emotionalState: progress.emotionalState || {},
          playerStats: progress.stats || {},
          storyContext: `Player has made ${(progress.stats as any)?.decisions || 0} decisions in "${currentStory.title}"`
        }),
      });

      if (!nextSceneResponse.ok) {
        throw new Error('Failed to generate next scene');
      }

      const nextSceneData = await nextSceneResponse.json();
      return { decision: decisionResponse, nextScene: nextSceneData };
    },
    onSuccess: (data, variables) => {
      setChoiceHistory(prev => [...prev, variables.choice]);
      
      // Update progress to next scene
      const updatedProgress = {
        ...progress!,
        currentScene: variables.sceneId + 1,
        progressPercentage: Math.min(100, ((variables.sceneId + 1) / 10) * 100)
      };
      
      setCurrentProgress(updatedProgress);
      
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: [`/api/stories/${currentStoryId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] });
      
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

  const continueStoryMutation = useMutation({
    mutationFn: async () => {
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
      setCurrentProgress(updatedProgress);
      queryClient.invalidateQueries({ queryKey: [`/api/stories/${currentStoryId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`] });
    },
  });

  // Early returns after all hooks
  if (storyLoading || storiesLoading || progressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ◆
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
          <h2 className="text-2xl text-cinema-gold mb-4">Story Not Found</h2>
          <p className="text-gray-300">Unable to load the requested story.</p>
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-cinema-gold mb-4">Progress Not Found</h2>
          <p className="text-gray-300">Unable to load your story progress.</p>
        </div>
      </div>
    );
  }

  // Parse scenes
  const scenes = Array.isArray(currentStory.scenes) 
    ? currentStory.scenes as Scene[]
    : JSON.parse(currentStory.scenes as string) as Scene[];
  
  const currentScene = scenes.find(scene => scene.id === progress.currentScene);
  const needsNextScene = !currentScene && progress.currentScene > 1;

  // Show continue button when scene data becomes stale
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

  if (!currentScene) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-cinema-gold mb-4">Scene Not Found</h2>
          <p className="text-gray-300">Current scene data is not available.</p>
        </div>
      </div>
    );
  }

  const handleChoiceSelect = (choice: Choice) => {
    if (makeDecisionMutation.isPending) return;
    
    makeDecisionMutation.mutate({
      choice,
      sceneId: currentScene.id
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
      <div className="container mx-auto px-4 py-8">
        <EnhancedStoryScene
          scene={currentScene}
          emotionalState={progress.emotionalState as EmotionalState}
          stats={progress.stats as PlayerStats}
          progress={progress.progressPercentage}
          onChoiceSelect={handleChoiceSelect}
          isLoading={makeDecisionMutation.isPending}
          directorStyle="nolan"
        />
      </div>
    </div>
  );
}