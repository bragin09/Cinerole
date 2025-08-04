import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, Crown, Sword, Eye, Heart, Shield, Zap, Brain, MessageCircle } from "lucide-react";
import { EnhancedChoiceSystem } from "./enhanced-choice-system";
import { SoundtrackPlayer } from "./soundtrack-player";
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
  storyId?: number;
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

const detectSceneMood = (scene: Scene, atmosphere: AtmosphereData): string => {
  const content = (scene.narrative || scene.content || '').toLowerCase();
  const mood = atmosphere.mood.toLowerCase();
  const sounds = atmosphere.sounds.join(' ').toLowerCase();
  
  // Analyze content for mood keywords
  if (content.includes('battle') || content.includes('fight') || content.includes('war') || 
      content.includes('confrontation') || sounds.includes('clash') || sounds.includes('battle')) {
    return 'action';
  }
  if (content.includes('death') || content.includes('lost') || content.includes('grief') || 
      content.includes('farewell') || mood.includes('somber')) {
    return 'melancholy';
  }
  if (content.includes('victory') || content.includes('triumph') || content.includes('freedom') || 
      content.includes('liberat') || mood.includes('triumphant')) {
    return 'triumph';
  }
  if (content.includes('love') || content.includes('heart') || content.includes('tender') || 
      mood.includes('romantic')) {
    return 'romantic';
  }
  if (content.includes('sneak') || content.includes('hidden') || content.includes('secret') || 
      content.includes('mystery') || mood.includes('mysterious')) {
    return 'mysterious';
  }
  if (content.includes('tension') || content.includes('danger') || content.includes('threat') || 
      mood.includes('tension') || sounds.includes('warning')) {
    return 'tense';
  }
  if (content.includes('peace') || content.includes('calm') || content.includes('serene') || 
      mood.includes('peaceful')) {
    return 'peaceful';
  }
  
  // Default to epic for heroic/adventure contexts
  return 'epic';
};

const detectTensionLevel = (scene: Scene, atmosphere: AtmosphereData): string => {
  const content = (scene.narrative || scene.content || '').toLowerCase();
  const mood = atmosphere.mood.toLowerCase();
  
  if (content.includes('climax') || content.includes('final') || content.includes('decisive') || 
      mood.includes('intense') || mood.includes('high')) {
    return 'high';
  }
  if (content.includes('calm') || content.includes('peaceful') || content.includes('rest') || 
      mood.includes('low') || mood.includes('gentle')) {
    return 'low';
  }
  
  return 'moderate';
};

export function EnhancedStoryScene({ 
  scene, 
  emotionalState, 
  stats, 
  progress, 
  archetype,
  onChoiceSelect,
  isLoading,
  directorStyle = "nolan",
  storyId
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
              <div className="text-lg leading-relaxed text-gray-200 font-credits space-y-4">
                {scene.narrative.split(/("[^"]*")/g).map((part, index) => {
                  if (part.startsWith('"') && part.endsWith('"')) {
                    const dialogueText = part.slice(1, -1);
                    return (
                      <div key={index} className="my-6 flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-cinema-gold rounded-full flex items-center justify-center mt-1">
                          <MessageCircle className="w-4 h-4 text-cinema-black" />
                        </div>
                        <div className="flex-1">
                          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 relative">
                            <div className="absolute -left-2 top-4 w-0 h-0 border-t-[6px] border-b-[6px] border-r-[8px] border-t-transparent border-b-transparent border-r-gray-900"></div>
                            <p className="text-cinema-gold font-medium text-lg leading-relaxed italic">
                              "{dialogueText}"
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    return part.trim() ? (
                      <p key={index} className="mb-4 leading-relaxed">
                        {part.trim()}
                      </p>
                    ) : null;
                  }
                }).filter(Boolean)}
              </div>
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

            {/* Cinematic Soundtrack */}
            {storyId && (
              <div className="mb-6">
                <SoundtrackPlayer
                  sceneId={scene.id.toString()}
                  storyId={storyId}
                  mood={detectSceneMood(scene, atmosphere)}
                  narrative={scene.narrative || scene.content}
                  character={archetype?.name || "Highland Warrior"}
                  setting={scene.location || atmosphere.setting || "Scottish battlefield"}
                  tension={detectTensionLevel(scene, atmosphere)}
                  autoPlay={true}
                />
              </div>
            )}
          </div>

          {/* Cinematic Cut */}
          {scene.cinematicCut && (
            <div className="p-8 border-b border-gray-800">
              <div className="text-center">
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-gray-300 italic font-credits">
                    "{scene.cinematicCut}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Choice Selection */}
          <div className="p-8">
            {scene.choices && scene.choices.length > 0 ? (
              <EnhancedChoiceSystem
                choices={scene.choices}
                onChoiceSelect={onChoiceSelect}
                isLoading={isLoading}
                allowCustomInput={true}
              />
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400">No choices available for this scene.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}