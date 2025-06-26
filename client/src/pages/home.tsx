import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MovieCard } from "@/components/movie-card";
import { useGameStore } from "@/lib/store";
import type { Movie, StoryProgress } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { currentPlayer, setCurrentProgress, setInStory } = useGameStore();

  const { data: movies = [], isLoading: moviesLoading } = useQuery<Movie[]>({
    queryKey: ["/api/movies"],
  });

  const { data: featuredProgress } = useQuery<StoryProgress>({
    queryKey: ["/api/players/1/stories/1/progress"],
    enabled: !!currentPlayer,
  });

  const handleMovieSelect = (movie: Movie) => {
    // Navigate to library with selected movie
    setLocation(`/library?movie=${movie.id}`);
  };

  const handleContinueStory = () => {
    if (featuredProgress) {
      setCurrentProgress(featuredProgress);
      setInStory(true);
      setLocation("/story");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 px-6">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1489599511373-88fa30379ac4?w=1280&h=720&fit=crop')"
          }}
        />
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-12 animate-fade-in-up">
            <h1 className="text-6xl md:text-8xl font-cinematic text-cinema-gold mb-4">
              Enter the Story
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Transform iconic films into emotionally immersive, second-person interactive experiences. 
              Become a central character in living, evolving stories shaped by your decisions.
            </p>
          </div>

          {/* Featured Story */}
          {featuredProgress && (
            <Card className="bg-cinema-charcoal rounded-2xl overflow-hidden shadow-2xl mb-12 max-w-4xl mx-auto">
              <div className="md:flex">
                <div className="md:w-1/2">
                  <img 
                    src="https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&h=600&fit=crop" 
                    alt="Featured cinematic story scene" 
                    className="w-full h-64 md:h-full object-cover"
                  />
                </div>
                <div className="md:w-1/2 p-8">
                  <div className="text-cinema-gold text-sm font-semibold mb-2">FEATURED EXPERIENCE</div>
                  <h2 className="text-3xl font-cinematic mb-4">The Maltese Falcon</h2>
                  <p className="text-gray-300 mb-6 leading-relaxed">
                    You are Sam Spade, private detective in 1940s San Francisco. Your partner is dead, 
                    and a mysterious woman has just walked into your office. Every decision shapes your fate 
                    in this classic noir mystery.
                  </p>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm text-gray-400">
                        <span className="text-cinema-gold font-semibold">
                          {featuredProgress.progressPercentage}%
                        </span> Complete
                      </div>
                      <div className="text-sm text-gray-400">
                        <i className="fas fa-heart text-red-500 mr-1"></i>
                        High Impact
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="bg-cinema-gold text-cinema-black hover:bg-yellow-500 font-semibold"
                    onClick={handleContinueStory}
                  >
                    Continue Story
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* Movie Library Preview */}
      <section className="py-12 px-6 bg-gradient-to-b from-cinema-black to-cinema-charcoal">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-cinematic text-cinema-gold">Cinematic Library</h2>
            <Button 
              variant="outline" 
              className="border-cinema-gold text-cinema-gold hover:bg-cinema-gold hover:text-cinema-black"
              onClick={() => setLocation("/library")}
            >
              View All
            </Button>
          </div>

          {moviesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-cinema-charcoal rounded-xl h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {movies.slice(0, 6).map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onClick={handleMovieSelect}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
