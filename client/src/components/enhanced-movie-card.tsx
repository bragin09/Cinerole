import { Card } from "@/components/ui/card";
import { Star, Clock, Play } from "lucide-react";
import type { Movie } from "@shared/schema";

interface EnhancedMovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  isLoading?: boolean;
}

export function EnhancedMovieCard({ movie, onClick, isLoading = false }: EnhancedMovieCardProps) {
  if (isLoading) {
    return (
      <div className="group cursor-pointer">
        <div className="relative overflow-hidden rounded-xl h-80 bg-cinema-charcoal/50 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-transparent to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4">
            <div className="h-4 bg-gray-600 rounded mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group cursor-pointer transform transition-all duration-500 hover:scale-105 animate-fade-in-up"
      onClick={() => onClick(movie)}
    >
      <Card className="relative overflow-hidden h-80 bg-cinema-charcoal border-gray-700/50 hover:border-cinema-gold/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-cinema-gold/10">
        {/* Movie Poster */}
        <div className="relative h-full overflow-hidden">
          <img
            src={movie.imageUrl}
            alt={`${movie.title} movie poster`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/50 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300"></div>
          
          {/* Hover Play Icon */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-50 group-hover:scale-100">
            <div className="bg-cinema-gold/90 backdrop-blur-sm rounded-full p-4 shadow-2xl">
              <Play className="h-8 w-8 text-cinema-black fill-current" />
            </div>
          </div>
          
          {/* Movie Rating */}
          <div className="absolute top-3 right-3 flex items-center bg-cinema-black/80 backdrop-blur-sm rounded-lg px-2 py-1 transition-transform duration-300 group-hover:scale-110">
            <Star className="h-3 w-3 text-cinema-gold mr-1 fill-current" />
            <span className="text-xs text-gray-100 font-semibold">
              {movie.year > 2000 ? '8.5' : '9.2'}
            </span>
          </div>

          {/* Movie Info */}
          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <div className="bg-cinema-black/95 backdrop-blur-md rounded-lg p-4 border border-cinema-gold/20">
              <h3 className="text-lg font-bold text-cinema-gold mb-2 line-clamp-2 group-hover:text-yellow-300 transition-colors duration-300">
                {movie.title}
              </h3>
              
              <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                <span className="font-medium">{movie.genre.split(" • ")[0]}</span>
                <div className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  <span>{movie.year}</span>
                </div>
              </div>
              
              <p className="text-xs text-gray-400 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                Experience this {movie.year > 2000 ? 'modern classic' : 'timeless masterpiece'} from the protagonist's perspective
              </p>
            </div>
          </div>

          {/* Shimmer Effect on Hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cinema-gold/10 to-transparent animate-shimmer"></div>
          </div>
        </div>
      </Card>
    </div>
  );
}