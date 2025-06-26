import { useState, useEffect } from "react";
import { MoodDemoControls } from "@/components/mood-demo-controls";
import { ImmersiveMoodPalette } from "@/components/immersive-mood-palette";
import { AtmosphericEffects, MoodTransitionOverlay } from "@/components/atmospheric-effects";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calculateMoodPalette, applyMoodPalette } from "@/lib/mood-palette";
import type { EmotionalState } from "@shared/schema";

export default function MoodDemo() {
  const [emotionalState, setEmotionalState] = useState<EmotionalState>({
    suspicion: 30,
    trust: 60,
    determination: 70,
    fear: 20,
    confidence: 80,
    honor: 65,
    influence: 45,
    reputation: 55
  });

  const [directorStyle, setDirectorStyle] = useState("nolan");
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Apply initial mood palette
  useEffect(() => {
    const palette = calculateMoodPalette(emotionalState, directorStyle);
    applyMoodPalette(palette);
  }, []);

  const handleEmotionalStateChange = (newState: EmotionalState) => {
    setIsTransitioning(true);
    setEmotionalState(newState);
    setTimeout(() => setIsTransitioning(false), 2000);
  };

  const handleDirectorStyleChange = (style: string) => {
    setIsTransitioning(true);
    setDirectorStyle(style);
    setTimeout(() => setIsTransitioning(false), 2000);
  };

  return (
    <div className="min-h-screen p-6 space-y-6 transition-all duration-1000 relative"
         style={{ backgroundColor: 'var(--mood-background)' }}>
      
      {/* Atmospheric Effects */}
      <AtmosphericEffects 
        emotionalState={emotionalState}
        directorStyle={directorStyle}
      />
      
      {/* Transition Overlay */}
      <MoodTransitionOverlay isTransitioning={isTransitioning} />
      
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold transition-colors duration-1000" 
            style={{ color: 'var(--mood-primary)' }}>
          Immersive Mood Palette Demo
        </h1>
        <p className="text-lg transition-colors duration-1000" 
           style={{ color: 'var(--mood-text)', opacity: 0.8 }}>
          Experience how the interface responds to emotional states and director styles
        </p>
      </div>

      {/* Mood Indicator */}
      <ImmersiveMoodPalette 
        emotionalState={emotionalState}
        directorStyle={directorStyle}
        showIndicator={true}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Controls */}
        <div>
          <MoodDemoControls
            onEmotionalStateChange={handleEmotionalStateChange}
            onDirectorStyleChange={handleDirectorStyleChange}
          />
        </div>

        {/* Demo Content */}
        <div className="space-y-6">
          
          {/* Example Story Scene */}
          <Card className="transition-all duration-1000 mood-cinematic-transition relative z-10"
                style={{ 
                  backgroundColor: 'var(--mood-background)',
                  borderColor: 'var(--mood-border)',
                  boxShadow: '0 0 20px var(--mood-glow)'
                }}>
            <CardHeader>
              <CardTitle className="transition-colors duration-1000" 
                        style={{ color: 'var(--mood-primary)' }}>
                Interactive Story Scene
              </CardTitle>
              <CardDescription className="transition-colors duration-1000" 
                              style={{ color: 'var(--mood-text)', opacity: 0.7 }}>
                Experience how emotions transform the narrative atmosphere
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose transition-colors duration-1000" 
                   style={{ color: 'var(--mood-text)' }}>
                <p className="text-lg leading-relaxed">
                  The rain drums against the window like desperate fingers. You pause at the threshold, 
                  feeling the weight of the moment settling into your bones. Behind you, the familiar world 
                  dissolves into shadow. Ahead, possibility and peril dance together in the flickering candlelight.
                </p>
                
                <p className="text-base mt-4">
                  <em style={{ color: 'var(--mood-highlight)' }}>
                    The voice of your legend whispers: "This is where heroes are forged or broken. 
                    Choose not just with your mind, but with the echo of who you wish to become."
                  </em>
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="p-3 rounded border transition-all duration-1000 cursor-pointer hover:scale-105"
                     style={{ 
                       borderColor: 'var(--mood-border)',
                       backgroundColor: 'var(--mood-shadow)'
                     }}>
                  <div className="text-sm font-medium transition-colors duration-1000" 
                       style={{ color: 'var(--mood-primary)' }}>
                    Trust your instincts
                  </div>
                  <div className="text-xs mt-1 transition-colors duration-1000" 
                       style={{ color: 'var(--mood-text)', opacity: 0.8 }}>
                    +20 Determination, +15 Confidence
                  </div>
                </div>
                
                <div className="p-3 rounded border transition-all duration-1000 cursor-pointer hover:scale-105"
                     style={{ 
                       borderColor: 'var(--mood-border)',
                       backgroundColor: 'var(--mood-shadow)'
                     }}>
                  <div className="text-sm font-medium transition-colors duration-1000" 
                       style={{ color: 'var(--mood-primary)' }}>
                    Analyze the situation
                  </div>
                  <div className="text-xs mt-1 transition-colors duration-1000" 
                       style={{ color: 'var(--mood-text)', opacity: 0.8 }}>
                    +25 Suspicion, +10 Influence
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="outline" 
                       className="transition-all duration-1000"
                       style={{ 
                         borderColor: 'var(--mood-border)',
                         color: 'var(--mood-text)'
                       }}>
                  Atmospheric
                </Badge>
                <Badge variant="outline"
                       className="transition-all duration-1000"
                       style={{ 
                         borderColor: 'var(--mood-highlight)',
                         color: 'var(--mood-highlight)'
                       }}>
                  {directorStyle.charAt(0).toUpperCase() + directorStyle.slice(1)} Style
                </Badge>
                <Badge variant="outline"
                       className="transition-all duration-1000"
                       style={{ 
                         borderColor: 'var(--mood-accent)',
                         color: 'var(--mood-accent)'
                       }}>
                  Living Legend
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Emotional Intensity Display */}
          <Card className="transition-all duration-1000"
                style={{ 
                  backgroundColor: 'var(--mood-background)',
                  borderColor: 'var(--mood-border)'
                }}>
            <CardHeader>
              <CardTitle className="transition-colors duration-1000" 
                        style={{ color: 'var(--mood-primary)' }}>
                Current Emotional Landscape
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(emotionalState).map(([emotion, value]) => (
                  <div key={emotion} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm capitalize transition-colors duration-1000" 
                            style={{ color: 'var(--mood-text)' }}>
                        {emotion}
                      </span>
                      <span className="text-sm transition-colors duration-1000" 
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
                          backgroundColor: value > 60 ? 'var(--mood-highlight)' : 'var(--mood-accent)',
                          boxShadow: value > 60 ? '0 0 8px var(--mood-glow)' : 'none'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Director Style Info */}
          <Card className="transition-all duration-1000"
                style={{ 
                  backgroundColor: 'var(--mood-background)',
                  borderColor: 'var(--mood-border)'
                }}>
            <CardHeader>
              <CardTitle className="transition-colors duration-1000" 
                        style={{ color: 'var(--mood-primary)' }}>
                Active Director Style
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <h3 className="text-2xl font-bold capitalize transition-colors duration-1000" 
                    style={{ color: 'var(--mood-highlight)' }}>
                  {directorStyle}
                </h3>
                <p className="text-sm mt-2 transition-colors duration-1000" 
                   style={{ color: 'var(--mood-text)', opacity: 0.7 }}>
                  Each director brings unique visual signatures and emotional palettes to the experience
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Instructions */}
      <Card className="transition-all duration-1000"
            style={{ 
              backgroundColor: 'var(--mood-background)',
              borderColor: 'var(--mood-border)'
            }}>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-medium transition-colors duration-1000" 
                style={{ color: 'var(--mood-primary)' }}>
              How to Experience the Mood Palette
            </h3>
            <p className="text-sm transition-colors duration-1000" 
               style={{ color: 'var(--mood-text)', opacity: 0.8 }}>
              Use the controls on the left to adjust emotional states and director styles. 
              Watch as the entire interface transforms to reflect the emotional atmosphere of your story.
            </p>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}