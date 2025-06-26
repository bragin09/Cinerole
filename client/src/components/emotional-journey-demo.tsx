import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, RotateCcw } from "lucide-react";
import { calculateMoodPalette, applyMoodPalette } from "@/lib/mood-palette";
import { AtmosphericEffects, MoodTransitionOverlay } from "@/components/atmospheric-effects";
import { ImmersiveMoodPalette } from "@/components/immersive-mood-palette";
import type { EmotionalState } from "@shared/schema";

interface EmotionalScene {
  id: number;
  title: string;
  description: string;
  narrative: string;
  emotionalState: EmotionalState;
  directorStyle: string;
  duration: number;
}

const emotionalJourney: EmotionalScene[] = [
  {
    id: 1,
    title: "The Awakening",
    description: "A moment of innocent trust before the storm",
    narrative: "You stand in sunlight streaming through ancient windows, believing in the goodness of the world. Everything feels possible.",
    emotionalState: { suspicion: 10, trust: 85, determination: 60, fear: 5, confidence: 80, honor: 90, influence: 30, reputation: 70 },
    directorStyle: "malick",
    duration: 4000
  },
  {
    id: 2,
    title: "First Shadows",
    description: "Doubt creeps in as illusions shatter",
    narrative: "The first crack appears in your certainty. Whispers in the dark suggest that nothing is as it seems.",
    emotionalState: { suspicion: 60, trust: 45, determination: 70, fear: 40, confidence: 55, honor: 75, influence: 40, reputation: 65 },
    directorStyle: "nolan",
    duration: 4000
  },
  {
    id: 3,
    title: "The Betrayal",
    description: "Trust shatters into a thousand pieces",
    narrative: "The knife goes deeper than flesh—it pierces the very core of who you believed yourself to be. Betrayal tastes like copper and regret.",
    emotionalState: { suspicion: 90, trust: 15, determination: 45, fear: 75, confidence: 25, honor: 40, influence: 20, reputation: 30 },
    directorStyle: "tarantino",
    duration: 4000
  },
  {
    id: 4,
    title: "The Abyss",
    description: "Rock bottom has a basement",
    narrative: "In the darkness, you discover that fear has many faces, and they all wear your own. The void stares back with familiar eyes.",
    emotionalState: { suspicion: 95, trust: 5, determination: 20, fear: 95, confidence: 10, honor: 25, influence: 15, reputation: 20 },
    directorStyle: "kubrick",
    duration: 4000
  },
  {
    id: 5,
    title: "The Choice",
    description: "In the depths, a spark of defiance",
    narrative: "From the ashes of who you were, something new begins to burn. The decision crystallizes: surrender or transform.",
    emotionalState: { suspicion: 70, trust: 30, determination: 80, fear: 60, confidence: 45, honor: 60, influence: 35, reputation: 40 },
    directorStyle: "scorsese",
    duration: 4000
  },
  {
    id: 6,
    title: "The Ascension",
    description: "Phoenix rises from the flames",
    narrative: "Each step upward costs everything, but you climb anyway. Legends aren't born from comfort—they're forged in the fires of impossible choices.",
    emotionalState: { suspicion: 40, trust: 70, determination: 95, fear: 25, confidence: 85, honor: 85, influence: 75, reputation: 80 },
    directorStyle: "wright",
    duration: 4000
  },
  {
    id: 7,
    title: "The Legend",
    description: "Myth becomes reality",
    narrative: "You stand transformed, no longer the person who began this journey. The world sees a legend, but you know the price of every scar.",
    emotionalState: { suspicion: 25, trust: 90, determination: 100, fear: 10, confidence: 95, honor: 100, influence: 90, reputation: 95 },
    directorStyle: "nolan",
    duration: 5000
  }
];

