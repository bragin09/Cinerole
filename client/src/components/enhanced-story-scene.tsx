import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, Crown, Sword, Eye, Heart, Shield, Zap, Brain } from "lucide-react";
import { DecisionChoice } from "./decision-choice";
import type { Scene, EmotionalState, PlayerStats, Choice, PlayerArchetype, AtmosphereData } from "@shared/schema";

interface EnhancedStorySceneProps {
  scene: Scene;
  emotionalState: EmotionalState;
  stats: PlayerStats;
  progress: number;
  archetype?: PlayerArchetype;
  onChoiceSelect: (choice: Choice) => void;
  isLoading?: boolean;
  directorStyle?: string;
}

const getArchetypeIcon = (name: string) => {
  switch (name) {
    case "Martyr": return Crown;
    case "Tyrant": return Sword;
    case "Ghost": return Eye;
    case "Redeemer": return Heart;
    default: return Shield;
  }
};

const getEmotionColor = (emotion: string) => {
  switch (emotion) {
    case 'suspicion': return 'bg-red-500';
    case 'trust': return 'bg-blue-500';
    case 'determination': return 'bg-cinema-gold';
    case 'fear': return 'bg-purple-500';
    case 'confidence': return 'bg-green-500';
    case 'honor': return 'bg-amber-500';
    case 'influence': return 'bg-indigo-500';
    case 'reputation': return 'bg-pink-500';
    default: return 'bg-gray-500';
  }
};

export function EnhancedStoryScene({ 
  scene, 
  emotionalState, 
  stats, 
  progress, 
  archetype,
  onChoiceSelect,
  isLoading,
  directorStyle = "nolan"
}: EnhancedStorySceneProps) {
  const atmosphere = scene.atmosphere || {
    weather: "Fog rolls through the city streets",
    sounds: ["distant footsteps", "car horns", "whispered conversations"],
    temperature: "Cool evening air",
    lighting: "Noir shadows cast by streetlights",
    mood: "Tension builds in the silence"
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Atmospheric Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4">
          <Play className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-cinematic text-cinema-gold mb-2">{scene.title}</h1>
        <p className="text-gray-400 text-lg">{scene.location}</p>
        <div className="mt-4 text-gray-500 text-sm space-y-1">
          <p>{atmosphere.weather} • {atmosphere.temperature}</p>
          <p>{atmosphere.lighting} • {atmosphere.mood}</p>
        </div>
      </div>

      {/* Main Story Scene */}
      <Card className="bg-cinema-black border-gray-800 overflow-hidden">
        <CardContent className="p-0">
          {/* Cinematic Narrative */}
          <div className="p-8 border-b border-gray-800">
            <div className="prose prose-invert max-w-none mb-6">
              <p className="text-lg leading-relaxed text-gray-200 font-credits">
                {scene.narrative}
              </p>
            </div>

            {/* Internal Monologue */}
            {scene.internalMonologue && (
              <div className="bg-gray-900 p-6 rounded-lg border-l-4 border-cinema-gold mb-6">
                <div className="flex items-center mb-3">
                  <Brain className="w-5 h-5 text-cinema-gold mr-2" />
                  <span className="text-cinema-gold font-semibold">Voice of the Myth</span>
                </div>
                <p className="text-gray-300 italic font-credits leading-relaxed">
                  {scene.internalMonologue}
                </p>
              </div>
            )}

            {/* Atmosphere Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-sm">
              <div className="bg-gray-900 p-3 rounded">
                <div className="text-cinema-gold font-semibold mb-1">Sounds</div>
                <div className="text-gray-400">
                  {atmosphere.sounds.join(" • ")}
                </div>
              </div>
              <div className="bg-gray-900 p-3 rounded">
                <div className="text-cinema-gold font-semibold mb-1">Atmosphere</div>
                <div className="text-gray-400">{atmosphere.mood}</div>
              </div>
              <div className="bg-gray-900 p-3 rounded">
                <div className="text-cinema-gold font-semibold mb-1">Visual</div>
                <div className="text-gray-400">{atmosphere.lighting}</div>
              </div>
            </div>
          </div>

          {/* Enhanced Emotional State Display */}
          <div className="p-6 border-b border-gray-800">
            <h4 className="text-lg font-semibold text-cinema-gold mb-4">Your Legend's Essence</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(emotionalState).map(([emotion, value]) => (
                <div key={emotion} className="text-center">
                  <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden mb-2">
                    <div 
                      className={`h-full emotion-bar ${getEmotionColor(emotion)}`}
                      style={{ width: `${value}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 capitalize">{emotion}</div>
                  <div className="text-sm font-semibold text-gray-200">{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Archetype Progress */}
          {archetype && (
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-cinema-gold">Becoming the {archetype.name}</h4>
                <div className="flex items-center space-x-2">
                  {React.createElement(getArchetypeIcon(archetype.name), { 
                    className: "w-6 h-6 text-cinema-gold" 
                  })}
                  <span className="text-cinema-gold font-semibold">{archetype.progressPercent}%</span>
                </div>
              </div>
              <Progress value={archetype.progressPercent} className="mb-3 h-2" />
              <div className="flex flex-wrap gap-2">
                {archetype.traits.map((trait) => (
                  <span key={trait} className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Decision Points */}
          <div className="p-8">
            <div className="flex items-center mb-6">
              <Zap className="w-6 h-6 text-cinema-gold mr-3" />
              <h4 className="text-xl font-cinematic text-cinema-gold">What legend will you forge?</h4>
            </div>
            
            <div className="space-y-4">
              {scene.choices.map((choice) => (
                <DecisionChoice
                  key={choice.id}
                  choice={choice}
                  onSelect={onChoiceSelect}
                  disabled={isLoading}
                />
              ))}
            </div>

            {/* Cinematic Cut */}
            {scene.cinematicCut && (
              <div className="mt-8 text-center">
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-gray-300 italic font-credits">
                    "{scene.cinematicCut}"
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Progress & Legacy Tracker */}
      <Card className="bg-cinema-black border-gray-800">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xl font-cinematic text-cinema-gold">Your Living Legend</h4>
            <span className="text-cinema-gold font-semibold text-lg">{progress}% Complete</span>
          </div>
          <Progress value={progress} className="mb-6 h-4" />
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-cinema-gold font-bold text-lg">{stats.decisions}</div>
              <div className="text-gray-400">Choices Made</div>
            </div>
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-blue-400 font-bold text-lg">{stats.alliances}</div>
              <div className="text-gray-400">Alliances</div>
            </div>
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-red-500 font-bold text-lg">{stats.betrayals}</div>
              <div className="text-gray-400">Betrayals</div>
            </div>
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-purple-400 font-bold text-lg">{stats.discoveries}</div>
              <div className="text-gray-400">Discoveries</div>
            </div>
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-amber-400 font-bold text-lg">{stats.legendaryActs || 0}</div>
              <div className="text-gray-400">Legendary Acts</div>
            </div>
            <div className="text-center p-3 bg-gray-900 rounded">
              <div className="text-green-400 font-bold text-lg">{stats.generationalImpact || 0}</div>
              <div className="text-gray-400">Legacy Impact</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}