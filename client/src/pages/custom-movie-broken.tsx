import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Film, Sparkles, Wand2, Clapperboard, Camera, User, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { SubscriptionGate, InlineUpgradePrompt } from "@/components/subscription-gate";
import { useSubscription } from "@/hooks/use-subscription";
import type { Movie, Story, Player, DirectorStyle, CharacterIdentity } from "@shared/schema";

const directorStyles = [
  { id: "nolan", name: "Christopher Nolan", description: "Mind-bending narratives with non-linear storytelling and stunning cinematography" },
  { id: "tarantino", name: "Quentin Tarantino", description: "Sharp dialogue, non-linear plots, and stylized violence with pop culture references" },
  { id: "malick", name: "Terrence Malick", description: "Poetic, contemplative storytelling with ethereal visuals and philosophical themes" },
  { id: "kubrick", name: "Stanley Kubrick", description: "Precise, symmetrical shots with psychological depth and methodical pacing" },
  { id: "scorsese", name: "Martin Scorsese", description: "Character-driven crime epics with dynamic camera work and intense performances" },
  { id: "wright", name: "Edgar Wright", description: "Fast-paced editing, visual comedy, and genre-blending with kinetic energy" }
];

const storyFormats = [
  { id: "original", name: "Original Story", description: "Experience the movie's core narrative with enhanced interactivity" },
  { id: "sequel", name: "Sequel", description: "Continue the story with new adventures and consequences" },
  { id: "prequel", name: "Prequel", description: "Explore the events leading up to the original story" },
  { id: "remake", name: "Remake", description: "A fresh take on the classic story with modern twists" },
  { id: "alternate", name: "Alternate Universe", description: "Same characters, completely different world and circumstances" },
  { id: "spinoff", name: "Spin-off", description: "Focus on side characters with their own compelling journey" }
];

