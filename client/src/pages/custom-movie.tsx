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
  
  // Basic movie configuration
  const [movieTitle, setMovieTitle] = useState("");
  const [selectedDirector, setSelectedDirector] = useState("nolan");
  const [selectedFormat, setSelectedFormat] = useState("original");
  
  // Loading states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingIdentities, setIsGeneratingIdentities] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);
  const [isStartingStory, setIsStartingStory] = useState(false);
  
  // Character identity system
  const [characterIdentity, setCharacterIdentity] = useState<CharacterIdentity | null>(null);
  const [identityChoices, setIdentityChoices] = useState<CharacterIdentity[]>([]);
  const [showCustomIdentityInput, setShowCustomIdentityInput] = useState(false);
  const [customIdentityText, setCustomIdentityText] = useState("");
  
  // Movie data
  const [customMovie, setCustomMovie] = useState<Movie | null>(null);
  const [customStory, setCustomStory] = useState<Story | null>(null);
  const [moviePosterUrl, setMoviePosterUrl] = useState<string | null>(null);

  // Character identity generation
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
        directorStyle: selectedDirector,
        genre: "Drama", // Default genre for now
        characterIdentity: characterIdentity
      });
      const posterData = await posterResponse.json();
      setMoviePosterUrl(posterData.posterUrl);
      setIsGeneratingPoster(false);

      // Create the custom movie with extended timeout
      console.log("Making custom movie request...", {
        title: movieTitle.trim(),
        directorStyle: selectedDirector,
        storyFormat: selectedFormat
      });
      
      // Use fetch directly with extended timeout for movie generation
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
      
      const movieResponse = await fetch("http://localhost:5000/api/movies/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: movieTitle.trim(),
          directorStyle: selectedDirector,
          storyFormat: selectedFormat
        }),
        credentials: "include",
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      console.log("Movie response status:", movieResponse.status);
      console.log("Movie response headers:", Object.fromEntries(movieResponse.headers.entries()));
      
      if (!movieResponse.ok) {
        const errorText = await movieResponse.text();
        console.error("Movie response error:", errorText);
        throw new Error(`HTTP ${movieResponse.status}: ${errorText}`);
      }
      
      // Check content type before parsing as JSON
      const contentType = movieResponse.headers.get("content-type");
      console.log("Response content type:", contentType);
      
      if (!contentType || !contentType.includes("application/json")) {
        const responseText = await movieResponse.text();
        console.error("Non-JSON response received:", responseText.substring(0, 500));
        throw new Error(`Expected JSON response but got ${contentType}. Response: ${responseText.substring(0, 200)}...`);
      }
      
      const movieData = await movieResponse.json();
      console.log("Movie data received:", movieData);
      setCustomMovie(movieData.movie);
      setCustomStory(movieData.story);
      
      toast({
        title: "Movie Generated!",
        description: `${movieTitle} is ready for your interactive experience.`,
      });
    } catch (error) {
      console.error("Failed to generate movie:", error);
      console.error("Error type:", typeof error);
      console.error("Error message:", error?.message);
      console.error("Error stack:", error?.stack);
      console.error("Error properties:", Object.keys(error || {}));
      toast({
        title: "Generation Failed",
        description: `Failed to create your movie: ${error?.message || "Unknown error"}`,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
      setIsGeneratingPoster(false);
    }
  };

  const handleBeginLegend = async () => {
    if (!customStory || !characterIdentity) return;
    
    setIsStartingStory(true);
    try {
      if (!currentPlayer) {
        const playerData = { name: "Player", initials: "PL" };
        const playerResponse = await apiRequest("POST", "/api/players", playerData);
        const playerResult = await playerResponse.json();
        setCurrentPlayer(playerResult);
      }
      
      setLocation(`/story/${customStory.id}?identity=${encodeURIComponent(JSON.stringify(characterIdentity))}`);
    } catch (error) {
      console.error("Failed to start story:", error);
      toast({
        title: "Failed to Start",
        description: "Could not begin your legend. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsStartingStory(false);
    }
  };

  // Auto-populate from URL parameters
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const movieParam = params.get('movie');
    const directorParam = params.get('director');
    const formatParam = params.get('format');
    
    if (movieParam) {
      console.log("Auto-filled movie title:", movieParam);
      setMovieTitle(movieParam);
    }
    if (directorParam) {
      console.log("Auto-filled director:", directorParam);
      setSelectedDirector(directorParam);
    }
    if (formatParam) {
      console.log("Auto-filled format:", formatParam);
      setSelectedFormat(formatParam);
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
        {/* Step 1: Movie Setup and Character Identity */}
        {!customMovie && (
          <SubscriptionGate feature="canCreateCustomMovies">
            <Card className="max-w-4xl mx-auto mb-8 bg-gray-800/50 border-cinema-gold/20">
              <CardHeader>
                <CardTitle className="text-2xl text-cinema-gold flex items-center">
                  <Film className="h-6 w-6 mr-2" />
                  What movie would you like to experience?
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Type any movie title and select your character identity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Movie Title Input */}
                <div className="space-y-2">
                  <Input
                    type="text"
                    placeholder="e.g., Blade Runner, Inception, The Princess Bride..."
                    value={movieTitle}
                    onChange={(e) => setMovieTitle(e.target.value)}
                    className="text-lg py-3 bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                  />
                  <p className="text-sm text-gray-500">
                    Enter any movie title - existing or imaginary
                  </p>
                </div>

                {/* Director Style and Story Format */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-300 flex items-center">
                      <Camera className="h-4 w-4 mr-2" />
                      Director Style
                    </Label>
                    <Select value={selectedDirector} onValueChange={setSelectedDirector}>
                      <SelectTrigger className="bg-gray-900/80 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-600">
                        {directorStyles.map((director) => (
                          <SelectItem key={director.id} value={director.id} className="text-white hover:bg-gray-800">
                            {director.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-300 flex items-center">
                      <Clapperboard className="h-4 w-4 mr-2" />
                      Story Format
                    </Label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                      <SelectTrigger className="bg-gray-900/80 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-600">
                        {storyFormats.map((format) => (
                          <SelectItem key={format.id} value={format.id} className="text-white hover:bg-gray-800">
                            {format.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Generate Character Identities Button */}
                {movieTitle.trim() && identityChoices.length === 0 && !isGeneratingIdentities && (
                  <Button
                    onClick={handleGenerateIdentities}
                    className="w-full py-3 text-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    <User className="h-5 w-5 mr-2" />
                    Generate Character Identities
                  </Button>
                )}

                {/* Character Identity Selection */}
                {(isGeneratingIdentities || identityChoices.length > 0) && (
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
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* 3 AI Generated Identities */}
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

                        {/* Custom Identity Option */}
                        <Card 
                          className={`cursor-pointer transition-all duration-200 ${
                            showCustomIdentityInput || characterIdentity?.name === 'Custom Character'
                              ? 'border-cinema-gold bg-cinema-gold/10' 
                              : 'border-gray-600 hover:border-cinema-gold/50 bg-gray-800/30'
                          }`}
                          onClick={() => setShowCustomIdentityInput(true)}
                        >
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-white mb-2 flex items-center">
                              <Plus className="h-4 w-4 mr-2" />
                              Create Your Own Identity
                            </h4>
                            <p className="text-gray-300 text-sm mb-3">
                              Design a unique character with your own background and motivation
                            </p>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="outline" className="text-xs border-gray-500 text-gray-400">
                                creative
                              </Badge>
                              <Badge variant="outline" className="text-xs border-gray-500 text-gray-400">
                                original
                              </Badge>
                              <Badge variant="outline" className="text-xs border-gray-500 text-gray-400">
                                unique
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}

                    {/* Custom Identity Input */}
                    {showCustomIdentityInput && (
                      <div className="mt-6 p-4 bg-gray-900/50 rounded-lg border border-cinema-gold/30">
                        <h4 className="text-lg font-semibold text-cinema-gold mb-3">Create Your Custom Character</h4>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-gray-300">Character Background & Motivation</Label>
                            <Textarea
                              placeholder="Describe your character's background, personality, and what drives them in this story..."
                              value={customIdentityText}
                              onChange={(e) => setCustomIdentityText(e.target.value)}
                              className="bg-gray-900/80 border-gray-600 text-white placeholder:text-gray-400 min-h-[100px]"
                            />
                          </div>
                          <div className="flex gap-3">
                            <Button
                              onClick={handleCreateCustomIdentity}
                              disabled={!customIdentityText.trim()}
                              className="bg-cinema-gold hover:bg-yellow-600 text-black font-semibold"
                            >
                              Create Character
                            </Button>
                            <Button
                              onClick={() => {
                                setShowCustomIdentityInput(false);
                                setCustomIdentityText("");
                              }}
                              variant="outline"
                              className="border-gray-600 text-gray-300 hover:bg-gray-800"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Generate Movie with Poster Button */}
                {characterIdentity && movieTitle.trim() && (
                  <div className="mt-8">
                    <Button
                      onClick={handleGenerateMovieWithPoster}
                      disabled={isGenerating || isGeneratingPoster}
                      className="w-full py-3 text-lg bg-cinema-gold hover:bg-yellow-600 text-black font-semibold"
                    >
                      {isGenerating || isGeneratingPoster ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                          {isGeneratingPoster ? "Creating Cinematic Poster..." : "Forging Your Legend..."}
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Sparkles className="h-5 w-5 mr-2" />
                          Generate Interactive Experience
                        </div>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </SubscriptionGate>
        )}

        {/* Step 2: Generated Movie with Poster */}
        {customMovie && customStory && (
          <div className="max-w-4xl mx-auto">
            <Card className="bg-gray-800/50 border-cinema-gold/20">
              <CardHeader>
                <CardTitle className="text-3xl text-cinema-gold">{customMovie.title}</CardTitle>
                <CardDescription className="text-gray-400 text-lg">
                  {directorStyles.find(d => d.id === selectedDirector)?.name} Style • {storyFormats.find(f => f.id === selectedFormat)?.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Movie Poster */}
                {moviePosterUrl && (
                  <div className="flex justify-center">
                    <img 
                      src={moviePosterUrl} 
                      alt={`${customMovie.title} Poster`}
                      className="w-64 h-96 object-cover rounded-lg shadow-2xl border border-cinema-gold/20"
                    />
                  </div>
                )}
                
                {/* Movie Description */}
                <div className="text-gray-300 text-center max-w-2xl mx-auto">
                  <p className="text-lg leading-relaxed">{customMovie.description}</p>
                </div>

                {/* Character Identity Display */}
                {characterIdentity && (
                  <div className="bg-gray-900/50 p-6 rounded-lg border border-cinema-gold/30">
                    <h3 className="text-xl font-semibold text-cinema-gold mb-3">Your Character</h3>
                    <div className="space-y-2">
                      <h4 className="font-semibold text-white">{characterIdentity.name}</h4>
                      <p className="text-gray-300">{characterIdentity.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {characterIdentity.traits.map((trait, i) => (
                          <Badge key={i} variant="outline" className="border-cinema-gold/50 text-cinema-gold">
                            {trait}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Begin Legend Button */}
                <div className="text-center">
                  <Button
                    onClick={handleBeginLegend}
                    disabled={isStartingStory}
                    size="lg"
                    className="bg-cinema-gold hover:bg-yellow-600 text-black font-bold text-xl px-8 py-4"
                  >
                    {isStartingStory ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                        Beginning Your Legend...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <Wand2 className="h-6 w-6 mr-2" />
                        Begin Your Legend
                      </div>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}