import { useEffect } from "react";
import { calculateMoodPalette, applyMoodPalette, getMoodIntensityDescription } from "@/lib/mood-palette";
import type { EmotionalState } from "@shared/schema";

interface ImmersiveMoodPaletteProps {
  emotionalState: EmotionalState;
  directorStyle?: string;
  showIndicator?: boolean;
}

export function ImmersiveMoodPalette({ 
  emotionalState, 
  directorStyle = "nolan",
  showIndicator = false 
}: ImmersiveMoodPaletteProps) {
  
  useEffect(() => {
    const palette = calculateMoodPalette(emotionalState, directorStyle);
    applyMoodPalette(palette);
  }, [emotionalState, directorStyle]);

  if (!showIndicator) return null;

  const moodDescription = getMoodIntensityDescription(emotionalState);
  const dominantEmotion = Object.entries(emotionalState)
    .sort(([,a], [,b]) => b - a)[0];

  return (
    <div className="fixed top-4 right-4 z-50 bg-mood-background/80 backdrop-blur-sm border border-mood-border rounded-lg p-3 min-w-48">
      <div className="text-xs font-medium text-mood-text mb-2">Story Atmosphere</div>
      
      <div className="flex items-center space-x-2 mb-2">
        <div 
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: `var(--mood-primary)` }}
        />
        <span className="text-sm text-mood-text capitalize">{moodDescription}</span>
      </div>

      {dominantEmotion && dominantEmotion[1] > 20 && (
        <div className="space-y-1">
          <div className="text-xs text-mood-text/70">
            {dominantEmotion[0]}: {Math.round(dominantEmotion[1])}%
          </div>
          
          <div className="w-full bg-mood-shadow rounded-full h-1.5">
            <div 
              className="h-1.5 rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${dominantEmotion[1]}%`,
                backgroundColor: `var(--mood-highlight)`,
                boxShadow: `0 0 8px var(--mood-glow)`
              }}
            />
          </div>
        </div>
      )}

      <div className="text-xs text-mood-text/50 mt-2 capitalize">
        {directorStyle} style
      </div>
    </div>
  );
}

// Mood transition effects
export function MoodTransitionOverlay({ isTransitioning }: { isTransitioning: boolean }) {
  if (!isTransitioning) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      <div 
        className="absolute inset-0 transition-opacity duration-2000 ease-in-out"
        style={{
          background: `radial-gradient(circle at center, var(--mood-glow) 0%, transparent 70%)`,
          opacity: 0.3
        }}
      />
    </div>
  );
}

// Enhanced story scene with mood integration
export function MoodAwareContainer({ 
  children, 
  className = "",
  useMoodBackground = true 
}: { 
  children: React.ReactNode;
  className?: string;
  useMoodBackground?: boolean;
}) {
  return (
    <div 
      className={`transition-all duration-1000 ease-out ${className}`}
      style={useMoodBackground ? {
        backgroundColor: `var(--mood-background)`,
        borderColor: `var(--mood-border)`,
        color: `var(--mood-text)`,
        boxShadow: `0 0 20px var(--mood-glow)`
      } : {}}
    >
      {children}
    </div>
  );
}