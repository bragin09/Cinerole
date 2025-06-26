import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Filter, ListOrdered } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { useLocation } from "wouter";
import type { Movie } from "@shared/schema";

export default function Library() {
  const [, setLocation] = useLocation();
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("title");

  const { data: movies = [], isLoading } = useQuery<Movie[]>({
    queryKey: ["/api/movies"],
  });

  const genres = ["all", ...new Set(movies.map(movie => movie.genre.split(" • ")[0]))];

  const filteredAndSortedMovies = movies
    .filter(movie => selectedGenre === "all" || movie.genre.includes(selectedGenre))
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "year") return b.year - a.year;
      return 0;
    });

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
