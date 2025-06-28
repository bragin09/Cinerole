import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, ListOrdered, Crown, Play, Star } from "lucide-react";
import { EnhancedMovieCard } from "@/components/enhanced-movie-card";
import { SkeletonCard } from "@/components/enhanced-loading";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Movie } from "@shared/schema";

// Helper function to check access based on credits
const canAccess = (feature: string) => {
  if (!feature) return true;
  return true; // For now, allow access - credits will be checked when unlocking
};

// Simple inline upgrade prompt component
const InlineUpgradePrompt = ({ children, feature }: { children: React.ReactNode; feature: string }) => {
  return <div>{children}</div>;
};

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
      
      // Show all movies - access is controlled by credits at selection time
      
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "year") return b.year - a.year;
      return 0;
    });

  // Premium movies that require subscription
  const premiumMovies = movies.filter(movie => !freeMovieTitles.includes(movie.title));

  const handleMovieSelect = async (movie: Movie) => {
    const isFreeMovie = freeMovieTitles.includes(movie.title);
    
    if (!isFreeMovie && currentPlayer) {
      // Check if player has enough credits (25 credits for premium movie access)
      try {
        const creditsData = await apiRequest('GET', `/api/players/${currentPlayer.id}/credits`);
        if (creditsData?.credits < 25) {
          toast({
            title: "Insufficient Credits",
            description: "You need 25 credits to access premium movies. Visit the Credits page to get more!",
            variant: "destructive",
          });
          setLocation("/credits");
          return;
        }
        
        // Spend credits for premium movie access
        await apiRequest('POST', `/api/players/${currentPlayer.id}/credits/spend`, {
          amount: 25,
          type: "premium_movie",
          description: `Unlocked ${movie.title}`,
          movieId: movie.id
        });
        
        toast({
          title: "Movie Unlocked!",
          description: `${movie.title} unlocked for 25 credits. Enjoy your cinematic journey!`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to process credits. Please try again.",
          variant: "destructive",
        });
        return;
      }
    }
    
    // Navigate to story
    setLocation(`/story?movie=${movie.id}&story=1`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black page-transition">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-cinematic text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold via-yellow-300 to-cinema-gold mb-6 tracking-wider">
            Cinematic Library
          </h1>
          <p className="text-xl text-gray-300 mb-4">Step into legendary stories as the protagonist</p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Experience iconic films from the inside out. Your choices shape the narrative as you become part of cinema history.
          </p>
        </div>
        
        {/* Filters */}
        <div className="flex items-center justify-center mb-12">
          <Card className="bg-cinema-charcoal/95 backdrop-blur-md border-gray-700/50 shadow-xl">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-8">
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-3">
                    <Filter className="h-5 w-5 text-cinema-gold" />
                    <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                      <SelectTrigger className="w-48 bg-cinema-black/50 border-gray-600 text-gray-100 hover:border-cinema-gold transition-colors">
                        <SelectValue placeholder="Genre" />
                      </SelectTrigger>
                      <SelectContent className="bg-cinema-black border-gray-700">
                        {genres.map((genre) => (
                          <SelectItem 
                            key={genre} 
                            value={genre} 
                            className="text-gray-100 hover:bg-gray-800 focus:bg-gray-800 focus:text-cinema-gold"
                          >
                            {genre === "all" ? "All Genres" : genre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <ListOrdered className="h-5 w-5 text-cinema-gold" />
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-48 bg-cinema-black/50 border-gray-600 text-gray-100 hover:border-cinema-gold transition-colors">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent className="bg-cinema-black border-gray-700">
                        <SelectItem value="title" className="text-gray-100 hover:bg-gray-800 focus:bg-gray-800 focus:text-cinema-gold">
                          Title
                        </SelectItem>
                        <SelectItem value="year" className="text-gray-100 hover:bg-gray-800 focus:bg-gray-800 focus:text-cinema-gold">
                          Year
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="flex items-center px-4 py-2 bg-gradient-to-r from-cinema-gold/10 to-yellow-500/10 rounded-lg border border-cinema-gold/30">
                  <Crown className="h-4 w-4 mr-2 text-cinema-gold" />
                  <span className="text-sm text-gray-300">
                    <span className="text-cinema-gold font-semibold">{freeMovieTitles.length}</span> free classics + {premiumMovies.length} premium movies
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Movie Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 mb-12">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ animationDelay: `${i * 50}ms` }}>
                <SkeletonCard />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 mb-12">
            {filteredAndSortedMovies.map((movie, index) => (
              <div key={movie.id} style={{ animationDelay: `${index * 100}ms` }}>
                <EnhancedMovieCard
                  movie={movie}
                  onClick={handleMovieSelect}
                />
              </div>
            ))}
          </div>
        )}

        {/* Premium Movies Preview for Free Users */}
        {!canAccess("canAccessFullLibrary") && premiumMovies.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold to-yellow-400 flex items-center">
                <Crown className="h-8 w-8 mr-3 text-cinema-gold" />
                Premium Collection ({premiumMovies.length}+ Movies)
              </h2>
              <Button 
                onClick={() => setLocation("/subscription")}
                className="bg-gradient-to-r from-cinema-gold to-yellow-500 hover:from-yellow-500 hover:to-cinema-gold text-black font-semibold px-6 py-3 transition-all duration-300 transform hover:scale-105"
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Director
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {premiumMovies.slice(0, 12).map((movie) => (
                <InlineUpgradePrompt key={movie.id} feature="canAccessFullLibrary">
                  <div className="relative group">
                    <EnhancedMovieCard
                      movie={movie}
                      onClick={() => {}}
                    />
                    <div className="absolute inset-0 bg-cinema-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl flex items-center justify-center">
                      <div className="text-center">
                        <Crown className="h-8 w-8 text-cinema-gold mx-auto mb-2" />
                        <p className="text-cinema-gold font-semibold text-sm">Premium Required</p>
                      </div>
                    </div>
                  </div>
                </InlineUpgradePrompt>
              ))}
            </div>
            
            <Card className="bg-gradient-to-r from-cinema-gold/10 to-purple-600/10 border-cinema-gold/30 backdrop-blur-md">
              <CardContent className="p-8 text-center">
                <div className="flex items-center justify-center mb-6">
                  <div className="p-4 bg-cinema-gold/20 rounded-full">
                    <Crown className="h-12 w-12 text-cinema-gold" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-cinema-gold mb-4">
                  Unlock {premiumMovies.length}+ Premium Movies
                </h3>
                <p className="text-gray-300 mb-6 text-lg leading-relaxed">
                  Access the complete cinematic library including modern classics, blockbusters, and hidden gems. 
                  Experience unlimited stories with advanced director styles and custom movie creation.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="flex items-center text-gray-300">
                    <Star className="h-5 w-5 text-cinema-gold mr-2" />
                    40+ Premium Movies
                  </div>
                  <div className="flex items-center text-gray-300">
                    <Play className="h-5 w-5 text-cinema-gold mr-2" />
                    6 Director Styles
                  </div>
                  <div className="flex items-center text-gray-300">
                    <Crown className="h-5 w-5 text-cinema-gold mr-2" />
                    Custom Movie Creation
                  </div>
                </div>
                <Button 
                  onClick={() => setLocation("/subscription")}
                  className="bg-gradient-to-r from-cinema-gold to-yellow-500 hover:from-yellow-500 hover:to-cinema-gold text-black font-bold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105"
                >
                  <Crown className="h-5 w-5 mr-2" />
                  Upgrade Now - $9.99/month
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-12">
          <Card className="bg-gradient-to-r from-purple-600/10 to-cinema-gold/10 border-purple-500/30 backdrop-blur-md inline-block">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-cinema-gold mb-4">Ready to Create Your Own Story?</h3>
              <p className="text-gray-300 mb-6">
                Use our AI-powered custom movie creator to build entirely new cinematic experiences.
              </p>
              <Button 
                onClick={() => setLocation("/custom-movie")}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-600 text-white font-semibold px-6 py-3"
              >
                <Star className="h-4 w-4 mr-2" />
                Create Custom Movie
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}