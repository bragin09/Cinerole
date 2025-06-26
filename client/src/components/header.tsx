import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { Bell, Wand2, Crown, Star, Zap } from "lucide-react";
import { useGameStore } from "@/lib/store";
import { useSubscription } from "@/hooks/use-subscription";

export function Header() {
  const [location] = useLocation();
  const { currentPlayer } = useGameStore();
  const { tier } = useSubscription();

  const navigation = [
    { name: "Library", href: "/library" },
    { name: "Create Custom", href: "/custom-movie", icon: Wand2 },
    { name: "My Stories", href: "/stories" },
    { name: "Subscription", href: "/subscription", icon: Crown },
    { name: "Mood Demo", href: "/mood-demo" },
    { name: "Audio Demo", href: "/audio-demo" },
    { name: "API Integration", href: "/api-integration" }
  ];

  return (
    <header className="bg-cinema-charcoal border-b border-gray-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <div className="text-3xl font-cinematic text-cinema-gold cursor-pointer">
              CineRole
            </div>
          </Link>
          <div className="text-sm text-gray-400">Interactive Cinema Experience</div>
        </div>
        
        <nav className="hidden md:flex space-x-8">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <span
                className={`text-gray-300 hover:text-cinema-gold transition-colors flex items-center cursor-pointer ${
                  location === item.href ? "text-cinema-gold" : ""
                }`}
              >
                {item.icon && <item.icon className="h-4 w-4 mr-2" />}
                {item.name}
              </span>
            </Link>
          ))}
        </nav>
        
        <div className="flex items-center space-x-4">
          {/* Subscription Tier Badge */}
          {tier && (
            <Badge 
              className={`
                ${tier === "free" ? "bg-gray-500 text-white" : ""}
                ${tier === "director" ? "bg-cinema-gold text-black" : ""}
                ${tier === "auteur" ? "bg-purple-500 text-white" : ""}
                flex items-center
              `}
            >
              {tier === "free" && <Star className="h-3 w-3 mr-1" />}
              {tier === "director" && <Crown className="h-3 w-3 mr-1" />}
              {tier === "auteur" && <Zap className="h-3 w-3 mr-1" />}
              {tier === "free" ? "Viewer" : tier === "director" ? "Director" : "Auteur"}
            </Badge>
          )}
          
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-cinema-gold">
            <Bell className="h-5 w-5" />
          </Button>
          <div className="w-8 h-8 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-semibold">
            <span>{currentPlayer?.initials || "JD"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
