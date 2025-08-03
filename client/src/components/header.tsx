import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { Bell, Wand2, Crown, Star, Zap, Coins, LogIn, LogOut, Shield, Volume2, Menu, X } from "lucide-react";
import { useGameStore } from "@/lib/store";
import { useSubscription } from "@/hooks/use-subscription";
import { useAdmin } from "@/hooks/useAdmin";
import { CreditsDisplay } from "@/components/credits-display";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";

export function Header() {
  const [location] = useLocation();
  const { currentPlayer } = useGameStore();
  const { tier } = useSubscription();
  const { adminSession, isAdmin, logout } = useAdmin();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "Library", href: "/library" },
    { name: "Create Custom", href: "/custom-movie", icon: Wand2 },
    { name: "VoiceScene", href: "/voice-scene", icon: Volume2 },
    { name: "My Stories", href: "/stories" },
    { name: "Comics", href: "/comics", icon: Star },
    { name: "Soundtracks", href: "/soundtracks", icon: Volume2 },
    { name: "Credits", href: "/credits", icon: Coins },
    { name: "Login", href: "/login", icon: LogIn }
  ];

  return (
    <header className="bg-cinema-charcoal/95 backdrop-blur-md border-b border-gray-800/50 px-4 sm:px-6 py-4 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <Link href="/">
            <div className="group cursor-pointer">
              <div className="text-2xl sm:text-3xl font-cinematic text-cinema-gold group-hover:text-yellow-300 transition-all duration-300 tracking-wider">
                CineRole
              </div>
              <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300 tracking-wide uppercase hidden sm:block">
                Interactive Cinema Engine
              </div>
            </div>
          </Link>
        </div>
        
        {/* Desktop Navigation */}
        <nav className="hidden lg:flex space-x-6">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <div className="group relative cursor-pointer">
                <span
                  className={`text-gray-300 hover:text-cinema-gold transition-all duration-300 flex items-center px-3 py-2 rounded-lg hover:bg-white/5 ${
                    location === item.href ? "text-cinema-gold bg-white/10" : ""
                  }`}
                >
                  {item.icon && <item.icon className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-300" />}
                  <span className="font-medium tracking-wide">{item.name}</span>
                </span>
                <div className={`absolute bottom-0 left-0 h-0.5 bg-cinema-gold transition-all duration-300 ${
                  location === item.href ? "w-full" : "w-0 group-hover:w-full"
                }`}></div>
              </div>
            </Link>
          ))}
        </nav>
        
        {/* Desktop Right Side */}
        <div className="hidden sm:flex items-center space-x-2 lg:space-x-4">
          {/* Credits Display */}
          {currentPlayer && (
            <CreditsDisplay playerId={currentPlayer.id} compact={true} />
          )}
          
          {/* Admin Controls */}
          {isAdmin ? (
            <div className="flex items-center space-x-2">
              <Link href="/admin">
                <Badge variant="outline" className="bg-red-900/20 text-red-400 border-red-500/30 hover:bg-red-800/30 transition-all cursor-pointer">
                  <Shield className="h-3 w-3 mr-1" />
                  <span className="hidden lg:inline">Admin Dashboard</span>
                  <span className="lg:hidden">Admin</span>
                </Badge>
              </Link>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={logout}
                className="text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-all duration-300"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-gray-400 hover:text-cinema-gold hover:bg-white/10 transition-all duration-300"
              >
                <LogIn className="h-4 w-4 mr-1" />
                <span className="hidden lg:inline">Admin Login</span>
              </Button>
            </Link>
          )}
          
          <div className="group relative">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-cinema-gold to-yellow-500 rounded-full flex items-center justify-center text-cinema-black font-bold shadow-lg hover:shadow-cinema-gold/25 transition-all duration-300 hover:scale-110 cursor-pointer">
              <span className="text-sm">{currentPlayer?.initials || "PL"}</span>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className="flex items-center space-x-2 sm:hidden">
          {/* Mobile Credits Display */}
          {currentPlayer && (
            <CreditsDisplay playerId={currentPlayer.id} compact={true} />
          )}
          
          {/* Mobile Menu Button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-gray-400 hover:text-cinema-gold hover:bg-white/10 transition-all duration-300"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent 
              side="right" 
              className="w-80 bg-cinema-charcoal/98 backdrop-blur-md border-l border-gray-800/50 p-0"
            >
              <div className="flex flex-col h-full">
                {/* Mobile Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-800/50">
                  <div>
                    <div className="text-2xl font-cinematic text-cinema-gold tracking-wider">
                      CineRole
                    </div>
                    <div className="text-xs text-gray-400 tracking-wide uppercase">
                      Interactive Cinema Engine
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-gray-400 hover:text-cinema-gold"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                </div>

                {/* Mobile Navigation */}
                <nav className="flex-1 p-6">
                  <div className="space-y-4">
                    {navigation.map((item) => (
                      <Link key={item.name} href={item.href}>
                        <div 
                          className={`group cursor-pointer p-4 rounded-lg transition-all duration-300 ${
                            location === item.href 
                              ? "bg-cinema-gold/10 text-cinema-gold border-l-4 border-cinema-gold" 
                              : "text-gray-300 hover:text-cinema-gold hover:bg-white/5"
                          }`}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <div className="flex items-center">
                            {item.icon && <item.icon className="h-5 w-5 mr-3" />}
                            <span className="font-medium text-lg">{item.name}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </nav>

                {/* Mobile Footer */}
                <div className="p-6 border-t border-gray-800/50 space-y-4">
                  {/* Admin Section */}
                  {isAdmin ? (
                    <div className="space-y-3">
                      <Link href="/admin">
                        <div className="flex items-center justify-between p-3 bg-red-900/20 rounded-lg border border-red-500/30">
                          <div className="flex items-center">
                            <Shield className="h-4 w-4 mr-2 text-red-400" />
                            <span className="text-red-400 font-medium">Admin Dashboard</span>
                          </div>
                        </div>
                      </Link>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={logout}
                        className="w-full justify-start text-gray-400 hover:text-red-400 hover:bg-red-900/20"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout Admin
                      </Button>
                    </div>
                  ) : (
                    <Link href="/login">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="w-full justify-start text-gray-400 hover:text-cinema-gold hover:bg-white/10"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LogIn className="h-4 w-4 mr-2" />
                        Admin Login
                      </Button>
                    </Link>
                  )}

                  {/* Player Profile */}
                  <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                    <div className="w-10 h-10 bg-gradient-to-br from-cinema-gold to-yellow-500 rounded-full flex items-center justify-center text-cinema-black font-bold">
                      <span className="text-sm">{currentPlayer?.initials || "PL"}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-200">
                        {currentPlayer?.initials || "Player"}
                      </div>
                      <div className="text-xs text-gray-400">
                        {isAdmin ? "Administrator" : "Player"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
