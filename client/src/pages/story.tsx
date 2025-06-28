import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { EnhancedStoryScene } from "@/components/enhanced-story-scene";
import { PlayerIdentityForm } from "@/components/player-identity-form";
import { StoryAtmosphere } from "@/components/story-atmosphere";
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
  const [playerIdentity, setPlayerIdentity] = useState<{
    name: string;
    origin: string;
    motivation: string;
  } | null>(null);
  const [showIdentityForm, setShowIdentityForm] = useState(true);

  // Parse URL parameters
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

  // Create progress mutation - at top level
  const createProgressMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: currentPlayer?.id,
          storyId: parseInt(currentStoryId),
          currentScene: 1,
          decisions: [], // Required array field for decision history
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

  const makeDecisionMutation = useMutation({
    mutationFn: async ({ choice }: { choice: Choice }) => {
      const decisionResponse = await fetch(`/api/stories/${currentStoryId}/decisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: currentPlayer?.id,
          storyProgressId: progress?.id,
          sceneId: progress?.currentScene || 1,
          choiceId: choice.id,
          choiceText: choice.text,
          emotionalImpact: choice.emotionalImpact || {}
        }),
      });

      const nextSceneResponse = await fetch(`/api/stories/${currentStoryId}/next-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene: {
            id: progress?.currentScene || 1,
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

      if (!nextSceneResponse.ok) {
        const errorText = await nextSceneResponse.text();
        console.error('Next scene response error:', errorText);
        throw new Error('Failed to generate next scene');
      }
      const nextSceneData = await nextSceneResponse.json();
      console.log('Next scene data received:', nextSceneData);
      
      if (!decisionResponse.ok) {
        const errorText = await decisionResponse.text();
        console.error('Decision response error:', errorText);
        throw new Error('Failed to record decision');
      }
      const decisionData = await decisionResponse.json();
      
      return { decision: decisionData, nextScene: nextSceneData };
    },
    onSuccess: (data, variables) => {
      setChoiceHistory(prev => [...prev, variables.choice]);
      
      // Update the story with the new scene data
      if (data.nextScene) {
        // Update the story scenes with the new scene
        queryClient.setQueryData([`/api/stories/${currentStoryId}`], (oldData: any) => {
          if (!oldData) return oldData;
          
          const existingScenes = Array.isArray(oldData.scenes) 
            ? oldData.scenes 
            : typeof oldData.scenes === 'string' 
              ? JSON.parse(oldData.scenes) 
              : [];
          
          // Add the new scene
          const newScenes = [...existingScenes, data.nextScene];
          
          return {
            ...oldData,
            scenes: newScenes
          };
        });
        
        // Update progress to point to the new scene
        const newSceneId = data.nextScene.id;
        queryClient.setQueryData([`/api/players/${currentPlayer?.id}/stories/${currentStoryId}/progress`], (oldProgress: any) => {
          if (!oldProgress) return oldProgress;
          
          return {
            ...oldProgress,
            currentScene: newSceneId
          };
        });
      }
      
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

  // Auto-create progress if it doesn't exist
  useEffect(() => {
    if (currentStory && currentPlayer && !progress && !progressLoading && !createProgressMutation.isPending && playerIdentity) {
      createProgressMutation.mutate();
    }
  }, [currentStory, currentPlayer, progress, progressLoading, playerIdentity]);

  // Handle identity form submission
  const handleIdentitySubmit = (identity: { name: string; origin: string; motivation: string }) => {
    setPlayerIdentity(identity);
    setShowIdentityForm(false);
    toast({
      title: "Identity Recorded",
      description: `Welcome to the story, ${identity.name}`,
    });
  };

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefreshTrigger > 0) {
      refetchStory();
      refetchProgress();
    }
  }, [autoRefreshTrigger, refetchStory, refetchProgress]);

  // Loading state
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

  // Show identity form if player hasn't defined themselves yet
  if (showIdentityForm) {
    return <PlayerIdentityForm onSubmit={handleIdentitySubmit} movieTitle={currentStory.title} />;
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

  // Parse scenes from story data
  const scenes: Scene[] = Array.isArray(currentStory.scenes) 
    ? currentStory.scenes 
    : typeof currentStory.scenes === 'string' 
      ? JSON.parse(currentStory.scenes) 
      : [];
  const currentScene = scenes.find(scene => scene.id === progress?.currentScene);
  const needsNextScene = !currentScene && progress && progress.currentScene > 1;

  // Auto-generate missing scene if needed
  useEffect(() => {
    if (needsNextScene && !makeDecisionMutation.isPending) {
      console.log('Auto-generating missing scene for scene ID:', progress?.currentScene);
      // Create a fallback scene immediately
      const fallbackScene = {
        id: progress?.currentScene || 1,
        title: "Story Continues",
        location: "Your journey continues",
        narrative: "The story unfolds as your previous choices shape the path ahead. Each decision has brought you closer to understanding the deeper truth at the heart of this tale.",
        choices: [
          { id: "continue_1", text: "Move forward", description: "Continue the story", riskLevel: "low", type: "analytical", emotionalImpact: { determination: 5 } },
          { id: "continue_2", text: "Look around", description: "Observe your surroundings", riskLevel: "low", type: "diplomatic", emotionalImpact: { trust: 5 } },
          { id: "continue_3", text: "Take action", description: "Make a bold move", riskLevel: "medium", type: "aggressive", emotionalImpact: { confidence: 8 } },
          { id: "continue_4", text: "Help others", description: "Focus on those around you", riskLevel: "low", type: "sacrificial", emotionalImpact: { honor: 10 } }
        ]
      };

      // Update the story cache immediately
      queryClient.setQueryData([`/api/stories/${currentStoryId}`], (oldData: any) => {
        if (!oldData) return oldData;
        
        const existingScenes = Array.isArray(oldData.scenes) 
          ? oldData.scenes 
          : typeof oldData.scenes === 'string' 
            ? JSON.parse(oldData.scenes) 
            : [];
        
        // Add the fallback scene if it doesn't exist
        const sceneExists = existingScenes.find((s: any) => s.id === fallbackScene.id);
        if (!sceneExists) {
          const newScenes = [...existingScenes, fallbackScene];
          return {
            ...oldData,
            scenes: newScenes
          };
        }
        return oldData;
      });
    }
  }, [needsNextScene, progress?.currentScene, makeDecisionMutation.isPending]);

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

  // If no current scene, use the first scene
  const sceneToDisplay = currentScene || scenes[0];

  if (!sceneToDisplay) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">No scenes available for this story</p>
        </div>
      </div>
    );
  }

  const handleChoice = (choice: Choice) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    makeDecisionMutation.mutate({ choice });
  };

  const defaultEmotionalState: EmotionalState = {
    suspicion: 0, trust: 50, determination: 40, fear: 0,
    confidence: 60, honor: 70, influence: 30, reputation: 50
  };

  const defaultPlayerStats: PlayerStats = {
    decisions: 0, alliances: 0, betrayals: 0, discoveries: 0,
    legendaryActs: 0, generationalImpact: 0
  };

  const currentEmotionalState: EmotionalState = (progress?.emotionalState as EmotionalState) || defaultEmotionalState;
  const currentPlayerStats: PlayerStats = (progress?.stats as PlayerStats) || defaultPlayerStats;

  return (
    <StoryAtmosphere 
      emotionalState={currentEmotionalState}
      directorStyle="nolan"
    >
      <EnhancedStoryScene
        scene={sceneToDisplay}
        emotionalState={currentEmotionalState}
        stats={currentPlayerStats}
        progress={(progress?.currentScene || 1) * 10}
        onChoiceSelect={handleChoice}
        isLoading={makeDecisionMutation.isPending}
        directorStyle="nolan"
      />
    </StoryAtmosphere>
  );
}