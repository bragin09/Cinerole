import type { EmotionalState } from "@shared/schema";

export interface MoodPalette {
  primary: string;
  secondary: string;
  background: string;
  accent: string;
  text: string;
  highlight: string;
  shadow: string;
  border: string;
  glow: string;
}

export interface DirectorMoodProfile {
  id: string;
  name: string;
  basePalette: MoodPalette;
  emotionalModifiers: {
    [emotion: string]: (intensity: number) => Partial<MoodPalette>;
  };
}

// Director-specific mood profiles
export const directorMoodProfiles: Record<string, DirectorMoodProfile> = {
  nolan: {
    id: "nolan",
    name: "Christopher Nolan",
    basePalette: {
      primary: "hsl(200, 20%, 40%)",
      secondary: "hsl(210, 15%, 25%)",
      background: "hsl(220, 10%, 8%)",
      accent: "hsl(45, 30%, 50%)",
      text: "hsl(210, 20%, 85%)",
      highlight: "hsl(200, 40%, 60%)",
      shadow: "hsl(220, 20%, 5%)",
      border: "hsl(210, 15%, 20%)",
      glow: "hsla(200, 40%, 60%, 0.3)"
    },
    emotionalModifiers: {
      suspicion: (intensity) => ({
        primary: `hsl(${Math.max(200 - intensity, 120)}, 30%, ${Math.max(40 - intensity/3, 25)}%)`,
        glow: `hsla(${Math.max(200 - intensity, 120)}, 40%, 60%, ${0.2 + intensity/200})`
      }),
      determination: (intensity) => ({
        accent: `hsl(45, ${30 + intensity/2}%, ${50 + intensity/4}%)`,
        highlight: `hsl(200, ${40 + intensity/3}%, ${60 + intensity/5}%)`
      }),
      fear: (intensity) => ({
        background: `hsl(220, ${10 + intensity/5}%, ${Math.max(8 - intensity/10, 3)}%)`,
        shadow: `hsl(220, ${20 + intensity/3}%, ${Math.max(5 - intensity/15, 2)}%)`
      })
    }
  },
  tarantino: {
    id: "tarantino",
    name: "Quentin Tarantino",
    basePalette: {
      primary: "hsl(0, 70%, 45%)",
      secondary: "hsl(30, 40%, 20%)",
      background: "hsl(0, 0%, 5%)",
      accent: "hsl(45, 80%, 55%)",
      text: "hsl(0, 0%, 90%)",
      highlight: "hsl(0, 80%, 65%)",
      shadow: "hsl(0, 0%, 3%)",
      border: "hsl(0, 20%, 15%)",
      glow: "hsla(0, 70%, 45%, 0.4)"
    },
    emotionalModifiers: {
      confidence: (intensity) => ({
        primary: `hsl(0, ${70 + intensity/4}%, ${45 + intensity/8}%)`,
        accent: `hsl(45, ${80 + intensity/8}%, ${55 + intensity/6}%)`
      }),
      trust: (intensity) => ({
        accent: `hsl(${45 + intensity/3}, 80%, 55%)`,
        text: `hsl(0, 0%, ${90 + intensity/10}%)`
      }),
      honor: (intensity) => ({
        highlight: `hsl(0, ${80 + intensity/5}%, ${65 + intensity/8}%)`,
        glow: `hsla(0, 70%, 45%, ${0.4 + intensity/250})`
      })
    }
  },
  malick: {
    id: "malick",
    name: "Terrence Malick",
    basePalette: {
      primary: "hsl(30, 60%, 45%)",
      secondary: "hsl(120, 30%, 25%)",
      background: "hsl(40, 20%, 8%)",
      accent: "hsl(60, 70%, 60%)",
      text: "hsl(30, 15%, 85%)",
      highlight: "hsl(30, 80%, 70%)",
      shadow: "hsl(40, 30%, 5%)",
      border: "hsl(30, 25%, 20%)",
      glow: "hsla(30, 60%, 45%, 0.3)"
    },
    emotionalModifiers: {
      trust: (intensity) => ({
        secondary: `hsl(${120 + intensity/4}, ${30 + intensity/4}%, ${25 + intensity/6}%)`,
        accent: `hsl(60, ${70 + intensity/6}%, ${60 + intensity/8}%)`
      }),
      determination: (intensity) => ({
        primary: `hsl(30, ${60 + intensity/3}%, ${45 + intensity/5}%)`,
        highlight: `hsl(30, ${80 + intensity/8}%, ${70 + intensity/6}%)`
      })
    }
  },
  kubrick: {
    id: "kubrick",
    name: "Stanley Kubrick",
    basePalette: {
      primary: "hsl(0, 0%, 50%)",
      secondary: "hsl(0, 0%, 20%)",
      background: "hsl(0, 0%, 3%)",
      accent: "hsl(0, 100%, 40%)",
      text: "hsl(0, 0%, 95%)",
      highlight: "hsl(0, 0%, 80%)",
      shadow: "hsl(0, 0%, 1%)",
      border: "hsl(0, 0%, 15%)",
      glow: "hsla(0, 0%, 50%, 0.2)"
    },
    emotionalModifiers: {
      fear: (intensity) => ({
        accent: `hsl(0, ${100 - intensity/3}%, ${Math.max(40 - intensity/4, 20)}%)`,
        background: `hsl(0, 0%, ${Math.max(3 - intensity/25, 1)}%)`
      }),
      suspicion: (intensity) => ({
        primary: `hsl(0, 0%, ${Math.max(50 - intensity/3, 25)}%)`,
        glow: `hsla(0, 0%, 50%, ${0.2 + intensity/300})`
      })
    }
  },
  scorsese: {
    id: "scorsese",
    name: "Martin Scorsese",
    basePalette: {
      primary: "hsl(15, 80%, 50%)",
      secondary: "hsl(30, 50%, 30%)",
      background: "hsl(10, 20%, 6%)",
      accent: "hsl(45, 90%, 60%)",
      text: "hsl(15, 10%, 90%)",
      highlight: "hsl(15, 100%, 70%)",
      shadow: "hsl(10, 30%, 4%)",
      border: "hsl(15, 40%, 18%)",
      glow: "hsla(15, 80%, 50%, 0.4)"
    },
    emotionalModifiers: {
      influence: (intensity) => ({
        primary: `hsl(15, ${80 + intensity/6}%, ${50 + intensity/8}%)`,
        highlight: `hsl(15, ${100 + intensity/10}%, ${70 + intensity/6}%)`
      }),
      reputation: (intensity) => ({
        accent: `hsl(45, ${90 + intensity/10}%, ${60 + intensity/8}%)`,
        glow: `hsla(15, 80%, 50%, ${0.4 + intensity/200})`
      })
    }
  },
  wright: {
    id: "wright",
    name: "Edgar Wright",
    basePalette: {
      primary: "hsl(340, 70%, 50%)",
      secondary: "hsl(200, 60%, 40%)",
      background: "hsl(260, 15%, 8%)",
      accent: "hsl(60, 100%, 65%)",
      text: "hsl(340, 5%, 90%)",
      highlight: "hsl(340, 90%, 70%)",
      shadow: "hsl(260, 20%, 5%)",
      border: "hsl(340, 30%, 20%)",
      glow: "hsla(340, 70%, 50%, 0.3)"
    },
    emotionalModifiers: {
      confidence: (intensity) => ({
        accent: `hsl(60, 100%, ${65 + intensity/6}%)`,
        highlight: `hsl(340, ${90 + intensity/8}%, ${70 + intensity/5}%)`
      }),
      determination: (intensity) => ({
        primary: `hsl(340, ${70 + intensity/4}%, ${50 + intensity/6}%)`,
        secondary: `hsl(200, ${60 + intensity/5}%, ${40 + intensity/8}%)`
      })
    }
  }
};

