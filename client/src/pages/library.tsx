import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Filter, ListOrdered, Crown } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { useLocation } from "wouter";
import { InlineUpgradePrompt } from "@/components/subscription-gate";
import { useSubscription } from "@/hooks/use-subscription";
import type { Movie } from "@shared/schema";

export default function Library() {
  const [, setLocation] = useLocation();
  const { canAccess, tier } = useSubscription();
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("title");

  const { data: movies = [], isLoading } = useQuery<Movie[]>({
    queryKey: ["/api/movies"],
  });

  const genres = ["all", ...Array.from(new Set(movies.map(movie => movie.genre.split(" • ")[0])))];

  // Free tier gets only 3 classic movies
  const freeMovieTitles = ["Casablanca", "Citizen Kane", "Vertigo"];
  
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
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-cinematic text-cinema-gold">Cinematic Library</h1>
          <div className="flex space-x-4">
            <Button 
              variant="outline" 
              className="border-gray-600 text-gray-300 hover:text-cinema-gold"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button 
              variant="outline" 
              className="border-gray-600 text-gray-300 hover:text-cinema-gold"
            >
              <ListOrdered className="w-4 h-4 mr-2" />
              ListOrdered
            </Button>
          </div>
        </div>

        {/* Genre Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Button
                key={genre}
                variant={selectedGenre === genre ? "default" : "outline"}
                size="sm"
                className={
                  selectedGenre === genre
                    ? "bg-cinema-gold text-cinema-black"
                    : "border-gray-600 bg-white hover:text-cinema-gold"
                }
                style={{
                  color: selectedGenre === genre ? '#000000' : '#000000',
                  backgroundColor: selectedGenre === genre ? undefined : '#ffffff'
                }}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre === "all" ? "All Genres" : genre}
              </Button>
            ))}
          </div>
        </div>

        {/* ListOrdered Options */}
        <div className="mb-8">
          <div className="flex gap-2">
            <Button
              variant={sortBy === "title" ? "default" : "outline"}
              size="sm"
              className={
                sortBy === "title"
                  ? "bg-cinema-gold text-cinema-black"
                  : "border-gray-600 bg-white hover:text-cinema-gold"
              }
              style={{
                color: sortBy === "title" ? '#000000' : '#000000',
                backgroundColor: sortBy === "title" ? undefined : '#ffffff'
              }}
              onClick={() => setSortBy("title")}
            >
              Title
            </Button>
            <Button
              variant={sortBy === "year" ? "default" : "outline"}
              size="sm"
              className={
                sortBy === "year"
                  ? "bg-cinema-gold text-cinema-black"
                  : "border-gray-600 bg-white hover:text-cinema-gold"
              }
              style={{
                color: sortBy === "year" ? '#000000' : '#000000',
                backgroundColor: sortBy === "year" ? undefined : '#ffffff'
              }}
              onClick={() => setSortBy("year")}
            >
              Year
            </Button>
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

        {/* Premium Movies Preview for Free Users */}
        {!canAccess("canAccessFullLibrary") && premiumMovies.length > 0 && (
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
