import { useEffect, useState } from "react";
import type { EmotionalState } from "@shared/schema";

interface AtmosphericEffectsProps {
  emotionalState: EmotionalState;
  directorStyle?: string;
  intensity?: "low" | "medium" | "high";
}

export function AtmosphericEffects({ emotionalState, directorStyle = "nolan", intensity = "medium" }: AtmosphericEffectsProps) {
  const [particles, setParticles] = useState<Array<{ id: number; delay: number; x: number }>>([]);

  // Calculate emotional intensity
  const totalIntensity = Object.values(emotionalState).reduce((sum, val) => sum + val, 0) / Object.keys(emotionalState).length;
  const dominantEmotion = Object.entries(emotionalState).sort(([,a], [,b]) => b - a)[0];

  useEffect(() => {
    // Generate particles based on emotional intensity
    const particleCount = Math.floor(totalIntensity / 10);
    const newParticles = Array.from({ length: Math.min(particleCount, 20) }, (_, i) => ({
      id: i,
      delay: Math.random() * 8,
      x: Math.random() * 100
    }));
    setParticles(newParticles);
  }, [totalIntensity]);

  // Determine particle color based on dominant emotion
  const getParticleColor = () => {
    if (!dominantEmotion) return 'var(--mood-glow)';
    
    const [emotion, value] = dominantEmotion;
    if (value < 30) return 'var(--mood-glow)';
    
    switch (emotion) {
      case 'suspicion': return 'rgba(147, 51, 234, 0.6)'; // Purple
      case 'fear': return 'rgba(239, 68, 68, 0.6)'; // Red
      case 'trust': return 'rgba(59, 130, 246, 0.6)'; // Blue
      case 'determination': return 'rgba(245, 158, 11, 0.6)'; // Amber
      case 'confidence': return 'rgba(34, 197, 94, 0.6)'; // Green
      case 'honor': return 'rgba(168, 85, 247, 0.6)'; // Violet
      case 'influence': return 'rgba(249, 115, 22, 0.6)'; // Orange
      case 'reputation': return 'rgba(236, 72, 153, 0.6)'; // Pink
      default: return 'var(--mood-glow)';
    }
  };

  const intensityClass = totalIntensity > 70 ? 'mood-intensity-high' : 
                        totalIntensity > 40 ? 'mood-intensity-medium' : 
                        'mood-intensity-low';

  return (
    <div className={`mood-atmosphere ${intensityClass}`}>
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="mood-particle"
          style={{
            left: `${particle.x}%`,
            animationDelay: `${particle.delay}s`,
            backgroundColor: getParticleColor(),
            boxShadow: `0 0 6px ${getParticleColor()}`
          }}
        />
      ))}
      
      {/* Cinematic sweep effect for high intensity moments */}
      {totalIntensity > 80 && (
        <div className="mood-cinematic-transition" />
      )}
    </div>
  );
}

export function MoodTransitionOverlay({ isTransitioning }: { isTransitioning: boolean }) {
  if (!isTransitioning) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-40 transition-opacity duration-1000">
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at center, var(--mood-glow) 0%, transparent 70%)`,
          animation: 'moodTransition 2s ease-out'
        }}
      />
    </div>
  );
}