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
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity overlay" />
        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform details">
          <h3 className="text-white font-semibold mb-1">{movie.title}</h3>
          <p className="text-gray-300 text-sm">{movie.genre}</p>
        </div>
      </div>
    </div>
  );
}
