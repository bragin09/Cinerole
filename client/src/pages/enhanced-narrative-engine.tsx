import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { 
  Camera, 
  Film, 
  Crown, 
  Heart, 
  Skull, 
  Shield, 
  Sword, 
  Eye, 
  Palette, 
  Play,
  Sparkles,
  Star,
  Zap,
  Users,
  Clock,
  Target
} from "lucide-react";
import type { DirectorStyle, PlayerArchetype } from "@shared/schema";

export default function EnhancedNarrativeEngine() {
  const [, setLocation] = useLocation();
  const { currentPlayer, setCurrentPlayer } = useGameStore();
  const [selectedMovie, setSelectedMovie] = useState<string>("");
  const [selectedDirector, setSelectedDirector] = useState<string>("");
  const [selectedFormat, setSelectedFormat] = useState<string>("");
  const [narrativeMode, setNarrativeMode] = useState<string>("");
  const [currentStep, setCurrentStep] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);

  const totalSteps = 4;

  const directorStyles: DirectorStyle[] = [
    {
      id: "nolan",
      name: "Christopher Nolan",
      description: "Non-linear storytelling, psychological depth, reality-bending narratives",
      cinematography: {
        colorPalette: ["#1a1a1a", "#f4f4f4", "#b8860b", "#4682b4"],
        lighting: "stark",
        cameraMovement: "sweeping",
        visualMetaphors: ["mirrors", "time", "memory", "dreams"],
        framing: "wide",
        pace: "contemplative",
        subtext: "philosophical"
      },
      pacing: "contemplative",
      themes: ["time", "memory", "identity", "reality"]
    },
    {
      id: "tarantino", 
      name: "Quentin Tarantino",
      description: "Sharp dialogue, non-linear narrative, stylized violence, pop culture",
      cinematography: {
        colorPalette: ["#8b0000", "#ffd700", "#000000", "#ffffff"],
        lighting: "golden-hour",
        cameraMovement: "static",
        visualMetaphors: ["blood", "music", "revenge", "honor"],
        framing: "close-up",
        pace: "explosive", 
        subtext: "cultural"
      },
      pacing: "explosive",
      themes: ["revenge", "honor", "violence", "redemption"]
    },
    {
      id: "malick",
      name: "Terrence Malick", 
      description: "Philosophical poetry, nature imagery, transcendent beauty, inner voice",
      cinematography: {
        colorPalette: ["#228b22", "#ffd700", "#87ceeb", "#daa520"],
        lighting: "golden-hour",
        cameraMovement: "fluid",
        visualMetaphors: ["nature", "light", "water", "wind"],
        framing: "wide",
        pace: "slow-burn",
        subtext: "spiritual"
      },
      pacing: "slow-burn",
      themes: ["nature", "spirituality", "existence", "love"]
    },
    {
      id: "kubrick",
      name: "Stanley Kubrick",
      description: "Perfectionist symmetry, psychological horror, cold precision, visual mastery", 
      cinematography: {
        colorPalette: ["#ffffff", "#000000", "#ff0000", "#c0c0c0"],
        lighting: "stark",
        cameraMovement: "static", 
        visualMetaphors: ["symmetry", "isolation", "madness", "control"],
        framing: "symmetrical",
        pace: "contemplative",
        subtext: "psychological"
      },
      pacing: "contemplative",
      themes: ["madness", "isolation", "power", "humanity"]
    },
    {
      id: "scorsese",
      name: "Martin Scorsese",
      description: "Character-driven drama, moral complexity, urban landscapes, violence as consequence",
      cinematography: {
        colorPalette: ["#8b0000", "#2f4f4f", "#ffd700", "#000000"],
        lighting: "moody",
        cameraMovement: "sweeping",
        visualMetaphors: ["mirrors", "windows", "streets", "shadows"],
        framing: "dynamic",
        pace: "relentless", 
        subtext: "moral"
      },
      pacing: "relentless",
      themes: ["loyalty", "betrayal", "corruption", "redemption"]
    },
    {
      id: "wright",
      name: "Edgar Wright",
      description: "Visual comedy, kinetic editing, pop culture references, precise timing",
      cinematography: {
        colorPalette: ["#ff6b35", "#f7931e", "#00a8cc", "#003049"],
        lighting: "vibrant",
        cameraMovement: "fluid",
        visualMetaphors: ["music", "rhythm", "color", "movement"],
        framing: "dynamic",
        pace: "explosive",
        subtext: "comedic"
      },
      pacing: "explosive", 
      themes: ["friendship", "growth", "humor", "nostalgia"]
    },
    {
      id: "custom",
      name: "Custom Director",
      description: "Define your own unique directorial vision and cinematic style",
      cinematography: {
        colorPalette: ["#000000", "#ffffff", "#b8860b", "#8b0000"],
        lighting: "custom",
        cameraMovement: "unique",
        visualMetaphors: ["personal", "creative", "innovative", "artistic"],
        framing: "custom",
        pace: "variable",
        subtext: "personal"
      },
      pacing: "variable",
      themes: ["creativity", "vision", "innovation", "expression"]
    }
  ];

  const movies = [
    "The Shawshank Redemption", "Forrest Gump", "Back to the Future", "Titanic"
  ];

  const formats = [
    { id: "original", name: "Original", description: "Experience the story as intended", icon: Film },
    { id: "sequel", name: "Sequel", description: "Continue the story beyond the ending", icon: Play },
    { id: "prequel", name: "Prequel", description: "Explore the events before the story", icon: Clock },
    { id: "remake", name: "Remake", description: "Reimagine with a modern twist", icon: Sparkles },
    { id: "alternate", name: "Alternate Universe", description: "What if things were different?", icon: Star },
    { id: "spinoff", name: "Spin-off", description: "Focus on side characters", icon: Users }
  ];

  const narrativeModes = [
    {
      id: "immersive",
      name: "Full Immersion",
      description: "Complete cinematic experience with atmospheric effects, emotional tracking, and deep character development",
      features: ["8-12 scenes", "Emotional intelligence", "Atmospheric effects", "Character archetypes"],
      icon: Eye
    },
    {
      id: "focused", 
      name: "Focused Experience",
      description: "Streamlined narrative focused on key story beats and decision points",
      features: ["5-7 scenes", "Quick decisions", "Core story beats", "Faster pacing"],
      icon: Target
    }
  ];

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        setIsAnimating(false);
      }, 300);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(currentStep - 1);
        setIsAnimating(false);
      }, 300);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedMovie !== "";
      case 2: return selectedDirector !== "";
      case 3: return selectedFormat !== "";
      case 4: return narrativeMode !== "";
      default: return false;
    }
  };

  const handleBeginJourney = () => {
    setLocation("/custom-movie");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black page-transition">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cinema-gold/10 to-purple-500/10"></div>
        <div className="relative max-w-6xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h1 className="text-6xl md:text-7xl font-cinematic text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold via-yellow-300 to-cinema-gold mb-6 tracking-wider">
              CineRole
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-4 tracking-wide">
              Transform Into Living Legends
            </p>
            <p className="text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Step into iconic films as the protagonist. Your choices forge legends that echo through time, 
              shaped by master directors and powered by emotional intelligence.
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="text-sm text-gray-400">
                Step {currentStep} of {totalSteps}
              </div>
            </div>
            <div className="w-full max-w-md mx-auto bg-gray-800 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-cinema-gold to-yellow-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Step Content */}
          <div className={`transition-all duration-300 ${isAnimating ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
            
            {/* Step 1: Movie Selection */}
            {currentStep === 1 && (
              <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700 shadow-2xl max-w-4xl mx-auto">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-3xl text-cinema-gold flex items-center justify-center mb-4">
                    <Film className="w-8 h-8 mr-3" />
                    Choose Your Cinematic World
                  </CardTitle>
                  <p className="text-gray-300">Which legendary story will you step into?</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {movies.map((movie) => (
                      <div
                        key={movie}
                        className={`group p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                          selectedMovie === movie
                            ? "border-cinema-gold bg-gradient-to-br from-cinema-gold/20 to-yellow-500/10 shadow-lg shadow-cinema-gold/25"
                            : "border-gray-600 bg-cinema-black/50 hover:border-cinema-gold/50 hover:bg-cinema-gold/5"
                        }`}
                        onClick={() => setSelectedMovie(movie)}
                      >
                        <div className="flex items-center mb-3">
                          <Star className={`w-5 h-5 mr-2 ${selectedMovie === movie ? 'text-cinema-gold animate-pulse' : 'text-gray-400'}`} />
                          <h3 className="text-lg font-semibold text-gray-100">{movie}</h3>
                        </div>
                        <p className="text-gray-400 text-sm">
                          Experience this beloved classic from the inside out
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Director Selection */}
            {currentStep === 2 && (
              <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700 shadow-2xl max-w-6xl mx-auto">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-3xl text-cinema-gold flex items-center justify-center mb-4">
                    <Camera className="w-8 h-8 mr-3" />
                    Select Your Visionary Director
                  </CardTitle>
                  <p className="text-gray-300">Whose cinematic lens will shape your legend?</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {directorStyles.map((director) => (
                      <div
                        key={director.id}
                        className={`group p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                          selectedDirector === director.id
                            ? "border-cinema-gold bg-gradient-to-br from-cinema-gold/20 to-yellow-500/10 shadow-lg shadow-cinema-gold/25"
                            : "border-gray-600 bg-cinema-black/50 hover:border-cinema-gold/50 hover:bg-cinema-gold/5"
                        }`}
                        onClick={() => setSelectedDirector(director.id)}
                      >
                        <div className="flex items-center mb-3">
                          <Camera className={`w-5 h-5 mr-2 ${selectedDirector === director.id ? 'text-cinema-gold animate-pulse' : 'text-gray-400'}`} />
                          <h3 className="text-lg font-semibold text-cinema-gold">{director.name}</h3>
                        </div>
                        <p className="text-gray-300 text-sm mb-4 leading-relaxed">{director.description}</p>
                        
                        {/* Color Palette */}
                        <div className="flex items-center space-x-2 mb-3">
                          <Palette className="w-4 h-4 text-gray-400" />
                          <div className="flex space-x-1">
                            {director.cinematography.colorPalette?.slice(0, 4).map((color, index) => (
                              <div
                                key={index}
                                className="w-4 h-4 rounded-full border border-gray-600 shadow-sm"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>
                        
                        {/* Themes */}
                        <div className="flex flex-wrap gap-1">
                          {director.themes.map((theme) => (
                            <Badge key={theme} variant="secondary" className="text-xs bg-gray-700 text-gray-300">
                              {theme}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Format Selection */}
            {currentStep === 3 && (
              <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700 shadow-2xl max-w-5xl mx-auto">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-3xl text-cinema-gold flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 mr-3" />
                    Choose Your Story Format
                  </CardTitle>
                  <p className="text-gray-300">How do you want to experience this tale?</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {formats.map((format) => {
                      const IconComponent = format.icon;
                      return (
                        <div
                          key={format.id}
                          className={`group p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                            selectedFormat === format.id
                              ? "border-cinema-gold bg-gradient-to-br from-cinema-gold/20 to-yellow-500/10 shadow-lg shadow-cinema-gold/25"
                              : "border-gray-600 bg-cinema-black/50 hover:border-cinema-gold/50 hover:bg-cinema-gold/5"
                          }`}
                          onClick={() => setSelectedFormat(format.id)}
                        >
                          <div className="flex items-center mb-3">
                            <IconComponent className={`w-5 h-5 mr-2 ${selectedFormat === format.id ? 'text-cinema-gold animate-pulse' : 'text-gray-400'}`} />
                            <h3 className="text-lg font-semibold text-cinema-gold">{format.name}</h3>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed">{format.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 4: Narrative Mode */}
            {currentStep === 4 && (
              <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700 shadow-2xl max-w-4xl mx-auto">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-3xl text-cinema-gold flex items-center justify-center mb-4">
                    <Zap className="w-8 h-8 mr-3" />
                    Select Your Experience Depth
                  </CardTitle>
                  <p className="text-gray-300">How deep into the legend do you want to go?</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {narrativeModes.map((mode) => {
                      const IconComponent = mode.icon;
                      return (
                        <div
                          key={mode.id}
                          className={`group p-8 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                            narrativeMode === mode.id
                              ? "border-cinema-gold bg-gradient-to-br from-cinema-gold/20 to-yellow-500/10 shadow-lg shadow-cinema-gold/25"
                              : "border-gray-600 bg-cinema-black/50 hover:border-cinema-gold/50 hover:bg-cinema-gold/5"
                          }`}
                          onClick={() => setNarrativeMode(mode.id)}
                        >
                          <div className="flex items-center mb-4">
                            <IconComponent className={`w-6 h-6 mr-3 ${narrativeMode === mode.id ? 'text-cinema-gold animate-pulse' : 'text-gray-400'}`} />
                            <h3 className="text-xl font-semibold text-cinema-gold">{mode.name}</h3>
                          </div>
                          <p className="text-gray-300 mb-6 leading-relaxed">{mode.description}</p>
                          
                          <div className="space-y-2">
                            {mode.features.map((feature, index) => (
                              <div key={index} className="flex items-center text-sm text-gray-400">
                                <div className="w-1.5 h-1.5 bg-cinema-gold rounded-full mr-3"></div>
                                {feature}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-12 max-w-4xl mx-auto">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="btn-ghost-gold disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-gray-600"
            >
              Previous
            </Button>

            <div className="flex space-x-2">
              {Array.from({ length: totalSteps }).map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index + 1 <= currentStep ? 'bg-cinema-gold' : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>

            {currentStep < totalSteps ? (
              <Button
                onClick={nextStep}
                disabled={!canProceed()}
                className="btn-cinematic disabled:opacity-50 px-8"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleBeginJourney}
                disabled={!canProceed()}
                className="btn-cinematic disabled:opacity-50 px-8 text-lg py-3 animate-pulse-gold"
              >
                <Crown className="w-5 h-5 mr-2" />
                Begin Your Legend
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}