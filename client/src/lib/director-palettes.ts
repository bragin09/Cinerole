// Director-specific color palettes for cinematic theming
export interface DirectorPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  themeColors: string[];
  cssVariables: Record<string, string>;
}

export const directorPalettes: Record<string, DirectorPalette> = {
  nolan: {
    id: "nolan",
    name: "Christopher Nolan",
    primary: "hsl(210, 40%, 30%)", // Deep blue-gray
    secondary: "hsl(220, 20%, 25%)", // Cool gray
    accent: "hsl(45, 80%, 65%)", // Warm gold
    background: "hsl(220, 15%, 8%)", // Very dark blue-gray
    surface: "hsl(220, 12%, 12%)", // Dark surface
    text: "hsl(210, 15%, 85%)", // Cool white
    textSecondary: "hsl(210, 10%, 65%)", // Cool gray text
    border: "hsl(220, 15%, 20%)", // Dark border
    themeColors: ["#374151", "#4B5563", "#6B7280", "#9CA3AF"], // Cool grays
    cssVariables: {
      "--director-primary": "210, 40%, 30%",
      "--director-secondary": "220, 20%, 25%",
      "--director-accent": "45, 80%, 65%",
      "--director-background": "220, 15%, 8%",
      "--director-surface": "220, 12%, 12%",
      "--director-text": "210, 15%, 85%",
      "--director-border": "220, 15%, 20%"
    }
  },
  tarantino: {
    id: "tarantino",
    name: "Quentin Tarantino",
    primary: "hsl(0, 65%, 45%)", // Deep red
    secondary: "hsl(25, 80%, 50%)", // Orange-red
    accent: "hsl(45, 95%, 55%)", // Bright yellow
    background: "hsl(0, 0%, 5%)", // Pure black
    surface: "hsl(0, 20%, 10%)", // Dark red-black
    text: "hsl(45, 100%, 90%)", // Warm white
    textSecondary: "hsl(25, 40%, 70%)", // Warm gray
    border: "hsl(0, 40%, 25%)", // Dark red border
    themeColors: ["#7F1D1D", "#DC2626", "#EF4444", "#F87171"], // Reds
    cssVariables: {
      "--director-primary": "0, 65%, 45%",
      "--director-secondary": "25, 80%, 50%",
      "--director-accent": "45, 95%, 55%",
      "--director-background": "0, 0%, 5%",
      "--director-surface": "0, 20%, 10%",
      "--director-text": "45, 100%, 90%",
      "--director-border": "0, 40%, 25%"
    }
  },
  malick: {
    id: "malick",
    name: "Terrence Malick",
    primary: "hsl(80, 30%, 35%)", // Earthy green
    secondary: "hsl(35, 40%, 40%)", // Warm brown
    accent: "hsl(45, 70%, 60%)", // Golden wheat
    background: "hsl(40, 15%, 8%)", // Dark earth
    surface: "hsl(35, 20%, 12%)", // Rich brown surface
    text: "hsl(45, 30%, 85%)", // Warm cream
    textSecondary: "hsl(35, 25%, 65%)", // Warm tan
    border: "hsl(35, 25%, 20%)", // Brown border
    themeColors: ["#365314", "#4D7C0F", "#65A30D", "#84CC16"], // Earth greens
    cssVariables: {
      "--director-primary": "80, 30%, 35%",
      "--director-secondary": "35, 40%, 40%",
      "--director-accent": "45, 70%, 60%",
      "--director-background": "40, 15%, 8%",
      "--director-surface": "35, 20%, 12%",
      "--director-text": "45, 30%, 85%",
      "--director-border": "35, 25%, 20%"
    }
  },
  kubrick: {
    id: "kubrick",
    name: "Stanley Kubrick",
    primary: "hsl(0, 0%, 25%)", // Pure gray
    secondary: "hsl(0, 0%, 20%)", // Darker gray
    accent: "hsl(0, 80%, 50%)", // Stark red
    background: "hsl(0, 0%, 3%)", // Near black
    surface: "hsl(0, 0%, 8%)", // Dark gray surface
    text: "hsl(0, 0%, 95%)", // Pure white
    textSecondary: "hsl(0, 0%, 70%)", // Mid gray
    border: "hsl(0, 0%, 15%)", // Dark gray border
    themeColors: ["#171717", "#262626", "#404040", "#525252"], // Monochrome
    cssVariables: {
      "--director-primary": "0, 0%, 25%",
      "--director-secondary": "0, 0%, 20%",
      "--director-accent": "0, 80%, 50%",
      "--director-background": "0, 0%, 3%",
      "--director-surface": "0, 0%, 8%",
      "--director-text": "0, 0%, 95%",
      "--director-border": "0, 0%, 15%"
    }
  },
  scorsese: {
    id: "scorsese",
    name: "Martin Scorsese",
    primary: "hsl(15, 60%, 40%)", // Rich brown-red
    secondary: "hsl(30, 50%, 35%)", // Deep amber
    accent: "hsl(45, 85%, 55%)", // Warm gold
    background: "hsl(20, 20%, 6%)", // Dark warm brown
    surface: "hsl(15, 25%, 10%)", // Rich dark surface
    text: "hsl(45, 40%, 88%)", // Warm ivory
    textSecondary: "hsl(30, 30%, 68%)", // Warm beige
    border: "hsl(15, 35%, 18%)", // Dark amber border
    themeColors: ["#7C2D12", "#C2410C", "#EA580C", "#FB923C"], // Warm oranges
    cssVariables: {
      "--director-primary": "15, 60%, 40%",
      "--director-secondary": "30, 50%, 35%",
      "--director-accent": "45, 85%, 55%",
      "--director-background": "20, 20%, 6%",
      "--director-surface": "15, 25%, 10%",
      "--director-text": "45, 40%, 88%",
      "--director-border": "15, 35%, 18%"
    }
  },
  wright: {
    id: "wright",
    name: "Edgar Wright",
    primary: "hsl(280, 50%, 35%)", // Vibrant purple
    secondary: "hsl(200, 60%, 40%)", // Electric blue
    accent: "hsl(50, 90%, 55%)", // Bright yellow
    background: "hsl(260, 30%, 6%)", // Dark purple
    surface: "hsl(270, 25%, 10%)", // Purple-black surface
    text: "hsl(50, 60%, 90%)", // Bright cream
    textSecondary: "hsl(200, 40%, 70%)", // Cool blue-gray
    border: "hsl(280, 40%, 20%)", // Purple border
    themeColors: ["#581C87", "#7C3AED", "#8B5CF6", "#A78BFA"], // Purple spectrum
    cssVariables: {
      "--director-primary": "280, 50%, 35%",
      "--director-secondary": "200, 60%, 40%",
      "--director-accent": "50, 90%, 55%",
      "--director-background": "260, 30%, 6%",
      "--director-surface": "270, 25%, 10%",
      "--director-text": "50, 60%, 90%",
      "--director-border": "280, 40%, 20%"
    }
  }
};

export function applyDirectorPalette(directorId: string) {
  const palette = directorPalettes[directorId];
  if (!palette) return;

  const root = document.documentElement;
  Object.entries(palette.cssVariables).forEach(([property, value]) => {
    root.style.setProperty(property, value);
  });
}

export function getDirectorPalette(directorId: string): DirectorPalette | null {
  return directorPalettes[directorId] || null;
}