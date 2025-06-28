import React, { useEffect } from "react";
import type { EmotionalState, DirectorStyle } from "@shared/schema";

interface StoryAtmosphereProps {
  emotionalState: EmotionalState;
  directorStyle?: string;
  children: React.ReactNode;
}

// Director-specific color palettes
const directorPalettes = {
  nolan: {
    primary: "hsl(200, 100%, 70%)", // Cool blue
    secondary: "hsl(240, 15%, 20%)", // Dark blue-gray
    accent: "hsl(30, 100%, 50%)", // Orange
    background: "linear-gradient(135deg, hsl(220, 20%, 8%) 0%, hsl(240, 15%, 12%) 100%)"
  },
  tarantino: {
    primary: "hsl(45, 100%, 60%)", // Golden yellow
    secondary: "hsl(0, 80%, 40%)", // Deep red
    accent: "hsl(35, 100%, 50%)", // Orange
    background: "linear-gradient(135deg, hsl(30, 30%, 10%) 0%, hsl(0, 20%, 8%) 100%)"
  },
  malick: {
    primary: "hsl(50, 80%, 70%)", // Warm wheat
    secondary: "hsl(25, 60%, 45%)", // Earth brown
    accent: "hsl(90, 40%, 60%)", // Sage green
    background: "linear-gradient(135deg, hsl(40, 25%, 12%) 0%, hsl(60, 15%, 8%) 100%)"
  },
  kubrick: {
    primary: "hsl(0, 0%, 90%)", // Pure white
    secondary: "hsl(0, 0%, 20%)", // Gray
    accent: "hsl(0, 100%, 50%)", // Pure red
    background: "linear-gradient(135deg, hsl(0, 0%, 5%) 0%, hsl(0, 0%, 15%) 100%)"
  },
  scorsese: {
    primary: "hsl(15, 90%, 60%)", // Warm red
    secondary: "hsl(35, 70%, 50%)", // Gold
    accent: "hsl(200, 60%, 50%)", // Blue
    background: "linear-gradient(135deg, hsl(15, 40%, 8%) 0%, hsl(35, 30%, 12%) 100%)"
  },
  wright: {
    primary: "hsl(300, 80%, 70%)", // Bright magenta
    secondary: "hsl(180, 70%, 50%)", // Cyan
    accent: "hsl(60, 100%, 60%)", // Bright yellow
    background: "linear-gradient(135deg, hsl(280, 40%, 10%) 0%, hsl(200, 30%, 8%) 100%)"
  }
};

// Emotional state color modifiers
const getEmotionalColorModifier = (emotionalState: EmotionalState) => {
  const { suspicion, trust, determination, fear, confidence, honor, influence, reputation } = emotionalState;
  
  // Calculate dominant emotions
  const dominantEmotion = Object.entries(emotionalState)
    .sort(([,a], [,b]) => b - a)[0][0] as keyof EmotionalState;
  
  switch (dominantEmotion) {
    case 'fear':
      return {
        filter: `brightness(0.7) sepia(0.3) hue-rotate(240deg)`,
        overlay: 'hsla(240, 50%, 10%, 0.3)'
      };
    case 'trust':
      return {
        filter: `brightness(1.1) sepia(0.2) hue-rotate(120deg)`,
        overlay: 'hsla(120, 30%, 20%, 0.2)'
      };
    case 'determination':
      return {
        filter: `brightness(1.2) contrast(1.3) sepia(0.4) hue-rotate(30deg)`,
        overlay: 'hsla(30, 60%, 15%, 0.3)'
      };
    case 'suspicion':
      return {
        filter: `brightness(0.8) contrast(1.4) sepia(0.5) hue-rotate(0deg)`,
        overlay: 'hsla(0, 40%, 10%, 0.4)'
      };
    case 'confidence':
      return {
        filter: `brightness(1.3) saturate(1.2) hue-rotate(45deg)`,
        overlay: 'hsla(45, 70%, 25%, 0.2)'
      };
    case 'honor':
      return {
        filter: `brightness(1.1) sepia(0.3) hue-rotate(210deg)`,
        overlay: 'hsla(210, 50%, 20%, 0.2)'
      };
    case 'influence':
      return {
        filter: `brightness(1.2) contrast(1.2) hue-rotate(270deg)`,
        overlay: 'hsla(270, 60%, 15%, 0.3)'
      };
    case 'reputation':
      return {
        filter: `brightness(1.1) sepia(0.2) hue-rotate(50deg)`,
        overlay: 'hsla(50, 40%, 20%, 0.2)'
      };
    default:
      return {
        filter: 'brightness(1)',
        overlay: 'transparent'
      };
  }
};

export function StoryAtmosphere({ emotionalState, directorStyle = "nolan", children }: StoryAtmosphereProps) {
  const palette = directorPalettes[directorStyle as keyof typeof directorPalettes] || directorPalettes.nolan;
  const emotionalModifier = getEmotionalColorModifier(emotionalState);

  useEffect(() => {
    // Apply dynamic CSS custom properties
    const root = document.documentElement;
    
    root.style.setProperty('--story-primary', palette.primary);
    root.style.setProperty('--story-secondary', palette.secondary);
    root.style.setProperty('--story-accent', palette.accent);
    root.style.setProperty('--story-background', palette.background);
    root.style.setProperty('--emotional-filter', emotionalModifier.filter);
    root.style.setProperty('--emotional-overlay', emotionalModifier.overlay);

    // Cleanup on unmount
    return () => {
      root.style.removeProperty('--story-primary');
      root.style.removeProperty('--story-secondary');
      root.style.removeProperty('--story-accent');
      root.style.removeProperty('--story-background');
      root.style.removeProperty('--emotional-filter');
      root.style.removeProperty('--emotional-overlay');
    };
  }, [palette, emotionalModifier]);

  return (
    <div 
      className="story-atmosphere relative min-h-screen transition-all duration-1000 ease-in-out"
      style={{
        background: palette.background,
        filter: emotionalModifier.filter
      }}
    >
      {/* Emotional overlay */}
      <div 
        className="absolute inset-0 pointer-events-none transition-all duration-1000 ease-in-out"
        style={{
          background: emotionalModifier.overlay
        }}
      />
      
      {/* Atmospheric particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full opacity-20 animate-pulse"
            style={{
              background: palette.primary,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>
      
      {children}
    </div>
  );
}