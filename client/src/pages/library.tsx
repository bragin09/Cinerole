import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, ListOrdered, Crown } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { useLocation } from "wouter";
import { InlineUpgradePrompt } from "@/components/subscription-gate";
import { useSubscription } from "@/hooks/use-subscription";
import { useAdmin } from "@/hooks/useAdmin";
import type { Movie } from "@shared/schema";

export default function Library() {
  const [, setLocation] = useLocation();
  const { canAccess, tier } = useSubscription();
  const { isAdmin } = useAdmin();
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
      
      // Subscription filter - free users only see 3 classic movies
      if (!canAccess("canAccessFullLibrary") && !freeMovieTitles.includes(movie.title)) {
        return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "year") return b.year - a.year;
      return 0;
    });

  // Premium movies that require subscription
  const premiumMovies = movies.filter(movie => !freeMovieTitles.includes(movie.title));

  const handleMovieSelect = (movie: Movie) => {
    // For now, navigate to story with the first story for this movie
    setLocation(`/story?movie=${movie.id}&story=1`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-cinematic text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold via-yellow-300 to-cinema-gold mb-6 tracking-wider">
            Cinematic Library
          </h1>
          <p className="text-xl text-gray-300 mb-4">Step into legendary stories as the protagonist</p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Experience iconic films from the inside out. Your choices shape the narrative as you become part of cinema history.
          </p>
        </div>
        
        <div className="flex items-center justify-center mb-8">
          <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700/50 shadow-xl">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-6">
                <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                <SelectTrigger className="w-40 bg-gray-800 border-gray-600 text-white">
                  <SelectValue placeholder="Genre" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {genres.map((genre) => (
                    <SelectItem key={genre} value={genre} className="text-white hover:bg-gray-700">
                      {genre === "all" ? "All Genres" : genre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <ListOrdered className="w-4 h-4 text-gray-400" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32 bg-gray-800 border-gray-600 text-white">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="title" className="text-white hover:bg-gray-700">Title</SelectItem>
                  <SelectItem value="year" className="text-white hover:bg-gray-700">Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Movie Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-cinema-charcoal rounded-xl h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {filteredAndSortedMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={handleMovieSelect}
              />
            ))}
          </div>
        )}

        {/* Premium Movies Section - Show differently for admin vs free users */}
        {premiumMovies.length > 0 && isAdmin && (
          // Admin view: Full access to premium movies
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-cinema-gold flex items-center">
                <Crown className="h-6 w-6 mr-2" />
                Premium Collection ({premiumMovies.length} Movies) - Admin Access
              </h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {premiumMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onClick={handleMovieSelect}
                />
              ))}
            </div>
          </div>
        )}

        {/* Premium Movies Preview for Free Users */}
        {!canAccess("canAccessFullLibrary") && !isAdmin && premiumMovies.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-cinema-gold flex items-center">
                <Crown className="h-6 w-6 mr-2" />
                Premium Collection ({premiumMovies.length}+ Movies)
              </h2>
              <Button 
                onClick={() => setLocation("/subscription")}
                className="bg-cinema-gold hover:bg-cinema-gold/90 text-black"
              >
                Upgrade to Director
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {premiumMovies.slice(0, 12).map((movie) => (
                <InlineUpgradePrompt key={movie.id} feature="canAccessFullLibrary">
                  <MovieCard
                    movie={movie}
                    onClick={() => {}}
                  />
                </InlineUpgradePrompt>
              ))}
            </div>
            
            <Card className="mt-6 bg-gradient-to-r from-cinema-gold/10 to-purple-600/10 border-cinema-gold/20">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-4">
                  <Crown className="h-8 w-8 text-cinema-gold mr-2" />
                </div>
                <h3 className="text-xl font-semibold text-cinema-gold mb-2">
                  Unlock {premiumMovies.length}+ Premium Movies
                </h3>
                <p className="text-gray-300 mb-4">
                  Access the complete cinematic library including modern classics, blockbusters, and hidden gems
                </p>
                <Button 
                  onClick={() => setLocation("/subscription")}
                  className="bg-cinema-gold hover:bg-cinema-gold/90 text-black font-semibold px-8"
                >
                  View Subscription Plans
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {filteredAndSortedMovies.length === 0 && !isLoading && (
          <Card className="bg-cinema-charcoal border-gray-800">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No movies found</h3>
              <p className="text-gray-400">Try adjusting your filters or search criteria.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
