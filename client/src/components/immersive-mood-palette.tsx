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
    <div className="fixed top-4 right-4 z-50 backdrop-blur-sm rounded-lg p-3 min-w-48 transition-all duration-1000"
         style={{ 
           backgroundColor: `var(--mood-background)`,
           borderColor: `var(--mood-border)`,
           boxShadow: `0 0 20px var(--mood-glow)`,
           border: '1px solid'
         }}>
      <div className="text-xs font-medium mb-2 transition-colors duration-1000" 
           style={{ color: `var(--mood-text)` }}>
        Story Atmosphere
      </div>
      
      <div className="flex items-center space-x-2 mb-2">
        <div 
          className="w-3 h-3 rounded-full mood-pulse transition-all duration-1000"
          style={{ backgroundColor: `var(--mood-primary)` }}
        />
        <span className="text-sm capitalize transition-colors duration-1000" 
              style={{ color: `var(--mood-text)` }}>
          {moodDescription}
        </span>
      </div>

      {dominantEmotion && dominantEmotion[1] > 20 && (
        <div className="space-y-1">
          <div className="text-xs transition-colors duration-1000" 
               style={{ color: `var(--mood-text)` }}>
            {dominantEmotion[0]}: {Math.round(dominantEmotion[1])}%
          </div>
          
          <div className="w-full rounded-full h-1.5 transition-all duration-1000"
               style={{ backgroundColor: `var(--mood-shadow)` }}>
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

      <div className="text-xs mt-2 capitalize transition-colors duration-1000" 
           style={{ color: `var(--mood-text)`, opacity: 0.7 }}>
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