export function calculateMoodPalette(
  emotionalState: EmotionalState,
  directorStyle: string = "nolan"
): MoodPalette {
  const profile = directorMoodProfiles[directorStyle] || directorMoodProfiles.nolan;
  let palette = { ...profile.basePalette };

  // Apply emotional modifiers
  Object.entries(emotionalState).forEach(([emotion, intensity]) => {
    if (profile.emotionalModifiers[emotion] && intensity > 0) {
      const modifier = profile.emotionalModifiers[emotion](intensity);
      palette = { ...palette, ...modifier };
    }
  });

  return palette;
}

export function applyMoodPalette(palette: MoodPalette) {
  const root = document.documentElement;
  
  root.style.setProperty('--mood-primary', palette.primary);
  root.style.setProperty('--mood-secondary', palette.secondary);
  root.style.setProperty('--mood-background', palette.background);
  root.style.setProperty('--mood-accent', palette.accent);
  root.style.setProperty('--mood-text', palette.text);
  root.style.setProperty('--mood-highlight', palette.highlight);
  root.style.setProperty('--mood-shadow', palette.shadow);
  root.style.setProperty('--mood-border', palette.border);
  root.style.setProperty('--mood-glow', palette.glow);
}

export function getMoodIntensityDescription(emotionalState: EmotionalState): string {
  const dominantEmotion = Object.entries(emotionalState)
    .sort(([,a], [,b]) => b - a)[0];
  
  if (!dominantEmotion || dominantEmotion[1] < 20) {
    return "neutral";
  }
  
  const [emotion, intensity] = dominantEmotion;
  
  if (intensity > 80) return `intense ${emotion}`;
  if (intensity > 60) return `strong ${emotion}`;
  if (intensity > 40) return `moderate ${emotion}`;
  return `subtle ${emotion}`;
}