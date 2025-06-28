import { useQuery } from "@tanstack/react-query";
import { useGameStore } from "@/lib/store";

export interface SubscriptionFeatures {
  canCreateCustomMovies: boolean;
  canAccessFullLibrary: boolean;
  canUseAllDirectorStyles: boolean;
  canUseAdvancedFeatures: boolean;
  canUseVoiceActing: boolean;
  canAccessPriorityAI: boolean;
}

export function useSubscription() {
  const { currentPlayer } = useGameStore();
  
  const { data: player } = useQuery({
    queryKey: ["/api/players", currentPlayer?.id],
    enabled: !!currentPlayer?.id,
  });

  const tier = (player as any)?.subscriptionTier || "free";
  const status = (player as any)?.subscriptionStatus || "inactive";

  const features: SubscriptionFeatures = {
    canCreateCustomMovies: tier === "director" || tier === "auteur",
    canAccessFullLibrary: tier === "director" || tier === "auteur",
    canUseAllDirectorStyles: tier === "director" || tier === "auteur",
    canUseAdvancedFeatures: tier === "auteur",
    canUseVoiceActing: tier === "auteur",
    canAccessPriorityAI: tier === "auteur",
  };

  const canAccess = (feature: keyof SubscriptionFeatures): boolean => {
    return features[feature];
  };

  const requiresUpgrade = (feature: keyof SubscriptionFeatures): boolean => {
    return !features[feature];
  };

  return {
    tier,
    status,
    features,
    canAccess,
    requiresUpgrade,
    isLoading: false,
  };
}