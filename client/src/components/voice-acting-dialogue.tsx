import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mic, Play, Pause, SkipForward, Volume2 } from "lucide-react";
import { cinematicAudioEngine, type VoiceActingConfig } from "@/lib/audio-engine";
import type { EmotionalState } from "@shared/schema";

interface DialogueLine {
  id: string;
  character: string;
  text: string;
  emotion: string;
  timing: number; // seconds
  voiceConfig: VoiceActingConfig;
}

interface VoiceActingDialogueProps {
  dialogue: DialogueLine[];
  emotionalState: EmotionalState;
  directorStyle: string;
  autoPlay?: boolean;
  onDialogueComplete?: () => void;
}

export function VoiceActingDialogue({
  dialogue,
  emotionalState,
  directorStyle,
  autoPlay = false,
  onDialogueComplete
}: VoiceActingDialogueProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const currentLine = dialogue[currentLineIndex];
  const totalDuration = dialogue.reduce((sum, line) => sum + line.timing, 0);

  useEffect(() => {
    if (autoPlay && !hasStarted && dialogue.length > 0) {
      startDialogue();
    }
  }, [autoPlay, hasStarted, dialogue]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout;
    
    if (isPlaying && currentLine) {
      progressInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / currentLine.timing);
          if (newProgress >= 100) {
            handleNextLine();
            return 0;
          }
          return newProgress;
        });
      }, 1000);
    }

    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, [isPlaying, currentLine]);

  const startDialogue = async () => {
    if (!currentLine) return;
    
    setHasStarted(true);
    setIsPlaying(true);
    setProgress(0);
    
    // Play the current line
    await cinematicAudioEngine.playDialogue(currentLine.voiceConfig);
  };

  const handleNextLine = () => {
    if (currentLineIndex < dialogue.length - 1) {
      setCurrentLineIndex(prev => prev + 1);
      setProgress(0);
    } else {
      // Dialogue complete
      setIsPlaying(false);
      onDialogueComplete?.();
    }
  };

  const handleSkipLine = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    handleNextLine();
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if ('speechSynthesis' in window) {
        speechSynthesis.pause();
      }
    } else {
      setIsPlaying(true);
      if ('speechSynthesis' in window) {
        speechSynthesis.resume();
      } else {
        startDialogue();
      }
    }
  };

  if (!dialogue.length) {
    return null;
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-cinema-charcoal/95 to-cinema-navy/95 border-cinema-gold/30">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mic className="h-5 w-5 text-cinema-gold" />
            <span className="font-semibold text-cinema-cream">Character Dialogue</span>
            <Badge variant="outline" className="text-cinema-gold border-cinema-gold/50">
              {currentLineIndex + 1} of {dialogue.length}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={togglePlayPause}
              disabled={!currentLine}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSkipLine}
              disabled={!isPlaying || currentLineIndex >= dialogue.length - 1}
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Current Line Display */}
        {currentLine && (
          <div className="space-y-3">
            {/* Character and Emotion */}
            <div className="flex items-center gap-3">
              <Badge className="bg-cinema-gold text-cinema-charcoal font-semibold">
                {currentLine.character}
              </Badge>
              <Badge variant="outline" className="text-cinema-cream border-cinema-cream/50">
                {currentLine.emotion}
              </Badge>
              {isPlaying && (
                <div className="flex items-center gap-1 text-cinema-gold">
                  <Volume2 className="h-4 w-4" />
                  <span className="text-sm">Speaking...</span>
                </div>
              )}
            </div>

            {/* Dialogue Text */}
            <div className="bg-cinema-charcoal/50 rounded-lg p-4 border-l-4 border-cinema-gold">
              <p className="text-cinema-cream leading-relaxed text-lg">
                "{currentLine.text}"
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Line Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress 
                value={progress} 
                className="h-2 bg-cinema-charcoal"
              />
            </div>
          </div>
        )}

        {/* Dialogue Queue Preview */}
        {dialogue.length > 1 && (
          <div className="border-t border-cinema-gold/20 pt-4">
            <div className="text-sm text-gray-400 mb-2">Coming up:</div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {dialogue.slice(currentLineIndex + 1, currentLineIndex + 4).map((line, index) => (
                <div 
                  key={line.id} 
                  className="flex items-center gap-2 text-sm opacity-60"
                >
                  <Badge variant="outline" className="text-xs">
                    {line.character}
                  </Badge>
                  <span className="text-cinema-cream truncate">
                    "{line.text.substring(0, 60)}..."
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Director Voice Style Info */}
        <div className="border-t border-cinema-gold/20 pt-3">
          <div className="text-xs text-gray-400">
            Voice Direction: <span className="text-cinema-cream capitalize">
              {directorStyle} style
            </span> • 
            Emotional tone: <span className="text-cinema-gold capitalize">
              {Object.entries(emotionalState)
                .sort(([,a], [,b]) => b - a)[0][0]}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Character voice configuration based on archetypes
export const characterVoiceProfiles = {
  protagonist: {
    pitch: 1.0,
    speed: 0.95,
    voiceId: "protagonist-voice"
  },
  mentor: {
    pitch: 0.8,
    speed: 0.85,
    voiceId: "mentor-voice"
  },
  antagonist: {
    pitch: 0.7,
    speed: 0.9,
    voiceId: "antagonist-voice"
  },
  ally: {
    pitch: 1.1,
    speed: 1.0,
    voiceId: "ally-voice"
  },
  neutral: {
    pitch: 1.0,
    speed: 1.0,
    voiceId: "neutral-voice"
  }
};

// Helper function to create dialogue from story text
export function createDialogueFromNarrative(
  narrative: string, 
  characters: string[], 
  emotionalState: EmotionalState
): DialogueLine[] {
  const lines: DialogueLine[] = [];
  
  // Simple dialogue extraction (in real implementation, this would use AI)
  const dialogueMatches = narrative.match(/"([^"]+)"/g);
  
  if (dialogueMatches) {
    dialogueMatches.forEach((match, index) => {
      const text = match.replace(/"/g, '');
      const character = characters[index % characters.length] || 'Character';
      const emotion = Object.entries(emotionalState)
        .sort(([,a], [,b]) => b - a)[0][0];
      
      const voiceProfile = characterVoiceProfiles.protagonist; // Default
      
      lines.push({
        id: `line-${index}`,
        character,
        text,
        emotion,
        timing: Math.max(3, text.length * 0.05), // Rough timing estimate
        voiceConfig: {
          character,
          voiceId: voiceProfile.voiceId,
          pitch: voiceProfile.pitch,
          speed: voiceProfile.speed,
          emotion,
          text
        }
      });
    });
  }
  
  return lines;
}