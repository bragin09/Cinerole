import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Film, Sparkles, Wand2, Clapperboard, Camera, Clock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { SubscriptionGate, InlineUpgradePrompt } from "@/components/subscription-gate";
import { useSubscription } from "@/hooks/use-subscription";
import { useAdmin } from "@/hooks/useAdmin";
import type { Movie, Story, Player, DirectorStyle } from "@shared/schema";

const directorStyles = [
  { id: "nolan", name: "Christopher Nolan", description: "Mind-bending narratives with non-linear storytelling and stunning cinematography" },
  { id: "tarantino", name: "Quentin Tarantino", description: "Sharp dialogue, non-linear plots, and stylized violence with pop culture references" },
  { id: "malick", name: "Terrence Malick", description: "Poetic, contemplative storytelling with ethereal visuals and philosophical themes" },
  { id: "kubrick", name: "Stanley Kubrick", description: "Precise, symmetrical shots with psychological depth and methodical pacing" },
  { id: "scorsese", name: "Martin Scorsese", description: "Character-driven crime epics with dynamic camera work and intense performances" },
  { id: "wright", name: "Edgar Wright", description: "Fast-paced editing, visual comedy, and genre-blending with kinetic energy" },
  { id: "custom", name: "Custom Director", description: "Define your own unique directorial vision and cinematic style" }
];

const storyFormats = [
  { id: "original", name: "Original Story", description: "Honor the source material while creating interactive legend-forging moments" },
  { id: "sequel", name: "Sequel", description: "Continue the established world with evolved characters facing new mythic challenges" },
  { id: "prequel", name: "Prequel", description: "Explore the origins and forge the legends that shaped the main story" },
  { id: "remake", name: "Remake", description: "Reinterpret classic elements through modern cinematic language and interactive depth" },
  { id: "alternate", name: "Alternate Universe", description: "Rewrite canonical moments - explore how different choices reshape destiny" },
  { id: "spinoff", name: "Spin-off", description: "Focus on supporting characters with their own legendary arcs and world-changing potential" }
];

const immersionLevels = [
  { id: "full", name: "Full Immersion", description: "All narrative systems enabled - butterfly effects, archetype tracking, echo ledger, living world" },
  { id: "focused", name: "Focused Experience", description: "Core storytelling with essential character dynamics and choice consequences" },
  { id: "experimental", name: "Experimental Mode", description: "Advanced features like canon rewriting and timeline echoes" }
];

