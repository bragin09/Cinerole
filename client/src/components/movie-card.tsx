import { Card } from "@/components/ui/card";
import type { Movie } from "@shared/schema";

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
}

export function MovieCard({ movie, onClick }: MovieCardProps) {
  return (
    <div
      className="group cursor-pointer movie-card"
      onClick={() => onClick(movie)}
    >
      <div className="relative overflow-hidden rounded-xl bg-cinema-charcoal shadow-xl h-80">
        <img
          src={movie.imageUrl}
          alt={`${movie.title} movie poster`}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/95 to-transparent">
          <h3 
            className="font-bold mb-2 text-lg leading-tight"
            style={{ 
              color: '#ffffff', 
              textShadow: '2px 2px 4px rgba(0,0,0,1), 0 0 8px rgba(0,0,0,0.8)',
              fontSize: '1.125rem',
              fontWeight: '700'
            }}
          >
            {movie.title}
          </h3>
          <p 
            className="text-sm"
            style={{ 
              color: '#d1d5db', 
              textShadow: '1px 1px 3px rgba(0,0,0,1)',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            {movie.genre}
          </p>
        </div>
      </div>
    </div>
  );
}
