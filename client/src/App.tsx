import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/header";
import Home from "@/pages/home";
import Library from "@/pages/library";
import StoryPage from "@/pages/story";
import ApiIntegration from "@/pages/api-integration";
import NarrativeEngine from "@/pages/narrative-engine";
import CustomMovie from "@/pages/custom-movie";
import MoodDemo from "@/pages/mood-demo";
import AudioDemo from "@/pages/audio-demo";
import SubscriptionPage from "@/pages/subscription";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={NarrativeEngine} />
      <Route path="/home" component={Home} />
      <Route path="/library" component={Library} />
      <Route path="/story" component={StoryPage} />
      <Route path="/story/:id" component={StoryPage} />
      <Route path="/stories" component={StoryPage} />
      <Route path="/stories/:id" component={StoryPage} />
      <Route path="/custom-movie" component={CustomMovie} />
      <Route path="/mood-demo" component={MoodDemo} />
      <Route path="/audio-demo" component={AudioDemo} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/api-integration" component={ApiIntegration} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-cinema-black text-gray-100">
          <Header />
          <main>
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
