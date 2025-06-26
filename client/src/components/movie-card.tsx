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
      <div 
        className="relative overflow-hidden rounded-xl shadow-xl h-80"
        style={{ 
          backgroundColor: '#1f2937',
          background: 'linear-gradient(135deg, #374151 0%, #1f2937 100%)'
        }}
      >
        <img
          src={movie.imageUrl}
          alt={`${movie.title} movie poster`}
          className="w-full h-full object-cover absolute inset-0"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        
        {/* Always visible text overlay - no matter what */}
        <div 
          className="absolute bottom-0 left-0 right-0 p-4"
          style={{
            background: 'linear-gradient(to top, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 70%, transparent 100%)',
            zIndex: 1000
          }}
        >
          <div 
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div 
              style={{ 
                color: '#000000',
                fontSize: '1rem',
                fontWeight: '700',
                lineHeight: '1.3',
                marginBottom: '6px',
                textShadow: '1px 1px 2px rgba(255,255,255,0.8)',
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            >
              {movie.title || 'Unknown Title'}
            </div>
            <div 
              style={{ 
                color: '#374151',
                fontSize: '0.875rem',
                fontWeight: '500',
                lineHeight: '1.2',
                textShadow: '1px 1px 1px rgba(255,255,255,0.6)',
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            >
              {movie.genre || 'Unknown Genre'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
