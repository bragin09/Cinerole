import { useQuery } from "@tanstack/react-query";
import { useGameStore } from "@/lib/store";

export interface SubscriptionFeatures {
  canCreateCustomMovies: boolean;
  canAccessFullLibrary: boolean;
  canUseAllDirectorStyles: boolean;
  canUseAdvancedFeatures: boolean;
  canUseVoiceActing: boolean;
  canAccessPriorityAI: boolean;
  maxStoryScenesCount: number;
  availableDirectorStyles: string[];
}

export function useSubscription() {
  const { currentPlayer } = useGameStore();

  const { data: subscriptionStatus, isLoading } = useQuery({
    queryKey: ["/api/subscription-status", currentPlayer?.id],
    enabled: !!currentPlayer?.id,
  });

  const tier = subscriptionStatus?.subscriptionTier || "free";
  const isActive = subscriptionStatus?.subscriptionStatus === "active" || tier === "free";

  const features: SubscriptionFeatures = {
    canCreateCustomMovies: tier !== "free",
    canAccessFullLibrary: tier !== "free", 
    canUseAllDirectorStyles: tier !== "free",
    canUseAdvancedFeatures: tier === "auteur",
    canUseVoiceActing: tier === "auteur",
    canAccessPriorityAI: tier === "auteur",
    maxStoryScenesCount: tier === "free" ? 6 : tier === "director" ? 10 : 15,
    availableDirectorStyles: tier === "free" 
      ? ["community"] 
      : tier === "director"
        ? ["nolan", "tarantino", "malick", "kubrick", "scorsese", "wright"]
        : ["nolan", "tarantino", "malick", "kubrick", "scorsese", "wright", "premium"]
  };

  return {
    tier,
    isActive,
    isLoading,
    features,
    subscriptionStatus,
    canAccess: (feature: keyof SubscriptionFeatures) => isActive && features[feature],
    requiresUpgrade: (feature: keyof SubscriptionFeatures) => !features[feature]
  };
}

// Hook for checking specific feature access
export function useFeatureAccess(feature: keyof SubscriptionFeatures) {
  const { canAccess, requiresUpgrade, tier } = useSubscription();
  
  return {
    hasAccess: canAccess(feature),
    requiresUpgrade: requiresUpgrade(feature),
    currentTier: tier,
    suggestedTier: feature === "canUseAdvancedFeatures" || feature === "canUseVoiceActing" || feature === "canAccessPriorityAI" ? "auteur" : "director"
  };
}