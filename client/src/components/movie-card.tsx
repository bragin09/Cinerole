import { Card } from "@/components/ui/card";
import type { Movie } from "@shared/schema";

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
}

export function MovieCard({ movie, onClick }: MovieCardProps) {
  // Debug: Log movie data to console
  console.log('MovieCard render:', { title: movie.title, genre: movie.genre, id: movie.id });

  return (
    <div
      className="group cursor-pointer movie-card"
      onClick={() => onClick(movie)}
    >
      <div className="relative overflow-hidden rounded-xl bg-cinema-charcoal shadow-xl h-80 border border-gray-700">
        {/* Always show a fallback background if image fails */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
        
        <img
          src={movie.imageUrl}
          alt={`${movie.title} movie poster`}
          className="w-full h-full object-cover relative z-10"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent z-20" />
        
        {/* Text container with higher z-index */}
        <div className="absolute bottom-0 left-0 right-0 p-4 z-30">
          <div 
            className="bg-black/80 p-3 rounded-lg backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
          >
            <h3 
              style={{ 
                color: '#ffffff !important', 
                textShadow: '2px 2px 4px rgba(0,0,0,1)',
                fontSize: '1rem',
                fontWeight: '700',
                lineHeight: '1.3',
                marginBottom: '0.5rem',
                display: 'block',
                opacity: '1',
                visibility: 'visible'
              }}
            >
              {movie.title || 'Unknown Title'}
            </h3>
            <p 
              style={{ 
                color: '#d1d5db !important', 
                textShadow: '1px 1px 2px rgba(0,0,0,1)',
                fontSize: '0.875rem',
                fontWeight: '500',
                lineHeight: '1.2',
                display: 'block',
                opacity: '1',
                visibility: 'visible'
              }}
            >
              {movie.genre || 'Unknown Genre'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
