import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Brain, Sparkles, TrendingUp, MessageSquare } from "lucide-react";
import type { Choice, EmotionalState, PlayerStats, Scene } from "@shared/schema";

interface AIStoryDirectorProps {
  currentScene?: Scene;
  emotionalState: EmotionalState;
  playerStats: PlayerStats;
  choiceHistory: Choice[];
  storyId: number;
  onNextScene?: (scene: Scene) => void;
}

export function AIStoryDirector({ 
  currentScene, 
  emotionalState, 
  playerStats, 
  choiceHistory, 
  storyId,
  onNextScene 
}: AIStoryDirectorProps) {
  const [lastChosenAction, setLastChosenAction] = useState<Choice | null>(null);

  // AI Story Analysis
  const { data: storyAnalysis, refetch: analyzeStory } = useQuery({
    queryKey: ['/api/story-analysis', choiceHistory.length],
    queryFn: async () => {
      const response = await fetch('/api/story-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          choiceHistory: choiceHistory.slice(-5), // Last 5 choices
          emotionalState,
          playerStats
        })
      });
      if (!response.ok) throw new Error('Failed to analyze story');
      const data = await response.json();
      return data.analysis;
    },
    enabled: choiceHistory.length > 0
  });

  // Generate Next Scene
  const generateNextSceneMutation = useMutation({
    mutationFn: async () => {
      if (!currentScene || !lastChosenAction) {
        throw new Error('Missing scene or choice data');
      }

      const response = await fetch(`/api/stories/${storyId}/next-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentScene,
          chosenAction: lastChosenAction,
          emotionalState,
          playerStats,
          storyContext: `Player has made ${playerStats.decisions} decisions and achieved ${playerStats.legendaryActs} legendary acts.`
        })
      });

      if (!response.ok) throw new Error('Failed to generate next scene');
      return await response.json();
    },
    onSuccess: (nextScene: Scene) => {
      onNextScene?.(nextScene);
    }
  });

  // AI Dialogue Generation
  const generateDialogueMutation = useMutation({
    mutationFn: async (character: string) => {
      const response = await fetch('/api/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character,
          context: currentScene ? `${currentScene.title} at ${currentScene.location}` : 'Interactive narrative scene',
          emotionalState
        })
      });

      if (!response.ok) throw new Error('Failed to generate dialogue');
      const data = await response.json();
      return data.dialogue;
    }
  });

  const getArchetypeFromStats = () => {
    const { legendaryActs, decisions, alliances, betrayals } = playerStats;
    const { honor, influence, determination } = emotionalState;

    if (legendaryActs > 2 && honor > 70) return "Legendary Hero";
    if (influence > 80 && decisions > 10) return "Master Manipulator";
    if (determination > 90) return "Unstoppable Force";
    if (alliances > betrayals && honor > 50) return "Trusted Ally";
    if (betrayals > alliances) return "Lone Wolf";
    return "Emerging Legend";
  };

  const getEmotionalDominance = () => {
    const emotions = Object.entries(emotionalState);
    emotions.sort(([,a], [,b]) => b - a);
    return emotions.slice(0, 3).map(([emotion, value]) => ({ emotion, value }));
  };

  return (
    <div className="space-y-6">
      {/* AI Story Analysis */}
      <Card className="bg-gray-800/50 border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-purple-400 flex items-center">
            <Brain className="h-6 w-6 mr-2" />
            AI Story Director
          </CardTitle>
          <CardDescription className="text-gray-400">
            Dynamic narrative intelligence analyzing your legendary journey
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Player Archetype */}
          <div>
            <h4 className="font-semibold text-gray-200 mb-2">Evolving Archetype</h4>
            <Badge className="bg-purple-900/30 text-purple-300 border-purple-500/50">
              {getArchetypeFromStats()}
            </Badge>
          </div>

          {/* Emotional Dominance */}
          <div>
            <h4 className="font-semibold text-gray-200 mb-2">Emotional Dominance</h4>
            <div className="flex flex-wrap gap-2">
              {getEmotionalDominance().map(({ emotion, value }) => (
                <Badge 
                  key={emotion} 
                  variant="outline" 
                  className="border-cinema-gold/30 text-cinema-gold capitalize"
                >
                  {emotion}: {value}
                </Badge>
              ))}
            </div>
          </div>

          {/* AI Analysis */}
          {storyAnalysis && (
            <div>
              <h4 className="font-semibold text-gray-200 mb-2">Story Direction Analysis</h4>
              <p className="text-gray-300 text-sm leading-relaxed bg-gray-900/30 p-3 rounded-lg">
                {storyAnalysis}
              </p>
            </div>
          )}

          <Separator className="bg-purple-500/20" />

          {/* AI Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => analyzeStory()}
              variant="outline"
              className="border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/10"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Analyze Journey
            </Button>

            <Button
              onClick={() => generateDialogueMutation.mutate("Narrator")}
              variant="outline"
              className="border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/10"
              disabled={generateDialogueMutation.isPending}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              {generateDialogueMutation.isPending ? "Generating..." : "AI Dialogue"}
            </Button>

            {currentScene && lastChosenAction && (
              <Button
                onClick={() => generateNextSceneMutation.mutate()}
                variant="outline"
                className="border-cinema-gold/30 hover:border-cinema-gold hover:bg-cinema-gold/10"
                disabled={generateNextSceneMutation.isPending}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {generateNextSceneMutation.isPending ? "Creating..." : "Next Scene"}
              </Button>
            )}
          </div>

          {/* Generated Dialogue Display */}
          {generateDialogueMutation.data && (
            <div className="bg-gray-900/50 p-4 rounded-lg border border-blue-500/20">
              <h5 className="font-semibold text-blue-400 mb-2">AI-Generated Dialogue</h5>
              <p className="text-gray-300 italic">"{generateDialogueMutation.data}"</p>
            </div>
          )}

          {/* Statistics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-cinema-gold">{playerStats.decisions}</div>
              <div className="text-xs text-gray-400">Decisions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{playerStats.legendaryActs}</div>
              <div className="text-xs text-gray-400">Legendary Acts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{playerStats.alliances}</div>
              <div className="text-xs text-gray-400">Alliances</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">{playerStats.generationalImpact}</div>
              <div className="text-xs text-gray-400">Gen Impact</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Choice History Tracker */}
      {choiceHistory.length > 0 && (
        <Card className="bg-gray-800/50 border-gray-600">
          <CardHeader>
            <CardTitle className="text-gray-200">Recent Choices</CardTitle>
            <CardDescription>Your last few decisions that shaped your legend</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {choiceHistory.slice(-3).reverse().map((choice, index) => (
                <div 
                  key={choice.id} 
                  className="p-3 bg-gray-900/30 rounded-lg border border-gray-700"
                  onClick={() => setLastChosenAction(choice)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200 font-medium">{choice.text}</span>
                    <Badge variant="outline" className={`
                      ${choice.riskLevel === 'high' ? 'border-red-500 text-red-400' :
                        choice.riskLevel === 'medium' ? 'border-yellow-500 text-yellow-400' :
                        'border-green-500 text-green-400'}
                    `}>
                      {choice.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{choice.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}