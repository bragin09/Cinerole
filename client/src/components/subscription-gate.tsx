import { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Crown, Zap, Star, Lock } from "lucide-react";
import { useSubscription } from "@/hooks/use-subscription";
import { useAdmin } from "@/hooks/useAdmin";

interface SubscriptionGateProps {
  feature: keyof import("@/hooks/use-subscription").SubscriptionFeatures;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradePrompt?: boolean;
}

const tierInfo = {
  free: { name: "Viewer", icon: Star, color: "bg-gray-500" },
  director: { name: "Director", icon: Crown, color: "bg-cinema-gold" },
  auteur: { name: "Auteur", icon: Zap, color: "bg-purple-500" }
};

export function SubscriptionGate({ 
  feature, 
  children, 
  fallback, 
  showUpgradePrompt = true 
}: SubscriptionGateProps) {
  const { canAccess, requiresUpgrade, tier } = useSubscription();
  const { isAdmin } = useAdmin();
  const [, setLocation] = useLocation();

  // Admin users always have access
  if (isAdmin || canAccess(feature)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgradePrompt) {
    return null;
  }

  const suggestedTier = feature === "canUseAdvancedFeatures" || 
                       feature === "canUseVoiceActing" || 
                       feature === "canAccessPriorityAI" ? "auteur" : "director";
  
  const TierIcon = tierInfo[suggestedTier].icon;

  return (
    <Card className="bg-gray-900 border-gray-700 text-center">
      <CardHeader>
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Lock className="w-6 h-6 text-gray-400" />
          <TierIcon className="w-6 h-6 text-cinema-gold" />
        </div>
        <CardTitle className="text-cinema-gold">Premium Feature</CardTitle>
        <CardDescription>
          This feature requires a {tierInfo[suggestedTier].name} subscription
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center">
          <Badge className={`${tierInfo[suggestedTier].color} text-white`}>
            {tierInfo[suggestedTier].name} Required
          </Badge>
        </div>
        
        <div className="text-sm text-gray-400">
          {feature === "canCreateCustomMovies" && "Create unlimited custom movies with AI-powered storytelling"}
          {feature === "canAccessFullLibrary" && "Access the complete library of 40+ cinematic experiences"}
          {feature === "canUseAllDirectorStyles" && "Unlock all director styles including Nolan, Tarantino, and more"}
          {feature === "canUseAdvancedFeatures" && "Advanced archetype progression and generational impact tracking"}
          {feature === "canUseVoiceActing" && "Immersive voice acting and cinematic audio experiences"}
          {feature === "canAccessPriorityAI" && "Priority AI generation for faster, more responsive storytelling"}
        </div>

        <Button 
          onClick={() => setLocation("/subscription")}
          className="w-full bg-cinema-gold hover:bg-cinema-gold/90 text-black"
        >
          Upgrade to {tierInfo[suggestedTier].name}
        </Button>
      </CardContent>
    </Card>
  );
}

// Component for inline feature restrictions (smaller prompt)
export function InlineUpgradePrompt({ 
  feature, 
  children 
}: { 
  feature: keyof import("@/hooks/use-subscription").SubscriptionFeatures;
  children: ReactNode;
}) {
  const { canAccess } = useSubscription();
  const { isAdmin } = useAdmin();
  const [, setLocation] = useLocation();

  // Admin users always have access
  if (isAdmin || canAccess(feature)) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <div className="opacity-50 pointer-events-none">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded">
        <Button
          size="sm"
          onClick={() => setLocation("/subscription")}
          className="bg-cinema-gold hover:bg-cinema-gold/90 text-black"
        >
          <Crown className="w-4 h-4 mr-2" />
          Upgrade
        </Button>
      </div>
    </div>
  );
}

// Hook for easy access checking in components
export function useFeatureGate(feature: keyof import("@/hooks/use-subscription").SubscriptionFeatures) {
  const { canAccess, tier, requiresUpgrade } = useSubscription();
  const { isAdmin } = useAdmin();
  
  return {
    canAccess: isAdmin || canAccess(feature),
    currentTier: isAdmin ? "admin" : tier,
    needsUpgrade: isAdmin ? false : requiresUpgrade(feature),
    Gate: ({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) => (
      <SubscriptionGate feature={feature} fallback={fallback}>
        {children}
      </SubscriptionGate>
    )
  };
}