import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ResponsiveLayout } from "@/components/responsive-layout";
import { useGameStore } from "@/lib/store";
import { apiRequest } from "@/lib/queryClient";
import Home from "@/pages/home";
import MobileHome from "@/pages/mobile-home";
import EnhancedLibrary from "@/pages/enhanced-library-new";
import ComicGenerator from "@/pages/comic-generator";
import SoundtracksPage from "@/pages/soundtracks";
import StoryPage from "@/pages/story-clean";
import ApiIntegration from "@/pages/api-integration";
import EnhancedNarrativeEngine from "@/pages/enhanced-narrative-engine";
import CustomMovie from "@/pages/custom-movie";
import MoodDemo from "@/pages/mood-demo";

import SubscriptionRedirect from "@/pages/subscription-redirect";
import CreditsPage from "@/pages/credits";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import AdminDashboard from "@/pages/admin-dashboard";
import VoiceScene from "@/pages/voice-scene";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <ResponsiveLayout mobileContent={<MobileHome />}>
          <EnhancedNarrativeEngine />
        </ResponsiveLayout>
      </Route>
      <Route path="/home">
        <ResponsiveLayout mobileContent={<MobileHome />}>
          <Home />
        </ResponsiveLayout>
      </Route>
      <Route path="/library">
        <ResponsiveLayout>
          <EnhancedLibrary />
        </ResponsiveLayout>
      </Route>
      <Route path="/story">
        <ResponsiveLayout>
          <StoryPage />
        </ResponsiveLayout>
      </Route>
      <Route path="/story/:id">
        <ResponsiveLayout>
          <StoryPage />
        </ResponsiveLayout>
      </Route>
      <Route path="/stories">
        <ResponsiveLayout>
          <StoryPage />
        </ResponsiveLayout>
      </Route>
      <Route path="/stories/:id">
        <ResponsiveLayout>
          <StoryPage />
        </ResponsiveLayout>
      </Route>
      <Route path="/custom-movie">
        <ResponsiveLayout>
          <CustomMovie />
        </ResponsiveLayout>
      </Route>
      <Route path="/mood-demo">
        <ResponsiveLayout>
          <MoodDemo />
        </ResponsiveLayout>
      </Route>
      <Route path="/subscription">
        <ResponsiveLayout>
          <SubscriptionRedirect />
        </ResponsiveLayout>
      </Route>
      <Route path="/credits">
        <ResponsiveLayout>
          <CreditsPage />
        </ResponsiveLayout>
      </Route>
      <Route path="/login">
        <ResponsiveLayout>
          <Login />
        </ResponsiveLayout>
      </Route>
      <Route path="/signup">
        <ResponsiveLayout>
          <Signup />
        </ResponsiveLayout>
      </Route>
      <Route path="/admin">
        <ResponsiveLayout>
          <AdminDashboard />
        </ResponsiveLayout>
      </Route>
      <Route path="/voice-scene">
        <ResponsiveLayout>
          <VoiceScene />
        </ResponsiveLayout>
      </Route>
      <Route path="/api-integration">
        <ResponsiveLayout>
          <ApiIntegration />
        </ResponsiveLayout>
      </Route>
      <Route path="/comics">
        <ResponsiveLayout>
          <ComicGenerator />
        </ResponsiveLayout>
      </Route>
      <Route path="/soundtracks">
        <ResponsiveLayout>
          <SoundtracksPage />
        </ResponsiveLayout>
      </Route>
      <Route>
        <ResponsiveLayout>
          <NotFound />
        </ResponsiveLayout>
      </Route>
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
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PlayerInitializer />
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
