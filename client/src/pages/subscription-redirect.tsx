import { useEffect } from "react";
import { useLocation } from "wouter";

export default function SubscriptionRedirect() {
  const [, setLocation] = useLocation();
  
  // Redirect to credits page immediately
  useEffect(() => {
    setLocation("/credits");
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black flex items-center justify-center">
      <div className="text-center">
        <div className="text-cinema-gold text-lg">Redirecting to Credits...</div>
      </div>
    </div>
  );
}