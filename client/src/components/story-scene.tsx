import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play } from "lucide-react";
import { DecisionChoice } from "./decision-choice";
import type { Scene, EmotionalState, PlayerStats, Choice } from "@shared/schema";

interface StorySceneProps {
  scene: Scene;
  emotionalState: EmotionalState;
  stats: PlayerStats;
  progress: number;
  onChoiceSelect: (choice: Choice) => void;
  isLoading?: boolean;
}

export function StoryScene({ 
  scene, 
  emotionalState, 
  stats, 
  progress, 
  onChoiceSelect,
  isLoading 
}: StorySceneProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Story Scene */}
      <Card className="bg-cinema-black border-gray-800">
        <CardContent className="p-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mr-4">
              <Play className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{scene.title}</h3>
              <p className="text-gray-400 text-sm">{scene.location}</p>
            </div>
          </div>
          
          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-lg leading-relaxed text-gray-200">
              {scene.narrative}
            </p>
          </div>

          {/* Emotional State Indicator */}
          <div className="flex items-center space-x-6 mb-8 flex-wrap gap-4">
            {Object.entries(emotionalState).map(([emotion, value]) => (
              <div key={emotion} className="flex items-center">
                <span className="text-sm text-gray-400 mr-2 capitalize">{emotion}:</span>
                <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full emotion-bar ${
                      emotion === 'suspicion' ? 'bg-red-500' : 
                      emotion === 'trust' ? 'bg-blue-500' : 
                      emotion === 'determination' ? 'bg-cinema-gold' :
                      emotion === 'fear' ? 'bg-purple-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Decision Points */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-cinema-gold mb-4">What do you do?</h4>
            
            {scene.choices.map((choice) => (
              <DecisionChoice
                key={choice.id}
                choice={choice}
                onSelect={onChoiceSelect}
                disabled={isLoading}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress Tracker */}
      <Card className="bg-cinema-black border-gray-800">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">Story Progress</h4>
            <span className="text-cinema-gold font-semibold">{progress}%</span>
          </div>
          <Progress value={progress} className="mb-4 h-3" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="text-cinema-gold font-semibold">{stats.decisions}</div>
              <div className="text-gray-400">Decisions Made</div>
            </div>
            <div className="text-center">
              <div className="text-cinema-gold font-semibold">{stats.alliances}</div>
              <div className="text-gray-400">Alliances Formed</div>
            </div>
            <div className="text-center">
              <div className="text-red-500 font-semibold">{stats.betrayals}</div>
              <div className="text-gray-400">Betrayals</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 font-semibold">{stats.discoveries}</div>
              <div className="text-gray-400">Discoveries</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