export default function CustomMovie() {
  const [location, setLocation] = useLocation();
  const { currentPlayer, setCurrentPlayer } = useGameStore();
  const { canAccess } = useSubscription();
  const { toast } = useToast();
  const [movieTitle, setMovieTitle] = useState("");
  const [selectedDirector, setSelectedDirector] = useState("nolan");
  const [selectedFormat, setSelectedFormat] = useState("original");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isStartingStory, setIsStartingStory] = useState(false);
  const [customMovie, setCustomMovie] = useState<Movie | null>(null);
  const [customStory, setCustomStory] = useState<Story | null>(null);
  const [characterIdentity, setCharacterIdentity] = useState<CharacterIdentity | null>(null);
  const [identityChoices, setIdentityChoices] = useState<CharacterIdentity[]>([]);
  const [isGeneratingIdentities, setIsGeneratingIdentities] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);
  const [showCustomIdentityInput, setShowCustomIdentityInput] = useState(false);
  const [customIdentityText, setCustomIdentityText] = useState("");
  const [moviePosterUrl, setMoviePosterUrl] = useState<string | null>(null);



  const createCustomMovieMutation = useMutation({
    mutationFn: async (movieData: { title: string; directorStyle: string; storyFormat: string }) => {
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

  // Generate identity choices based on movie title
  const generateIdentityChoices = async () => {
    if (!movieTitle.trim()) return;
    
    console.log("Starting identity generation for:", movieTitle);
    setIsGeneratingIdentities(true);
    try {
      const response = await apiRequest("POST", "/api/character-identity/generate", {
        movieTitle: movieTitle.trim(),
        directorStyle: selectedDirector,
        storyFormat: selectedFormat
      });
      const data = await response.json();
      console.log("Identity generation response:", data);
      console.log("Setting identity choices:", data.identityChoices);
      setIdentityChoices(data.identityChoices || []);
      console.log("Identity choices set, current state will update");
    } catch (error) {
      console.error("Failed to generate identity choices:", error);
      toast({
        title: "Generation Failed", 
        description: "Failed to generate character identities. Using default options.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingIdentities(false);
    }
  };

  const handleGenerateIdentities = async () => {
    if (!movieTitle.trim()) return;
    
    setIsGeneratingIdentities(true);
    try {
      console.log("Generating character identities for:", movieTitle);
      const response = await apiRequest("POST", "/api/character-identity/generate", {
        movieTitle: movieTitle.trim(),
        directorStyle: selectedDirector,
        storyFormat: selectedFormat
      });
      const data = await response.json();
      console.log("Identity generation response:", data);
      
      // Use only first 3 identities for AI options
      const aiIdentities = (data.identityChoices || []).slice(0, 3);
      setIdentityChoices(aiIdentities);
      
      toast({
        title: "Character Identities Generated!",
        description: "Choose your character or create your own custom identity.",
      });
    } catch (error) {
      console.error("Failed to generate identity choices:", error);
      toast({
        title: "Generation Failed", 
        description: "Failed to generate character identities. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingIdentities(false);
    }
  };

  const handleCreateCustomIdentity = async () => {
    if (!customIdentityText.trim()) return;
    
    try {
      // Create custom identity from user input
      const customIdentity: CharacterIdentity = {
        name: "Custom Character",
        origin: "Your Creation", 
        background: customIdentityText.trim(),
        motivation: "To write your own story",
        personalityTrait: "Unique",
        type: "balanced",
        description: customIdentityText.trim(),
        traits: ["creative", "original", "self-determined"]
      };
      
      setCharacterIdentity(customIdentity);
      setShowCustomIdentityInput(false);
      setCustomIdentityText("");
      
      toast({
        title: "Custom Identity Created!",
        description: "Your unique character is ready for the story.",
      });
    } catch (error) {
      console.error("Error creating custom identity:", error);
      toast({
        title: "Creation Failed",
        description: "Failed to create custom identity. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleGenerateMovieWithPoster = async () => {
    if (!movieTitle.trim() || !characterIdentity) return;
    
    setIsGenerating(true);
    try {
      console.log("Creating custom movie with poster...");
      
      // Generate movie poster first
      setIsGeneratingPoster(true);
      const posterResponse = await apiRequest("POST", "/api/generate-movie-poster", {
        movieTitle: movieTitle.trim(),
        characterIdentity,
        directorStyle: selectedDirector,
        storyFormat: selectedFormat
      });
      const posterData = await posterResponse.json();
      setMoviePosterUrl(posterData.posterUrl);
      setIsGeneratingPoster(false);
      
      // Create the movie
      await createCustomMovieMutation.mutateAsync({
        title: movieTitle.trim(),
        directorStyle: selectedDirector,
        storyFormat: selectedFormat,
        imageUrl: posterData.posterUrl // Use generated poster
      });
      
      toast({
        title: "Interactive Experience Created!",
        description: `${movieTitle} with custom poster is ready for your legend.`,
      });
    } catch (error) {
      console.error("Movie generation error:", error);
      setIsGeneratingPoster(false);
      toast({
        title: "Creation Failed",
        description: "Failed to create your custom movie. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartStory = async () => {
    console.log("=== BEGIN LEGEND BUTTON CLICKED ===");
    console.log("Custom movie data:", customMovie);
    console.log("Current player:", currentPlayer);
    
    if (!customMovie) {
      console.error("No custom movie available");
      toast({
        title: "Error",
        description: "No movie found. Please generate a movie first.",
        variant: "destructive",
      });
      return;
    }

    setIsStartingStory(true);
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
        const errorText = await storiesResponse.text();
        console.error("Stories fetch failed:", storiesResponse.status, errorText);
        throw new Error(`Failed to fetch stories: ${storiesResponse.status} - ${errorText}`);
      }
      
      const stories = await storiesResponse.json();
      console.log("All stories found:", stories);
      const story = stories[0];
      
      console.log("Selected story:", story);

      if (!story) {
        console.error("No story found for movie - stories array:", stories);
        toast({
          title: "Story Not Found",
          description: "No story was created for this movie. Please try generating the movie again.",
          variant: "destructive",
        });
        return;
      }

      if (!playerId) {
        console.error("No player ID available");
        toast({
          title: "Player Error",
          description: "Failed to create or find player. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Create story progress for the player
      console.log("Creating story progress for player:", playerId, "story:", story.id);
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
        const progressError = await progressResponse.text();
        console.error("Failed to create story progress:", progressResponse.status, progressError);
        // Continue anyway - progress might already exist
      } else {
        console.log("Story progress created successfully");
      }

      // Navigate to story with the story ID
      console.log("Navigating to story:", story.id);
      console.log("Full story object:", story);
      const storyUrl = `/story?story=${story.id}`;
      console.log("Navigation URL:", storyUrl);
      console.log("About to call setLocation...");
      console.log("Current location before navigation:", location);
      
      try {
        // Use window.location directly as a backup
        console.log("Trying window.location.href assignment...");
        window.location.href = storyUrl;
        console.log("window.location.href set to:", storyUrl);
      } catch (navError) {
        console.error("Navigation error:", navError);
        // Fallback to setLocation
        setLocation(storyUrl);
      }
      
      // Check if navigation actually happened
      setTimeout(() => {
        console.log("Location after navigation attempt:", window.location.pathname + window.location.search);
        console.log("Expected:", storyUrl);
        if (window.location.pathname + window.location.search !== storyUrl) {
          console.error("Navigation failed - stayed on same page or redirected elsewhere");
          console.error("Current URL:", window.location.href);
          console.error("Browser history length:", window.history.length);
        }
      }, 200);
      
      toast({
        title: "Legend Begins!",
        description: "Your interactive story is starting...",
      });
      
    } catch (error) {
      console.error("Error starting story:", error);
      toast({
        title: "Error Starting Story",
        description: `Failed to begin your legend: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    } finally {
      setIsStartingStory(false);
    }
  };

  // Handle URL parameters from enhanced narrative engine
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const movieParam = urlParams.get('movie');
    const directorParam = urlParams.get('director');
    const formatParam = urlParams.get('format');
    
    if (movieParam) {
      setMovieTitle(movieParam);
      console.log("Auto-filled movie title:", movieParam);
    }
    if (directorParam) {
      setSelectedDirector(directorParam);
      console.log("Auto-filled director:", directorParam);
    }
    if (formatParam) {
      setSelectedFormat(formatParam);
      console.log("Auto-filled format:", formatParam);
    }
    
    // If we have parameters, automatically start generation
    if (movieParam && directorParam && formatParam) {
      console.log("Auto-starting movie generation...");
      setTimeout(() => {
        handleGenerateIdentities();
      }, 1000); // Small delay to let state update
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-gray-900 to-cinema-black">
      <div className="container mx-auto px-4 py-12">
        {/* Generated Movie Experience - Show at top when available */}
        {customMovie && (
          <Card className="max-w-4xl mx-auto mb-8 bg-gray-800/50 border-cinema-gold/20">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-3xl text-cinema-gold mb-3 font-playfair">
                    {customMovie.title}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2 mb-4">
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

              {/* Character Identity Selection */}
              <div className="mt-8" data-identity-section>
                <Separator className="mb-6 bg-cinema-gold/20" />
                <h3 className="text-xl font-semibold text-cinema-gold mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Who Are You in This Story?
                </h3>
                
                {isGeneratingIdentities ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cinema-gold mr-3"></div>
                    <span className="text-gray-300">Generating character identities...</span>
                  </div>
                ) : identityChoices.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {identityChoices.map((identity, index) => (
                      <Card 
                        key={index}
                        className={`cursor-pointer transition-all duration-200 ${
                          characterIdentity?.name === identity.name
                            ? 'border-cinema-gold bg-cinema-gold/10' 
                            : 'border-gray-600 hover:border-cinema-gold/50 bg-gray-800/30'
                        }`}
                        onClick={() => setCharacterIdentity(identity)}
                      >
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-white mb-2">{identity.name}</h4>
                          <p className="text-gray-300 text-sm mb-3">{identity.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {identity.traits.map((trait, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-gray-500 text-gray-400">
                                {trait}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-400 mb-4">Character identities will be generated with your movie</p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-center">
                <Button 
                  onClick={() => {
                    console.log("BUTTON CLICK REGISTERED");
                    handleStartStory();
                  }}
                  disabled={isStartingStory || !characterIdentity}
                  className="px-8 py-3 text-lg bg-gradient-to-r from-cinema-gold to-yellow-600 hover:from-yellow-600 hover:to-cinema-gold text-black font-bold disabled:opacity-50"
                >
                  {isStartingStory ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                      Starting Your Legend...
                    </div>
                  ) : (
                    characterIdentity ? "Begin Your Legend" : "Select Your Character First"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hero Section - Only show when no custom movie */}
        {!customMovie && (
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
        )}

        {/* Movie Input Section with Subscription Gate - Only show when no custom movie */}
        {!customMovie && (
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
                      onKeyDown={(e) => e.key === "Enter" && handleGenerateIdentities()}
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
                        <SelectTrigger className="bg-gray-900/80 border-gray-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {directorStyles.map((style) => (
                            <SelectItem key={style.id} value={style.id}>
                              {style.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300 flex items-center">
                        <Clapperboard className="h-4 w-4 mr-2" />
                        Story Format
                      </label>
                      <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                        <SelectTrigger className="bg-gray-900/80 border-gray-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {storyFormats.map((format) => (
                            <SelectItem key={format.id} value={format.id}>
                              {format.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-900/30 rounded-lg">
                    <div>
                      <h4 className="font-semibold text-gray-200 mb-2">Your Selection</h4>
                      <div className="space-y-1">
                        <p className="text-sm text-gray-300">
                          <span className="font-medium">{directorStyles.find(d => d.id === selectedDirector)?.name}</span>
                        </p>
                        <p className="text-xs text-gray-400">
                          {directorStyles.find(d => d.id === selectedDirector)?.description}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-200 mb-2">{storyFormats.find(f => f.id === selectedFormat)?.name}</h4>
                      <p className="text-xs text-gray-400">
                        {storyFormats.find(f => f.id === selectedFormat)?.description}
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleGenerateMovieWithPoster}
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