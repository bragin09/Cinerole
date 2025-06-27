import { useMemo } from "react";
import type { EmotionalState } from "@shared/schema";

interface MoodPaletteProps {
  emotionalState: EmotionalState;
  className?: string;
}

export function MoodPalette({ emotionalState, className = "" }: MoodPaletteProps) {
  const moodColors = useMemo(() => {
    const { trust, determination, fear, confidence, suspicion, honor } = emotionalState;
    
    // Calculate dominant emotion
    const emotions = { trust, determination, fear, confidence, suspicion, honor };
    const maxEmotion = Object.entries(emotions).reduce((a, b) => emotions[a[0]] > emotions[b[0]] ? a : b);
    
    // Color palette based on dominant emotion
    const colorMap = {
      trust: { primary: "#3B82F6", secondary: "#93C5FD", accent: "#DBEAFE" },
      determination: { primary: "#DC2626", secondary: "#FCA5A5", accent: "#FEE2E2" },
      fear: { primary: "#7C2D12", secondary: "#A3A3A3", accent: "#F5F5F5" },
      confidence: { primary: "#D97706", secondary: "#FCD34D", accent: "#FEF3C7" },
      suspicion: { primary: "#7C3AED", secondary: "#C4B5FD", accent: "#EDE9FE" },
      honor: { primary: "#059669", secondary: "#6EE7B7", accent: "#D1FAE5" }
    };
    
    return colorMap[maxEmotion[0] as keyof typeof colorMap] || colorMap.trust;
  }, [emotionalState]);

  return (
    <div 
      className={`fixed top-0 left-0 w-full h-2 z-50 transition-all duration-1000 ${className}`}
      style={{
        background: `linear-gradient(90deg, ${moodColors.primary} 0%, ${moodColors.secondary} 50%, ${moodColors.accent} 100%)`
      }}
    />
  );
}