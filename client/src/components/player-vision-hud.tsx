import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Eye, Heart, Shield, Sword, Crown, Users, Star, Zap } from "lucide-react";
import type { EmotionalState, PlayerStats, PlayerArchetype } from "@shared/schema";

interface PlayerVisionHUDProps {
  emotionalState: EmotionalState;
  playerStats: PlayerStats;
  archetype?: PlayerArchetype;
  storyTitle: string;
  currentScene: number;
  totalScenes?: number;
  playerName?: string;
}

export function PlayerVisionHUD({
  emotionalState,
  playerStats,
  archetype,
  storyTitle,
  currentScene,
  totalScenes = 12,
  playerName = "Protagonist"
}: PlayerVisionHUDProps) {
  const getEmotionalStateColor = (value: number) => {
    if (value >= 70) return "text-green-400";
    if (value >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  const getEmotionalStateIcon = (emotion: string, value: number) => {
    const iconClass = `w-4 h-4 ${getEmotionalStateColor(value)}`;
    switch (emotion) {
      case 'trust': return <Heart className={iconClass} />;
      case 'honor': return <Crown className={iconClass} />;
      case 'confidence': return <Zap className={iconClass} />;
      case 'influence': return <Users className={iconClass} />;
      case 'determination': return <Sword className={iconClass} />;
      case 'reputation': return <Star className={iconClass} />;
      case 'suspicion': return <Eye className={iconClass} />;
      case 'fear': return <Shield className={iconClass} />;
      default: return <Eye className={iconClass} />;
    }
  };

  const progressPercentage = (currentScene / totalScenes) * 100;

  return (
    <div className="w-full bg-black/90 backdrop-blur-sm border-b border-gray-700/50 px-6 py-4">
      <div className="max-w-7xl mx-auto">
        {/* Top Row - Story Info and Player Identity */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-cinema-gold" />
              <span className="text-cinema-gold font-semibold">Vision:</span>
              <span className="text-white font-medium">{playerName}</span>
            </div>
            <div className="text-gray-400">•</div>
            <div className="text-gray-300">
              <span className="text-cinema-cream">{storyTitle}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {archetype && (
              <Badge variant="outline" className="border-cinema-gold text-cinema-gold bg-cinema-gold/10">
                {archetype.name}
              </Badge>
            )}
            <div className="text-sm text-gray-400">
              Scene {currentScene} of {totalScenes}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <Progress value={progressPercentage} className="h-2 bg-gray-800" />
        </div>

        {/* Bottom Row - Emotional State and Stats */}
        <div className="grid grid-cols-2 gap-8">
          {/* Emotional State */}
          <div>
            <h3 className="text-sm font-semibold text-cinema-gold mb-3">Emotional State</h3>
            <div className="grid grid-cols-4 gap-3">
              {Object.entries(emotionalState).map(([emotion, value]) => (
                <div key={emotion} className="flex items-center space-x-2">
                  {getEmotionalStateIcon(emotion, value)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-300 capitalize">{emotion}</span>
                      <span className={`text-xs font-medium ${getEmotionalStateColor(value)}`}>
                        {value}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1">
                      <div 
                        className={`h-1 rounded-full transition-all duration-300 ${
                          value >= 70 ? 'bg-green-400' : 
                          value >= 40 ? 'bg-yellow-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Player Stats */}
          <div>
            <h3 className="text-sm font-semibold text-cinema-gold mb-3">Legend Progress</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-white">{playerStats.decisions}</div>
                <div className="text-xs text-gray-400">Decisions</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-400">{playerStats.alliances}</div>
                <div className="text-xs text-gray-400">Alliances</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-400">{playerStats.betrayals}</div>
                <div className="text-xs text-gray-400">Betrayals</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-400">{playerStats.discoveries}</div>
                <div className="text-xs text-gray-400">Discoveries</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-cinema-gold">{playerStats.legendaryActs}</div>
                <div className="text-xs text-gray-400">Legendary</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-400">{playerStats.generationalImpact}</div>
                <div className="text-xs text-gray-400">Legacy</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}