export function EmotionalJourneyDemo() {
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const scene = emotionalJourney[currentScene];

  useEffect(() => {
    if (scene) {
      const palette = calculateMoodPalette(scene.emotionalState, scene.directorStyle);
      applyMoodPalette(palette);
    }
  }, [currentScene]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentScene < emotionalJourney.length) {
      interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / (scene.duration / 100));
          
          if (newProgress >= 100) {
            if (currentScene < emotionalJourney.length - 1) {
              setIsTransitioning(true);
              setTimeout(() => {
                setCurrentScene(prev => prev + 1);
                setProgress(0);
                setIsTransitioning(false);
              }, 1000);
            } else {
              setIsPlaying(false);
            }
            return 100;
          }
          
          return newProgress;
        });
      }, 100);
    }

    return () => clearInterval(interval);
  }, [isPlaying, currentScene, scene?.duration]);

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentScene(0);
    setProgress(0);
    setIsTransitioning(false);
  };

  const handleSceneSelect = (sceneIndex: number) => {
    setCurrentScene(sceneIndex);
    setProgress(0);
    setIsPlaying(false);
  };

  return (
    <div className="space-y-6 relative">
      
      {/* Atmospheric Effects */}
      <AtmosphericEffects 
        emotionalState={scene.emotionalState}
        directorStyle={scene.directorStyle}
      />
      
      {/* Transition Overlay */}
      <MoodTransitionOverlay isTransitioning={isTransitioning} />
      
      {/* Mood Indicator */}
      <ImmersiveMoodPalette 
        emotionalState={scene.emotionalState}
        directorStyle={scene.directorStyle}
        showIndicator={true}
      />

      {/* Controls */}
      <Card className="transition-all duration-1000 relative z-10"
            style={{ 
              backgroundColor: 'var(--mood-background)',
              borderColor: 'var(--mood-border)',
              boxShadow: '0 0 20px var(--mood-glow)'
            }}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="transition-colors duration-1000" 
                  style={{ color: 'var(--mood-primary)' }}>
              Emotional Journey Demo
            </span>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="transition-all duration-1000"
                style={{ 
                  borderColor: 'var(--mood-border)',
                  color: 'var(--mood-text)'
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePlay}
                className="transition-all duration-1000"
                style={{ 
                  borderColor: 'var(--mood-primary)',
                  color: 'var(--mood-primary)'
                }}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
            </div>
          </CardTitle>
          <CardDescription className="transition-colors duration-1000" 
                          style={{ color: 'var(--mood-text)', opacity: 0.7 }}>
            Experience a complete emotional transformation through 7 legendary scenes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress 
            value={progress} 
            className="transition-all duration-300"
            style={{ backgroundColor: 'var(--mood-shadow)' }}
          />
          
          <div className="grid grid-cols-7 gap-1">
            {emotionalJourney.map((journeyScene, index) => (
              <button
                key={journeyScene.id}
                onClick={() => handleSceneSelect(index)}
                className={`h-8 rounded text-xs font-medium transition-all duration-1000 ${
                  index === currentScene ? 'ring-2' : ''
                }`}
                style={{
                  backgroundColor: index === currentScene ? 'var(--mood-primary)' : 'var(--mood-shadow)',
                  color: index === currentScene ? 'var(--mood-background)' : 'var(--mood-text)',
                  opacity: index <= currentScene ? 1 : 0.6
                }}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Scene */}
      <Card className="transition-all duration-1000 mood-cinematic-transition relative z-10"
            style={{ 
              backgroundColor: 'var(--mood-background)',
              borderColor: 'var(--mood-border)',
              boxShadow: '0 0 30px var(--mood-glow)'
            }}>
        <CardHeader>
          <CardTitle className="transition-colors duration-1000" 
                    style={{ color: 'var(--mood-primary)' }}>
            {scene.title}
          </CardTitle>
          <CardDescription className="transition-colors duration-1000" 
                          style={{ color: 'var(--mood-highlight)' }}>
            {scene.description} • {scene.directorStyle.charAt(0).toUpperCase() + scene.directorStyle.slice(1)} Style
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-lg leading-relaxed transition-colors duration-1000" 
             style={{ color: 'var(--mood-text)' }}>
            {scene.narrative}
          </p>
          
          <div className="grid grid-cols-4 gap-4 mt-6">
            {Object.entries(scene.emotionalState).map(([emotion, value]) => (
              <div key={emotion} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm capitalize transition-colors duration-1000" 
                        style={{ color: 'var(--mood-text)' }}>
                    {emotion}
                  </span>
                  <span className="text-sm font-medium transition-colors duration-1000" 
                        style={{ color: 'var(--mood-highlight)' }}>
                    {value}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full transition-all duration-1000"
                     style={{ backgroundColor: 'var(--mood-shadow)' }}>
                  <div 
                    className="h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${value}%`,
                      backgroundColor: value > 70 ? 'var(--mood-highlight)' : 
                                     value > 40 ? 'var(--mood-primary)' : 'var(--mood-accent)',
                      boxShadow: value > 70 ? '0 0 8px var(--mood-glow)' : 'none'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Journey Overview */}
      <Card className="transition-all duration-1000 relative z-10"
            style={{ 
              backgroundColor: 'var(--mood-background)',
              borderColor: 'var(--mood-border)'
            }}>
        <CardHeader>
          <CardTitle className="transition-colors duration-1000" 
                    style={{ color: 'var(--mood-primary)' }}>
            The Hero's Emotional Arc
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {emotionalJourney.map((journeyScene, index) => (
              <div 
                key={journeyScene.id}
                className={`p-3 rounded border cursor-pointer transition-all duration-1000 ${
                  index === currentScene ? 'ring-2' : ''
                }`}
                style={{
                  borderColor: 'var(--mood-border)',
                  backgroundColor: index === currentScene ? 'var(--mood-shadow)' : 'transparent',
                  opacity: index <= currentScene ? 1 : 0.5
                }}
                onClick={() => handleSceneSelect(index)}
              >
                <div className="text-sm font-medium transition-colors duration-1000" 
                     style={{ color: 'var(--mood-primary)' }}>
                  {journeyScene.title}
                </div>
                <div className="text-xs mt-1 transition-colors duration-1000" 
                     style={{ color: 'var(--mood-text)', opacity: 0.8 }}>
                  {journeyScene.directorStyle}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}