export default function CustomMovie() {
  const [, setLocation] = useLocation();
  const { currentPlayer, setCurrentPlayer } = useGameStore();
  const { canAccess } = useSubscription();
  const { isAdmin } = useAdmin();
  const [movieTitle, setMovieTitle] = useState("");
  const [selectedDirector, setSelectedDirector] = useState("nolan");
  const [customDirectorDescription, setCustomDirectorDescription] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("original");
  const [selectedImmersion, setSelectedImmersion] = useState("full");
  const [characterFocus, setCharacterFocus] = useState("");
  const [playerRole, setPlayerRole] = useState("");
  const [timelineOption, setTimelineOption] = useState("beginning"); // "beginning" or "specific"
  const [specificTimeline, setSpecificTimeline] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [customMovie, setCustomMovie] = useState<Movie | null>(null);
  const [customStory, setCustomStory] = useState<Story | null>(null);

  const createCustomMovieMutation = useMutation({
    mutationFn: async (movieData: { 
      title: string; 
      directorStyle: string; 
      customDirectorDescription?: string;
      storyFormat: string;
      immersionLevel: string;
      characterFocus: string;
      playerRole: string;
      timelineOption?: string;
      specificTimeline?: string;
    }) => {
      // Generate a custom movie and story based on the user's input
      const response = await fetch(`/api/movies/custom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieData)
      });
      if (!response.ok) throw new Error("Failed to create custom movie");
      return await response.json();
    },
    onSuccess: (movie: Movie) => {
      setCustomMovie(movie);
      queryClient.invalidateQueries({ queryKey: ["/api/movies"] });
    }
  });

  const createPlayerMutation = useMutation({
    mutationFn: async (playerData: { name: string; initials: string }) => {
      const response = await fetch(`/api/players`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(playerData)
      });
      if (!response.ok) throw new Error("Failed to create player");
      return await response.json();
    },
    onSuccess: (player: Player) => {
      setCurrentPlayer(player);
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
    }
  });

  const handleGenerateMovie = async () => {
    if (!movieTitle.trim()) return;
    
    setIsGenerating(true);
    try {
      await createCustomMovieMutation.mutateAsync({
        title: movieTitle.trim(),
        directorStyle: selectedDirector,
        customDirectorDescription: selectedDirector === "custom" ? customDirectorDescription.trim() : undefined,
        storyFormat: selectedFormat,
        immersionLevel: selectedImmersion,
        characterFocus: characterFocus.trim(),
        playerRole: playerRole.trim(),
        timelineOption: selectedFormat === "original" ? timelineOption : undefined,
        specificTimeline: selectedFormat === "original" && timelineOption === "specific" ? specificTimeline.trim() : undefined
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartStory = async () => {
    if (!customMovie) {
      console.error("No custom movie available");
      return;
    }

    console.log("Starting story for movie:", customMovie.title);

    try {
      // Create player if needed
      let playerId = currentPlayer?.id;
      if (!playerId) {
        console.log("Creating new player...");
        const initials = movieTitle.split(" ").map(word => word[0]?.toUpperCase()).join("").slice(0, 2) || "CU";
        const newPlayer = await createPlayerMutation.mutateAsync({
          name: `${movieTitle} Explorer`,
          initials
        });
        playerId = newPlayer.id;
        console.log("Created player with ID:", playerId);
      } else {
        console.log("Using existing player:", playerId);
      }

      // Get the story for this movie
      console.log("Fetching stories for movie ID:", customMovie.id);
      const storiesResponse = await fetch(`/api/movies/${customMovie.id}/stories`);
      
      if (!storiesResponse.ok) {
        throw new Error(`Failed to fetch stories: ${storiesResponse.status}`);
      }
      
      const stories = await storiesResponse.json();
      const story = stories[0];
      
      console.log("Found story:", story?.title);

      if (!story) {
        console.error("No story found for movie");
        return;
      }

      if (!playerId) {
        console.error("No player ID available");
        return;
      }

      // Create story progress for the player
      console.log("Creating story progress...");
      const progressResponse = await fetch(`/api/players/${playerId}/stories/${story.id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentScene: 1,
          progressPercentage: 0,
          decisions: [], // Required array field for decision history
          emotionalState: {
            suspicion: 0, trust: 50, determination: 40, fear: 0,
            confidence: 60, honor: 70, influence: 30, reputation: 50
          },
          stats: {
            decisions: 0, alliances: 0, betrayals: 0, 
            discoveries: 0, legendaryActs: 0, generationalImpact: 0
          }
        })
      });

      if (!progressResponse.ok) {
        console.error("Failed to create story progress:", progressResponse.status);
      } else {
        console.log("Story progress created successfully");
      }

      // Navigate to story with the story ID
      console.log("Navigating to story:", story.id);
      setLocation(`/story?story=${story.id}`);
      
    } catch (error) {
      console.error("Error starting story:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-gray-900 to-cinema-black">
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Wand2 className="h-12 w-12 text-cinema-gold mr-4" />
            <Film className="h-16 w-16 text-cinema-gold" />
            <Sparkles className="h-12 w-12 text-cinema-gold ml-4" />
          </div>
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-cinema-gold to-yellow-300 bg-clip-text text-transparent">
            Create Your Own Cinematic Legend
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Enter any movie title and watch as our bleeding-edge narrative engine transforms it into an immersive, 
            interactive experience with rich choices, atmospheric details, and emotional consequences.
          </p>
        </div>

        {/* Movie Input Section with Subscription Gate */}
        <SubscriptionGate feature="canCreateCustomMovies">
          <Card className="max-w-2xl mx-auto mb-8 bg-gray-800/50 border-cinema-gold/20">
            <CardHeader>
              <CardTitle className="text-2xl text-cinema-gold flex items-center">
                <Film className="h-6 w-6 mr-2" />
                What movie would you like to experience?
              </CardTitle>
              <CardDescription className="text-gray-400">
                Type any movie title - from classics to modern films to movies that don't exist yet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="e.g., Blade Runner, Inception, The Princess Bride..."
                  value={movieTitle}
                  onChange={(e) => setMovieTitle(e.target.value)}
                  className="text-lg py-3 bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                  onKeyDown={(e) => e.key === "Enter" && handleGenerateMovie()}
                />
                <p className="text-sm text-gray-500">
                  Enter any movie title - existing or imaginary
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center">
                    <Camera className="h-4 w-4 mr-2" />
                    Director Style
                  </label>
                  <Select value={selectedDirector} onValueChange={setSelectedDirector}>
                    <SelectTrigger className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white">
                      <SelectValue placeholder="Choose director style" className="text-white" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {directorStyles.map((director) => (
                        <SelectItem key={director.id} value={director.id} className="text-white focus:bg-cinema-gold/20 focus:text-white">
                          <div>
                            <div className="font-medium text-white">{director.name}</div>
                            <div className="text-xs text-gray-300">{director.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Director Description Input */}
                {selectedDirector === "custom" && (
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-300 flex items-center">
                      <Wand2 className="h-4 w-4 mr-2" />
                      Custom Director Vision
                    </label>
                    <Textarea
                      placeholder="Describe your unique directorial style... e.g., 'Atmospheric horror with long tracking shots, muted color palettes, and supernatural undertones like Ari Aster meets Tarkovsky'"
                      value={customDirectorDescription}
                      onChange={(e) => setCustomDirectorDescription(e.target.value)}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400 min-h-[80px]"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500">
                      Define your cinematic vision: camera work, lighting, pacing, themes, visual style, etc.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center">
                    <Clapperboard className="h-4 w-4 mr-2" />
                    Story Format
                  </label>
                  <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                    <SelectTrigger className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white">
                      <SelectValue placeholder="Choose story format" className="text-white" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {storyFormats.map((format) => (
                        <SelectItem key={format.id} value={format.id} className="text-white focus:bg-cinema-gold/20 focus:text-white">
                          <div>
                            <div className="font-medium text-white">{format.name}</div>
                            <div className="text-xs text-gray-300">{format.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Timeline Selection for Original Story */}
              {selectedFormat === "original" && (
                <div className="space-y-4 border border-cinema-gold/30 rounded-lg p-4 bg-cinema-gold/5">
                  <h4 className="text-lg font-medium text-cinema-gold mb-3 flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Timeline Options
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="beginning"
                        name="timeline"
                        value="beginning"
                        checked={timelineOption === "beginning"}
                        onChange={(e) => setTimelineOption(e.target.value)}
                        className="text-cinema-gold focus:ring-cinema-gold"
                      />
                      <label htmlFor="beginning" className="text-white font-medium">
                        Start from the Beginning
                      </label>
                    </div>
                    <p className="text-sm text-gray-400 ml-6">
                      Experience the complete story from the very first scene
                    </p>

                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="specific"
                        name="timeline"
                        value="specific"
                        checked={timelineOption === "specific"}
                        onChange={(e) => setTimelineOption(e.target.value)}
                        className="text-cinema-gold focus:ring-cinema-gold"
                      />
                      <label htmlFor="specific" className="text-white font-medium">
                        Jump to Specific Timeline
                      </label>
                    </div>
                    <p className="text-sm text-gray-400 ml-6">
                      Start from a particular moment or scene in the story
                    </p>

                    {timelineOption === "specific" && (
                      <div className="ml-6 space-y-2">
                        <Input
                          type="text"
                          placeholder="e.g., during the final battle, after the betrayal, at the coronation..."
                          value={specificTimeline}
                          onChange={(e) => setSpecificTimeline(e.target.value)}
                          className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                        />
                        <p className="text-xs text-gray-500">
                          Describe the specific moment or scene where you want to begin
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Enhanced Narrative Setup */}
              <div className="space-y-4 border-t border-gray-700 pt-4">
                <h4 className="text-lg font-medium text-cinema-gold mb-3">🎬 Enhanced Narrative Setup</h4>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">
                    Immersion Level
                  </label>
                  <Select value={selectedImmersion} onValueChange={setSelectedImmersion}>
                    <SelectTrigger className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white">
                      <SelectValue placeholder="Choose immersion level" className="text-white" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {immersionLevels.map((level) => (
                        <SelectItem key={level.id} value={level.id} className="text-white focus:bg-cinema-gold/20 focus:text-white">
                          <div>
                            <div className="font-medium text-white">{level.name}</div>
                            <div className="text-xs text-gray-300">{level.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">
                      Character Focus (Optional)
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g., Neo, Rick Blaine, Luke Skywalker..."
                      value={characterFocus}
                      onChange={(e) => setCharacterFocus(e.target.value)}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                    />
                    <p className="text-xs text-gray-500">
                      Which character would you like to engage with personally?
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">
                      Your Role (Optional)
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g., rebel fighter, detective, chosen one..."
                      value={playerRole}
                      onChange={(e) => setPlayerRole(e.target.value)}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                    />
                    <p className="text-xs text-gray-500">
                      What role do you want to play in this world?
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/30 p-4 rounded-lg">
                <h4 className="font-medium text-cinema-gold mb-2">Your Selection</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="text-sm font-medium text-gray-200 mb-1">
                      {directorStyles.find(d => d.id === selectedDirector)?.name}
                    </div>
                    <p className="text-xs text-gray-400">
                      {directorStyles.find(d => d.id === selectedDirector)?.description}
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-200 mb-1">
                      {storyFormats.find(f => f.id === selectedFormat)?.name}
                    </div>
                    <p className="text-xs text-gray-400">
                      {storyFormats.find(f => f.id === selectedFormat)?.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleGenerateMovie}
              disabled={!movieTitle.trim() || isGenerating}
              className="w-full py-3 text-lg bg-cinema-gold hover:bg-yellow-600 text-black font-semibold"
            >
              {isGenerating ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                  Forging Your Legend...
                </div>
              ) : (
                <div className="flex items-center">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Generate Interactive Experience
                </div>
              )}
            </Button>
          </CardContent>
        </Card>
        </SubscriptionGate>

        {/* Generated Movie Display */}
        {customMovie && (
          <Card className="max-w-4xl mx-auto bg-gray-800/50 border-cinema-gold/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl text-cinema-gold mb-2">
                    {customMovie.title}
                  </CardTitle>
                  <div className="flex items-center space-x-4 mb-4">
                    <Badge variant="outline" className="border-cinema-gold text-cinema-gold">
                      {customMovie.genre}
                    </Badge>
                    <Badge variant="outline" className="border-gray-500 text-gray-300">
                      {customMovie.year}
                    </Badge>
                  </div>
                </div>
                <img 
                  src={customMovie.imageUrl} 
                  alt={customMovie.title}
                  className="w-24 h-36 object-cover rounded-lg border-2 border-cinema-gold/30"
                />
              </div>
              <CardDescription className="text-gray-300 text-lg leading-relaxed">
                {customMovie.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-6 bg-cinema-gold/20" />
              
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-cinema-gold">Your Personalized Experience</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-900/30 p-4 rounded-lg border-l-4 border-cinema-gold">
                    <h4 className="font-semibold text-gray-200 mb-2 flex items-center">
                      <Camera className="h-4 w-4 mr-2" />
                      {directorStyles.find(d => d.id === selectedDirector)?.name} Style
                    </h4>
                    <p className="text-gray-400 text-sm">
                      {directorStyles.find(d => d.id === selectedDirector)?.description}
                    </p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg border-l-4 border-yellow-500">
                    <h4 className="font-semibold text-gray-200 mb-2 flex items-center">
                      <Clapperboard className="h-4 w-4 mr-2" />
                      {storyFormats.find(f => f.id === selectedFormat)?.name} Format
                    </h4>
                    <p className="text-gray-400 text-sm">
                      {storyFormats.find(f => f.id === selectedFormat)?.description}
                    </p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">AI-Enhanced Choices</h4>
                    <p className="text-gray-400 text-sm">4 rich narrative paths plus custom player input with emotional intelligence</p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">Living Legend System</h4>
                    <p className="text-gray-400 text-sm">Butterfly effects and archetype evolution based on your choices</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <Button 
                  onClick={handleStartStory}
                  className="px-8 py-3 text-lg bg-gradient-to-r from-cinema-gold to-yellow-600 hover:from-yellow-600 hover:to-cinema-gold text-black font-bold"
                >
                  Begin Your Legend
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Examples Section */}
        {!customMovie && (
          <div className="max-w-4xl mx-auto mt-12">
            <h2 className="text-2xl font-bold text-center mb-8 text-gray-300">Try These Examples</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                "Blade Runner", "Inception", "The Princess Bride", "Spirited Away",
                "Mad Max: Fury Road", "Her", "The Grand Budapest Hotel", "Parasite"
              ].map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  onClick={() => setMovieTitle(example)}
                  className="border-gray-600 hover:border-cinema-gold hover:text-cinema-gold text-white bg-gray-800/50 hover:bg-gray-700/70 font-medium transition-all duration-300"
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}