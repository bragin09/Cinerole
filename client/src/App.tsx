import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/header";
import { useGameStore } from "@/lib/store";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/home";
import Login from "@/pages/login";
import EnhancedLibrary from "@/pages/enhanced-library-new";
import StoryPage from "@/pages/story";
import ApiIntegration from "@/pages/api-integration";
import EnhancedNarrativeEngine from "@/pages/enhanced-narrative-engine";
import CustomMovie from "@/pages/custom-movie";
import MoodDemo from "@/pages/mood-demo";
import AudioDemo from "@/pages/audio-demo";
import SubscriptionRedirect from "@/pages/subscription-redirect";
import CreditsPage from "@/pages/credits";
import CommunityHub from "@/pages/community-hub";
import CineroleStudio from "@/pages/cinerole-studio";
import CineroleTheater from "@/pages/cinerole-theater";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-cinema-gold border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/story" component={StoryPage} />
      <Route path="/story/:id" component={StoryPage} />
      <Route path="/story/test/:id" component={StoryPage} />
      <Route path="/stories" component={StoryPage} />
      <Route path="/stories/:id" component={StoryPage} />
      <Route path="/custom-movie" component={CustomMovie} />
      {isAuthenticated ? (
        <>
          <Route path="/" component={EnhancedNarrativeEngine} />
          <Route path="/home" component={Home} />
          <Route path="/library" component={EnhancedLibrary} />
          <Route path="/mood-demo" component={MoodDemo} />
          <Route path="/audio-demo" component={AudioDemo} />
          <Route path="/subscription" component={SubscriptionRedirect} />
          <Route path="/credits" component={CreditsPage} />
          <Route path="/community" component={CommunityHub} />
          <Route path="/studio" component={CineroleStudio} />
          <Route path="/theater" component={CineroleTheater} />
          <Route path="/api-integration" component={ApiIntegration} />
          <Route component={NotFound} />
        </>
      ) : (
        <>
          <Route path="/" component={EnhancedNarrativeEngine} />
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function PlayerInitializer() {
  const { currentPlayer, setCurrentPlayer } = useGameStore();

  useEffect(() => {
    const initializePlayer = async () => {
      // Check if player exists in localStorage
      const storedPlayer = localStorage.getItem('currentPlayer');
      if (storedPlayer) {
        try {
          const player = JSON.parse(storedPlayer);
          setCurrentPlayer(player);
          return;
        } catch (e) {
          localStorage.removeItem('currentPlayer');
        }
      }

      // Create new player if none exists
      if (!currentPlayer) {
        try {
          const response = await apiRequest("POST", "/api/players", {
            name: `Player_${Date.now()}`,
            initials: "PL"
          });
          const newPlayer = await response.json();
          setCurrentPlayer(newPlayer);
          localStorage.setItem('currentPlayer', JSON.stringify(newPlayer));
        } catch (error) {
          console.error('Failed to create player:', error);
        }
      }
    };

    initializePlayer();
  }, [setCurrentPlayer]); // Remove currentPlayer from dependencies to prevent infinite loop

  return null;
}

function App() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isAuthenticated && <PlayerInitializer />}
        <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black text-gray-100 overflow-x-hidden">
          <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwgMjE1LCAxMDAsIDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30 pointer-events-none"></div>
          {isAuthenticated && !isLoading && <Header />}
          <main className="relative z-10">
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
