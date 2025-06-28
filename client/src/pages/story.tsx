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
  // All hooks at the top level - never conditional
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
  const pathParts = location.split('/');
  const isTestMode = pathParts[2] === 'test';
  const storyIdFromPath = isTestMode ? pathParts[3] : pathParts[2];
  const storyId = storyIdFromPath || urlParams.get('story');
  
  console.log('Story page debug:', {
    location,
    pathParts,
    storyIdFromPath,
    movieId,
    storyId,
    isTestMode
  });

  // Test mode: Get preview data from test endpoint
  const { data: testData, isLoading: testLoading, error: testError } = useQuery({
    queryKey: [`/api/community/stories/${storyId}/test-data`],
    enabled: isTestMode && !!storyId,
    queryFn: async () => {
      console.log('Looking for test data for story:', storyId);
      // Get test data from localStorage or session storage (set by test endpoint)
      const stored = sessionStorage.getItem(`test-story-${storyId}`);
      console.log('Found stored test data:', stored ? 'YES' : 'NO');
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('Parsed test data:', parsed);
        return parsed;
      }
      throw new Error('Test data not found');
    },
  });

  // First, try to get stories by movie ID (when coming from library)
  const { data: stories, isLoading: storiesLoading } = useQuery<Story[]>({
    queryKey: [`/api/movies/${storyIdFromPath}/stories`],
    enabled: !!storyIdFromPath && !isTestMode,
    queryFn: async () => {
      console.log(`Fetching stories for movie ID: ${storyIdFromPath}`);
      const response = await fetch(`/api/movies/${storyIdFromPath}/stories?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch stories for movie');
      return response.json();
    },
  });

  // If we have a specific story ID in query params, fetch that story directly
  const { data: story, isLoading: storyLoading, refetch: refetchStory } = useQuery<Story>({
    queryKey: [`/api/stories/${storyId || 'none'}`],
    enabled: !!storyId && !storyIdFromPath && !isTestMode,
    queryFn: async () => {
      const response = await fetch(`/api/stories/${storyId}?t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch story');
      return response.json();
    },
  });

  // Handle currentStory for test mode
  let currentStory;
  let currentStoryId;
  
  if (isTestMode && testData) {
    // In test mode, create a mock story object from test data
    currentStory = {
      id: testData.storyId,
      title: testData.title,
      description: testData.description,
      scenes: [testData.previewScene], // Use the preview scene
      movieId: 0, // Not applicable in test mode
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    currentStoryId = testData.storyId.toString();
  } else {
    currentStory = story || stories?.[0];
    currentStoryId = currentStory?.id?.toString() || storyId || '1';
  }

  const { data: progress, isLoading: progressLoading, refetch: refetchProgress } = useQuery<StoryProgress>({
    queryKey: [`/api/players/${currentPlayer?.id || 1}/stories/${currentStoryId}/progress`],
    enabled: !!currentPlayer && !!currentStoryId && !isTestMode,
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
      console.log('=== MUTATION STARTED ===');
      console.log('Choice selected:', choice.text);
      console.log('Current player:', currentPlayer?.id);
      console.log('Current story ID:', currentStoryId);
      console.log('Progress ID:', progress?.id);
      
      try {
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

        if (!decisionResponse.ok) {
          const errorData = await decisionResponse.text();
          throw new Error(`Decision failed: ${errorData}`);
        }

        console.log('Making next scene API call...');
        
        // Add timeout to prevent infinite hanging
        const timeoutController = new AbortController();
        const timeoutId = setTimeout(() => timeoutController.abort(), 45000); // 45 second timeout
        
        const nextSceneResponse = await fetch(`/api/stories/${currentStoryId}/next-scene`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: timeoutController.signal,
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
        
        clearTimeout(timeoutId);
        console.log('Next scene API call completed, status:', nextSceneResponse.status);

        if (!nextSceneResponse.ok) {
          const errorData = await nextSceneResponse.text();
          throw new Error(`Next scene failed: ${errorData}`);
        }

        console.log('Both API calls successful, parsing responses...');
        const decisionData = await decisionResponse.json();
        const nextSceneData = await nextSceneResponse.json();
        console.log('Next scene data received:', nextSceneData?.title || 'No title');
        
        // Update story progress with new scene
        if (nextSceneData && progress) {
          const updateProgressResponse = await fetch(`/api/progress/${progress.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              currentScene: (progress.currentScene || 1) + 1,
              progressPercentage: Math.min(100, (progress.progressPercentage || 0) + 10)
            })
          });
          
          if (!updateProgressResponse.ok) {
            console.warn('Failed to update progress, but continuing');
          }
        }
        
        return { decision: decisionData, nextScene: nextSceneData };
      } catch (error) {
        console.error('Mutation error details:', error);
        throw error;
      }
    },
    onSuccess: (data, variables) => {
      try {
        setChoiceHistory(prev => [...prev, variables.choice]);
        
        console.log('Choice made successfully, triggering immediate progression...');
        
        // Immediately update cache with new scene data if available
        if (data.nextScene && currentStoryId) {
          const currentStoryData = queryClient.getQueryData([`/api/stories/${currentStoryId}`]);
          
          if (currentStoryData && typeof currentStoryData === 'object') {
            // Parse existing scenes
            const existingScenes = Array.isArray((currentStoryData as any).scenes) 
              ? (currentStoryData as any).scenes 
              : typeof (currentStoryData as any).scenes === 'string' 
                ? JSON.parse((currentStoryData as any).scenes) 
                : [];
            
            // Add new scene to the end
            const updatedScenes = [...existingScenes, data.nextScene];
            
            // Update the cache with new scenes
            queryClient.setQueryData([`/api/stories/${currentStoryId}`], {
              ...(currentStoryData as any),
              scenes: updatedScenes
            });
          }
        }
        
        // Also update progress cache to reflect current scene change
        if (progress && currentPlayer) {
          const updatedProgress = {
            ...progress,
            currentScene: (progress.currentScene || 1) + 1,
            progressPercentage: Math.min(100, (progress.progressPercentage || 0) + 10)
          };
          
          queryClient.setQueryData([`/api/progress/${currentPlayer.id}/${currentStoryId}`], updatedProgress);
        }
        
        // Trigger immediate refresh without delay
        setAutoRefreshTrigger(prev => prev + 1);
        
        toast({
          title: "Choice Made",
          description: "Your story continues...",
        });
      } catch (error) {
        console.error('Success handler error:', error);
        toast({
          title: "Error",
          description: "Story progression failed. Please refresh the page.",
          variant: "destructive",
        });
      }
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
    if (currentStory && currentPlayer && !progress && !progressLoading && !createProgressMutation.isPending) {
      createProgressMutation.mutate();
    }
  }, [currentStory, currentPlayer, progress, progressLoading]);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefreshTrigger > 0) {
      refetchStory();
      refetchProgress();
    }
  }, [autoRefreshTrigger, refetchStory, refetchProgress]);

  // Set character identity from progress data
  useEffect(() => {
    if (progress?.characterIdentity) {
      setCharacterIdentity(progress.characterIdentity as CharacterIdentity);
    }
  }, [progress]);

  const handleIdentitySelected = (identity: CharacterIdentity) => {
    setCharacterIdentity(identity);
    // Refresh progress to get updated data
    refetchProgress();
  };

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
    return (
      <CharacterIdentitySelection
        storyId={parseInt(currentStoryId)}
        playerId={currentPlayer?.id || 1}
        movieTitle={currentStory?.title || "Current Story"}
        onIdentitySelected={handleIdentitySelected}
      />
    );
  }

  // In test mode, don't wait for progress - only check if test data is loading
  if (isTestMode) {
    if (testLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
              ⟳
            </div>
            <p className="text-gray-300">Loading test preview...</p>
          </div>
        </div>
      );
    }
    if (testError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400">Test data not found. Please try the test button again.</p>
          </div>
        </div>
      );
    }
  } else {
    // Normal mode - check for progress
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
  }

  // Apply director palette based on story's director style
  useEffect(() => {
    const directorStyle = (currentStory as any)?.directorStyle || 'nolan';
    console.log('Applying director palette for:', directorStyle);
    applyDirectorPalette(directorStyle);
  }, [currentStory]);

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
    needsNextScene = !currentScene && progress && progress.currentScene > 1;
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

  const generateTestNextScene = async (choice: Choice) => {
    if (!testData) return;
    
    try {
      // Use apiRequest for proper API calls
      const response = await apiRequest('POST', '/api/test/next-scene', {
        currentScene: testData.previewScene,
        choice: choice,
        storyContext: `${testData.title}: ${testData.description}`,
        directorStyle: testData.directorStyle,
        genre: testData.genre
      });
      
      const nextSceneData = await response.json();
      
      // Update test data with the new scene
      const updatedTestData = {
        ...testData,
        previewScene: nextSceneData
      };
      
      // Store updated test data
      sessionStorage.setItem(`test-story-${testData.storyId}`, JSON.stringify(updatedTestData));
      
      // Invalidate the test data query to trigger a refetch with updated data
      queryClient.invalidateQueries([`/api/community/stories/${testData.storyId}/test-data`]);
      
      // Scroll to top to start reading the new scene
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Failed to generate next scene:', error);
      toast({
        title: "Scene Generation Error",
        description: "Could not generate next scene. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleChoice = (choice: Choice) => {
    console.log('=== HANDLE CHOICE CALLED ===');
    console.log('Choice:', choice.text);
    console.log('Choice ID:', choice.id);
    console.log('Is test mode?', isTestMode);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    if (isTestMode) {
      // In test mode, generate a follow-up scene to show story progression
      toast({
        title: "Test Mode - Generating Next Scene",
        description: "Creating next scene to show how your story continues...",
        variant: "default",
      });
      
      // Generate a follow-up scene using the test story API
      generateTestNextScene(choice);
      return;
    }
    
    makeDecisionMutation.mutate({ choice });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black">
      <MoodPalette 
        emotionalState={progress?.emotionalState || {
          suspicion: 0, trust: 50, determination: 40, fear: 0,
          confidence: 60, honor: 70, influence: 30, reputation: 50
        }}
      />
      <EnhancedStoryScene
        scene={sceneToDisplay}
        emotionalState={progress?.emotionalState || {
          suspicion: 0, trust: 50, determination: 40, fear: 0,
          confidence: 60, honor: 70, influence: 30, reputation: 50
        }}
        stats={progress?.stats || {
          decisions: 0, alliances: 0, betrayals: 0, discoveries: 0,
          legendaryActs: 0, generationalImpact: 0
        }}
        progress={progress?.progressPercentage || 0}
        onChoiceSelect={handleChoice}
        isLoading={makeDecisionMutation.isPending}
      />
    </div>
  );
}