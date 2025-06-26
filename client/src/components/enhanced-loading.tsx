import { Loader2, Film, Star } from "lucide-react";

interface EnhancedLoadingProps {
  message?: string;
  variant?: "default" | "cinematic" | "minimal";
  size?: "sm" | "md" | "lg";
}

export function EnhancedLoading({ 
  message = "Loading...", 
  variant = "default",
  size = "md" 
}: EnhancedLoadingProps) {
  
  if (variant === "cinematic") {
    return (
      <div className="flex flex-col items-center justify-center p-8 animate-fade-in-up">
        <div className="relative mb-6">
          <div className="absolute inset-0 animate-glow">
            <Film className="h-12 w-12 text-cinema-gold" />
          </div>
          <Film className="h-12 w-12 text-cinema-gold animate-pulse" />
        </div>
        
        <div className="flex space-x-1 mb-4">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i}
              className="h-3 w-3 text-cinema-gold animate-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
        
        <p className="text-cinema-gold font-medium text-lg tracking-wide">
          {message}
        </p>
        
        <div className="mt-4 w-32 h-1 bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cinema-gold to-yellow-500 animate-shimmer"></div>
        </div>
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className={`animate-spin text-cinema-gold ${
          size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-6 w-6"
        }`} />
        {message && (
          <span className="ml-2 text-gray-400 text-sm">{message}</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 animate-fade-in-up">
      <div className="relative mb-4">
        <div className="absolute inset-0 bg-cinema-gold/20 rounded-full animate-pulse"></div>
        <Loader2 className={`animate-spin text-cinema-gold ${
          size === "sm" ? "h-8 w-8" : size === "lg" ? "h-16 w-16" : "h-12 w-12"
        }`} />
      </div>
      <p className="text-gray-300 font-medium">{message}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-cinema-charcoal/50 rounded-xl h-80 overflow-hidden">
      <div className="animate-pulse">
        <div className="h-56 bg-gray-700/50 loading-shimmer"></div>
        <div className="p-4">
          <div className="h-4 bg-gray-600/50 rounded mb-2 loading-shimmer"></div>
          <div className="h-3 bg-gray-700/50 rounded w-2/3 loading-shimmer"></div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonText({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div 
          key={i}
          className="h-4 bg-gray-600/50 rounded loading-shimmer"
          style={{ width: `${Math.random() * 40 + 60}%` }}
        />
      ))}
    </div>
  );
}