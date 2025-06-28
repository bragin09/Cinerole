import { useQuery } from "@tanstack/react-query";
import { useGameStore } from "@/lib/store";
import { useAdmin } from "@/hooks/useAdmin";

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
  const { isAdmin } = useAdmin();
  
  const { data: player } = useQuery({
    queryKey: ["/api/players", currentPlayer?.id],
    enabled: !!currentPlayer?.id,
  });

  const tier = (player as any)?.subscriptionTier || "free";
  const status = (player as any)?.subscriptionStatus || "inactive";

  // Admins get full access to all premium features
  const features: SubscriptionFeatures = {
    canCreateCustomMovies: isAdmin || tier === "director" || tier === "auteur",
    canAccessFullLibrary: isAdmin || tier === "director" || tier === "auteur",
    canUseAllDirectorStyles: isAdmin || tier === "director" || tier === "auteur",
    canUseAdvancedFeatures: isAdmin || tier === "auteur",
    canUseVoiceActing: isAdmin || tier === "auteur",
    canAccessPriorityAI: isAdmin || tier === "auteur",
  };

  const canAccess = (feature: keyof SubscriptionFeatures): boolean => {
    // Admins can access everything
    if (isAdmin) return true;
    return features[feature];
  };

  const requiresUpgrade = (feature: keyof SubscriptionFeatures): boolean => {
    // Admins never need upgrades
    if (isAdmin) return false;
    return !features[feature];
  };

  return {
    tier: isAdmin ? "admin" : tier,
    status: isAdmin ? "active" : status,
    features,
    canAccess,
    requiresUpgrade,
    isLoading: false,
  };
}