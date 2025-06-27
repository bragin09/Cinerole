import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, ListOrdered, Crown, Play, Star, Coins } from "lucide-react";
import { EnhancedMovieCard } from "@/components/enhanced-movie-card";
import { SkeletonCard } from "@/components/enhanced-loading";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Movie } from "@shared/schema";

export default function EnhancedLibrary() {
  const [, setLocation] = useLocation();
  const { currentPlayer } = useGameStore();
  const { toast } = useToast();
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("title");

  const { data: movies = [], isLoading } = useQuery<Movie[]>({
    queryKey: ["/api/movies"],
  });

  const genres = ["all", ...Array.from(new Set(movies.map(movie => movie.genre.split(" • ")[0])))];

  // Free tier gets 4 popular American movies
  const freeMovieTitles = ["The Shawshank Redemption", "Forrest Gump", "Back to the Future", "Titanic"];
  
  const filteredAndSortedMovies = movies
    .filter(movie => {
      // Genre filter
      if (selectedGenre !== "all" && !movie.genre.includes(selectedGenre)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "year") return b.year - a.year;
      return 0;
    });

  // Separate free and premium movies
  const freeMovies = movies.filter(movie => freeMovieTitles.includes(movie.title));
  const premiumMovies = movies.filter(movie => !freeMovieTitles.includes(movie.title));

  const handleMovieSelect = async (movie: Movie) => {
    if (!currentPlayer) {
      toast({
        title: "Player Required",
        description: "Please create a player first.",
        variant: "destructive",
      });
      return;
    }

    // Check if it's a free movie
    if (freeMovieTitles.includes(movie.title)) {
      // Free movie - proceed directly
      setLocation(`/stories/${movie.id}`);
      return;
    }

    // Premium movie - check credits and deduct 25 credits
    try {
      const response = await apiRequest("POST", "/api/spend-credits", {
        playerId: currentPlayer.id,
        amount: 25,
        type: "movie_access",
        description: `Unlocked premium movie: ${movie.title}`,
        movieId: movie.id
      });

      if (response.ok) {
        toast({
          title: "Movie Unlocked!",
          description: `Spent 25 credits to access ${movie.title}`,
        });
        setLocation(`/stories/${movie.id}`);
      } else {
        const error = await response.json();
        toast({
          title: "Insufficient Credits",
          description: error.message || "You need 25 credits to access this premium movie.",
          variant: "destructive",
        });
        
        // Redirect to credits page
        setTimeout(() => setLocation("/credits"), 2000);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process credit transaction.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold to-yellow-400 mb-4">
              Cinematic Library
            </h1>
            <p className="text-xl text-gray-300">Your gateway to legendary interactive stories</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold to-yellow-400 mb-4">
            Cinematic Library
          </h1>
          <p className="text-xl text-gray-300 mb-8">Your gateway to legendary interactive stories</p>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto">
            <Select value={selectedGenre} onValueChange={setSelectedGenre}>
              <SelectTrigger className="bg-cinema-charcoal/50 border-gray-700 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre === "all" ? "All Genres" : genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-cinema-charcoal/50 border-gray-700 text-white">
                <ListOrdered className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="year">Release Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Free Movies Section */}
        {freeMovies.length > 0 && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-cinema-gold mb-8 flex items-center">
              <Star className="h-8 w-8 mr-3" />
              Free Classics ({freeMovies.length} Movies)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {freeMovies.map((movie, index) => (
                <div key={movie.id} style={{ animationDelay: `${index * 100}ms` }}>
                  <EnhancedMovieCard movie={movie} onClick={handleMovieSelect} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Premium Movies Section */}
        {premiumMovies.length > 0 && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold to-yellow-400 mb-8 flex items-center">
              <Crown className="h-8 w-8 mr-3 text-cinema-gold" />
              Premium Collection ({premiumMovies.length} Movies) - 25 Credits Each
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
              {premiumMovies.map((movie, index) => (
                <div key={movie.id} style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="relative">
                    <EnhancedMovieCard movie={movie} onClick={handleMovieSelect} />
                    <div className="absolute top-2 right-2 bg-cinema-gold text-black px-2 py-1 rounded-md text-xs font-bold">
                      25 Credits
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Credits Info Section */}
        <div className="text-center py-12 border-t border-gray-800/50">
          <Card className="bg-gradient-to-r from-cinema-gold/10 to-purple-600/10 border-cinema-gold/30 backdrop-blur-md max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="p-4 bg-cinema-gold/20 rounded-full">
                  <Coins className="h-12 w-12 text-cinema-gold" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-cinema-gold mb-4">
                Need More Credits?
              </h3>
              <p className="text-gray-300 mb-6 text-lg leading-relaxed">
                Premium movies cost 25 credits each. Get credit packages starting at $4.99 
                and unlock the complete cinematic experience with no monthly commitments!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="flex items-center justify-center text-gray-300">
                  <Star className="h-5 w-5 text-cinema-gold mr-2" />
                  {premiumMovies.length}+ Premium Movies
                </div>
                <div className="flex items-center justify-center text-gray-300">
                  <Play className="h-5 w-5 text-cinema-gold mr-2" />
                  Flexible Credit System
                </div>
                <div className="flex items-center justify-center text-gray-300">
                  <Crown className="h-5 w-5 text-cinema-gold mr-2" />
                  No Monthly Fees
                </div>
              </div>
              <Button 
                onClick={() => setLocation("/credits")}
                size="lg"
                className="bg-gradient-to-r from-cinema-gold to-yellow-500 hover:from-yellow-500 hover:to-cinema-gold text-black font-bold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105"
              >
                <Coins className="h-5 w-5 mr-2" />
                Get Credits
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Custom Movie Creation CTA */}
        <div className="text-center mt-12">
          <Card className="bg-gradient-to-r from-purple-600/10 to-cinema-gold/10 border-purple-500/30 backdrop-blur-md inline-block">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-cinema-gold mb-4">Ready to Create Your Own Story?</h3>
              <p className="text-gray-300 mb-6">
                Use our AI-powered custom movie creator to build entirely new cinematic experiences.
              </p>
              <Button 
                onClick={() => setLocation("/custom-movie")}
                size="lg"
                variant="outline"
                className="border-cinema-gold text-cinema-gold hover:bg-cinema-gold hover:text-black transition-all duration-300"
              >
                Create Custom Movie
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}