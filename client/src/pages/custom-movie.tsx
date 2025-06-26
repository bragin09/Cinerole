import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Film, Sparkles, Wand2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import type { Movie, Story, Player } from "@shared/schema";

export default function CustomMovie() {
  const [, setLocation] = useLocation();
  const { currentPlayer, setCurrentPlayer } = useGameStore();
  const [movieTitle, setMovieTitle] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [customMovie, setCustomMovie] = useState<Movie | null>(null);
  const [customStory, setCustomStory] = useState<Story | null>(null);

  const createCustomMovieMutation = useMutation({
    mutationFn: async (title: string) => {
      // Generate a custom movie and story based on the user's input
      const response = await fetch(`/api/movies/custom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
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
      await createCustomMovieMutation.mutateAsync(movieTitle.trim());
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartStory = async () => {
    if (!customMovie) return;

    // Create player if needed
    if (!currentPlayer) {
      const initials = movieTitle.split(" ").map(word => word[0]?.toUpperCase()).join("").slice(0, 2) || "CU";
      await createPlayerMutation.mutateAsync({
        name: `${movieTitle} Explorer`,
        initials
      });
    }

    // Navigate to story with the custom movie
    setLocation(`/story?movieId=${customMovie.id}`);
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

        {/* Movie Input Section */}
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
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="e.g., Blade Runner, Inception, The Princess Bride..."
                value={movieTitle}
                onChange={(e) => setMovieTitle(e.target.value)}
                className="text-lg py-3 bg-gray-900/50 border-gray-600 focus:border-cinema-gold"
                onKeyDown={(e) => e.key === "Enter" && handleGenerateMovie()}
              />
              <p className="text-sm text-gray-500">
                The AI will create an immersive narrative experience based on your movie choice
              </p>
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
                <h3 className="text-xl font-semibold text-cinema-gold">Interactive Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">Enhanced Choices</h4>
                    <p className="text-gray-400 text-sm">4 rich narrative paths plus custom player input options</p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">Emotional Intelligence</h4>
                    <p className="text-gray-400 text-sm">8-dimensional emotional tracking with real consequences</p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">Butterfly Effects</h4>
                    <p className="text-gray-400 text-sm">Short-term, long-term, and generational story impacts</p>
                  </div>
                  <div className="bg-gray-900/30 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">Living Legend</h4>
                    <p className="text-gray-400 text-sm">Forge your myth through archetype evolution</p>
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
                  className="border-gray-600 hover:border-cinema-gold hover:text-cinema-gold"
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