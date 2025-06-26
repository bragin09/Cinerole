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
      <div className="relative overflow-hidden rounded-xl bg-cinema-charcoal shadow-xl">
        <img
          src={movie.imageUrl}
          alt={`${movie.title} movie poster`}
          className="w-full h-80 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity overlay" />
        <div className="absolute bottom-0 left-0 right-0 p-4 transition-all duration-300 details">
          <h3 className="text-white font-semibold mb-1 group-hover:text-cinema-gold transition-colors duration-300 text-shadow-lg" style={{ color: 'white !important', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{movie.title}</h3>
          <p className="text-gray-300 text-sm group-hover:text-cinema-cream transition-colors duration-300" style={{ color: 'rgb(209, 213, 219) !important', textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{movie.genre}</p>
        </div>
      </div>
    </div>
  );
}
