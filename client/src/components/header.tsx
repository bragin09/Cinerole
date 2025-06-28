import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { Bell, Wand2, Crown, Star, Zap, Coins, LogOut } from "lucide-react";
import { useGameStore } from "@/lib/store";
import { useSubscription } from "@/hooks/use-subscription";
import { CreditsDisplay } from "@/components/credits-display";
import { useAuth } from "@/hooks/useAuth";

export function Header() {
  const [location] = useLocation();
  const { currentPlayer } = useGameStore();
  const { tier } = useSubscription();
  const { user, logout } = useAuth();

  const navigation = [
    { name: "Library", href: "/library" },
    { name: "Create Custom", href: "/custom-movie", icon: Wand2 },
    { name: "Community Hub", href: "/community", icon: Star },
    { name: "My Stories", href: "/stories" },
    { name: "Credits", href: "/credits", icon: Coins },
    { name: "API Integration", href: "/api-integration" }
  ];

  return (
    <header className="bg-cinema-charcoal/95 backdrop-blur-md border-b border-gray-800/50 px-4 lg:px-6 py-3 lg:py-4 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3 lg:space-x-6">
          <Link href="/">
            <div className="group cursor-pointer">
              <div className="text-2xl lg:text-3xl font-cinematic text-cinema-gold group-hover:text-yellow-300 transition-all duration-300 tracking-wider">
                CineRole
              </div>
              <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300 tracking-wide uppercase hidden sm:block">
                Interactive Cinema Engine
              </div>
            </div>
          </Link>
        </div>
        
        <nav className="flex space-x-2 lg:space-x-6">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <div className="group relative cursor-pointer">
                <span
                  className={`text-gray-300 hover:text-cinema-gold transition-all duration-300 flex items-center px-2 lg:px-3 py-2 rounded-lg hover:bg-white/5 ${
                    location === item.href ? "text-cinema-gold bg-white/10" : ""
                  }`}
                >
                  {item.icon && <item.icon className="h-4 w-4 mr-1 lg:mr-2 group-hover:scale-110 transition-transform duration-300" />}
                  <span className="font-medium tracking-wide text-xs lg:text-sm">{item.name}</span>
                </span>
                <div className={`absolute bottom-0 left-0 h-0.5 bg-cinema-gold transition-all duration-300 ${
                  location === item.href ? "w-full" : "w-0 group-hover:w-full"
                }`}></div>
              </div>
            </Link>
          ))}
        </nav>
        
        <div className="flex items-center space-x-2 lg:space-x-4">
          {/* Credits Display */}
          {currentPlayer && (
            <CreditsDisplay playerId={currentPlayer.id} compact={true} />
          )}
          
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-gray-400 hover:text-cinema-gold hover:bg-white/10 transition-all duration-300 rounded-lg hidden sm:flex"
          >
            <Bell className="h-4 w-4 lg:h-5 lg:w-5 hover:animate-pulse" />
          </Button>

          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300 rounded-lg flex items-center gap-1 lg:gap-2 text-xs lg:text-sm px-2 lg:px-3"
            >
              <LogOut className="h-3 w-3 lg:h-4 lg:w-4" />
              <span className="hidden lg:inline">Logout</span>
            </Button>
          )}
          
          <div className="group relative">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-cinema-gold to-yellow-500 rounded-full flex items-center justify-center text-cinema-black font-bold shadow-lg hover:shadow-cinema-gold/25 transition-all duration-300 hover:scale-110 cursor-pointer">
              <span className="text-xs lg:text-sm">{user?.username?.substring(0, 2).toUpperCase() || currentPlayer?.initials || "PL"}</span>
            </div>
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cinema-gold to-yellow-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300 animate-pulse"></div>
          </div>
        </div>
      </div>
    </header>
  );
}
