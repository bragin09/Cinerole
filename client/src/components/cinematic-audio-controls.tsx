import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Play, Pause, Music, Mic, Waves } from "lucide-react";
import { cinematicAudioEngine, directorAudioProfiles } from "@/lib/audio-engine";
import type { EmotionalState } from "@shared/schema";

interface CinematicAudioControlsProps {
  emotionalState: EmotionalState;
  directorStyle: string;
  isPlaying?: boolean;
  onToggleAudio?: (enabled: boolean) => void;
}

export function CinematicAudioControls({
  emotionalState,
  directorStyle,
  isPlaying = false,
  onToggleAudio
}: CinematicAudioControlsProps) {
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [volumes, setVolumes] = useState({
    master: 70,
    music: 60,
    ambient: 40,
    effects: 80
  });

  useEffect(() => {
    cinematicAudioEngine.setDirectorProfile(directorStyle);
  }, [directorStyle]);

  useEffect(() => {
    if (audioEnabled && isPlaying) {
      cinematicAudioEngine.playAmbientSoundscape(emotionalState);
    }
  }, [emotionalState, audioEnabled, isPlaying]);

  const handleToggleAudio = () => {
    const newState = !audioEnabled;
    setAudioEnabled(newState);
    
    if (newState) {
      cinematicAudioEngine.resume();
    } else {
      cinematicAudioEngine.pause();
    }
    
    onToggleAudio?.(newState);
  };

  const handleVolumeChange = (channel: keyof typeof volumes, value: number[]) => {
    const newVolume = value[0];
    setVolumes(prev => ({ ...prev, [channel]: newVolume }));
    cinematicAudioEngine.setVolume(channel, newVolume / 100);
  };

  const currentProfile = directorAudioProfiles[directorStyle];
  const dominantEmotion = Object.entries(emotionalState)
    .sort(([,a], [,b]) => b - a)[0][0];

  return (
    <Card className="p-4 bg-gradient-to-r from-cinema-charcoal/90 to-cinema-navy/90 border-cinema-gold/20">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Waves className="h-5 w-5 text-cinema-gold" />
              <span className="font-semibold text-cinema-cream">Cinematic Audio</span>
            </div>
            <Badge variant="outline" className="text-cinema-gold border-cinema-gold/50">
              {currentProfile?.name}
            </Badge>
          </div>
          
          <Button
            variant={audioEnabled ? "default" : "outline"}
            size="sm"
            onClick={handleToggleAudio}
            className={audioEnabled ? "bg-cinema-gold text-cinema-charcoal" : ""}
          >
            {audioEnabled ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Enabled
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Enable Audio
              </>
            )}
          </Button>
        </div>

        {/* Current Emotional Audio State */}
        {audioEnabled && (
          <div className="bg-cinema-charcoal/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-cinema-gold animate-pulse" />
              <span className="text-sm text-cinema-cream">
                Playing: <span className="text-cinema-gold capitalize">{dominantEmotion}</span> theme
              </span>
            </div>
            <div className="text-xs text-gray-400">
              {currentProfile?.emotionalCues[dominantEmotion]?.music || "Ambient soundscape"}
            </div>
          </div>
        )}

        {/* Volume Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-cinema-cream" />
              <span className="text-sm text-cinema-cream">Master</span>
              <span className="text-xs text-gray-400 ml-auto">{volumes.master}%</span>
            </div>
            <Slider
              value={[volumes.master]}
              onValueChange={(value) => handleVolumeChange("master", value)}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Music className="h-4 w-4 text-cinema-cream" />
              <span className="text-sm text-cinema-cream">Music</span>
              <span className="text-xs text-gray-400 ml-auto">{volumes.music}%</span>
            </div>
            <Slider
              value={[volumes.music]}
              onValueChange={(value) => handleVolumeChange("music", value)}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Waves className="h-4 w-4 text-cinema-cream" />
              <span className="text-sm text-cinema-cream">Ambient</span>
              <span className="text-xs text-gray-400 ml-auto">{volumes.ambient}%</span>
            </div>
            <Slider
              value={[volumes.ambient]}
              onValueChange={(value) => handleVolumeChange("ambient", value)}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-cinema-cream" />
              <span className="text-sm text-cinema-cream">Effects</span>
              <span className="text-xs text-gray-400 ml-auto">{volumes.effects}%</span>
            </div>
            <Slider
              value={[volumes.effects]}
              onValueChange={(value) => handleVolumeChange("effects", value)}
              max={100}
              step={1}
              className="w-full"
            />
          </div>
        </div>

        {/* Audio Profile Info */}
        {audioEnabled && currentProfile && (
          <div className="border-t border-cinema-gold/20 pt-3">
            <div className="text-xs text-gray-400 space-y-1">
              <div>Voice Style: <span className="text-cinema-cream">{currentProfile.voiceStyle}</span></div>
              <div>Music Theme: <span className="text-cinema-cream">{currentProfile.musicTheme}</span></div>
              <div>
                Ambient: <span className="text-cinema-cream">
                  {currentProfile.ambientSounds.join(", ")}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export function AudioVisualization({ isPlaying }: { isPlaying: boolean }) {
  const [levels, setLevels] = useState<number[]>([]);

  useEffect(() => {
    if (!isPlaying) {
      setLevels([]);
      return;
    }

    const updateVisualization = () => {
      const newLevels = cinematicAudioEngine.getAudioVisualization();
      setLevels(newLevels);
    };

    const interval = setInterval(updateVisualization, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  if (!isPlaying || levels.length === 0) {
    return null;
  }

  return (
    <div className="flex items-end gap-1 h-8">
      {levels.map((level, index) => (
        <div
          key={index}
          className="bg-gradient-to-t from-cinema-gold to-cinema-cream rounded-sm transition-all duration-100"
          style={{
            width: "3px",
            height: `${Math.max(2, level * 32)}px`,
            opacity: level * 0.8 + 0.2
          }}
        />
      ))}
    </div>
  );
}