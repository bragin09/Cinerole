import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Elements, useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useGameStore } from "@/lib/store";
import { Crown, Star, Zap, Check, X } from "lucide-react";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  icon: any;
  popular?: boolean;
}

const subscriptionTiers: SubscriptionTier[] = [
  {
    id: "free",
    name: "Viewer",
    price: 0,
    description: "Perfect for exploring cinematic storytelling",
    features: [
      "4 Beloved American Classics (Shawshank, Forrest Gump, Back to the Future, Titanic)",
      "Basic emotional tracking",
      "Standard story scenes (5-6 per story)",
      "Community director style"
    ],
    icon: Star
  },
  {
    id: "director",
    name: "Director",
    price: 9.99,
    description: "Unlock the full creative experience",
    features: [
      "Access to full movie library (40+ titles)",
      "All 6 director styles (Nolan, Tarantino, Malick, etc.)",
      "Extended narratives (8-12 scenes)",
      "Custom movie creation with AI",
      "Advanced emotional intelligence system",
      "Forge Your Own Path custom choices"
    ],
    icon: Crown,
    popular: true
  },
  {
    id: "auteur",
    name: "Auteur",
    price: 19.99,
    description: "The ultimate cinematic legend experience",
    features: [
      "Everything in Director tier",
      "Priority AI generation (faster response times)",
      "Exclusive unreleased movies",
      "Advanced archetype progression tracking",
      "Generational impact system",
      "Voice acting and cinematic audio",
      "Early access to new features"
    ],
    icon: Zap
  }
];

function SubscriptionCheckout({ tier, playerId, email, onSuccess }: {
  tier: string;
  playerId: number;
  email: string;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) return;

    setIsLoading(true);
    
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/subscription?success=true",
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Subscription Activated!",
          description: "Welcome to your new cinematic journey.",
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading} 
        className="w-full bg-cinema-gold hover:bg-cinema-gold/90 text-black"
      >
        {isLoading ? "Processing..." : `Subscribe to ${tier}`}
      </Button>
    </form>
  );
}

export default function SubscriptionPage() {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentPlayer } = useGameStore();

  const playerId = currentPlayer?.id || null;

  // Fetch current subscription status
  const { data: subscriptionStatus } = useQuery({
    queryKey: ["/api/subscription-status", playerId],
    enabled: !!playerId,
  });

  // Create subscription mutation
  const createSubscription = useMutation({
    mutationFn: async ({ tier, email }: { tier: string; email: string }) => {
      const response = await apiRequest("POST", "/api/create-subscription", {
        playerId,
        email,
        tier
      });
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Subscription creation successful:", data);
      setClientSecret(data.clientSecret);
    },
    onError: (error: any) => {
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    }
  });

  // Cancel subscription mutation
  const cancelSubscription = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/cancel-subscription", {
        playerId
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Canceled",
        description: "Your subscription will end at the current billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription-status"] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Error",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    }
  });

  const handleTierSelect = async (tier: string) => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address first.",
        variant: "destructive",
      });
      return;
    }

    if (!playerId) {
      toast({
        title: "Player Required",
        description: "Please create a player profile first by visiting the library.",
        variant: "destructive",
      });
      return;
    }

    if (tier === "free") {
      // Handle free tier selection
      toast({
        title: "Free Tier Selected",
        description: "You're all set with the Viewer experience!",
      });
      return;
    }

    setSelectedTier(tier);
    createSubscription.mutate({ tier, email });
  };

  const handleSubscriptionSuccess = () => {
    setSelectedTier(null);
    setClientSecret("");
    queryClient.invalidateQueries({ queryKey: ["/api/subscription-status"] });
  };

  const currentTier = subscriptionStatus?.subscriptionTier || "free";
  const isActive = subscriptionStatus?.subscriptionStatus === "active";

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-cinema-gold mb-4">
            Choose Your Cinematic Journey
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Unlock the full power of CineRole's bleeding-edge narrative engine
          </p>
        </div>

        {/* Current Status */}
        {subscriptionStatus && (
          <Card className="mb-8 bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="text-cinema-gold">Current Subscription</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Badge 
                    variant={isActive ? "default" : "secondary"}
                    className="mb-2"
                  >
                    {currentTier.toUpperCase()} - {subscriptionStatus.subscriptionStatus}
                  </Badge>
                  {subscriptionStatus.subscriptionEndDate && (
                    <p className="text-sm text-gray-400">
                      {isActive ? "Renews" : "Expires"} on{" "}
                      {new Date(subscriptionStatus.subscriptionEndDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {currentTier !== "free" && isActive && (
                  <Button
                    variant="outline"
                    onClick={() => cancelSubscription.mutate()}
                    disabled={cancelSubscription.isPending}
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    {cancelSubscription.isPending ? "Canceling..." : "Cancel Subscription"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Email Input */}
        <Card className="mb-8 bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle>Subscription Details</CardTitle>
            <CardDescription>Enter your email for subscription management</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="bg-gray-800 border-gray-600 text-white"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Subscription Tiers */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {subscriptionTiers.map((tier) => {
            const Icon = tier.icon;
            const isCurrentTier = currentTier === tier.id;
            
            return (
              <Card 
                key={tier.id} 
                className={`relative bg-gray-900 border-gray-700 hover:border-cinema-gold transition-colors ${
                  tier.popular ? "ring-2 ring-cinema-gold" : ""
                } ${isCurrentTier ? "bg-gray-800 border-cinema-gold" : ""}`}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-cinema-gold text-black">
                    Most Popular
                  </Badge>
                )}
                
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <Icon className="w-6 h-6 text-cinema-gold" />
                    <CardTitle className="text-cinema-gold">{tier.name}</CardTitle>
                    {isCurrentTier && <Check className="w-5 h-5 text-green-500" />}
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-bold text-white">
                      ${tier.price}
                    </span>
                    {tier.price > 0 && (
                      <span className="text-gray-400">/month</span>
                    )}
                  </div>
                  <CardDescription>{tier.description}</CardDescription>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Check className="w-4 h-4 text-cinema-gold mt-1 flex-shrink-0" />
                        <span className="text-sm text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button
                    className={`w-full ${
                      tier.id === "free" 
                        ? "bg-gray-700 hover:bg-gray-600" 
                        : "bg-cinema-gold hover:bg-cinema-gold/90 text-black"
                    }`}
                    onClick={() => handleTierSelect(tier.id)}
                    disabled={isCurrentTier || createSubscription.isPending}
                  >
                    {isCurrentTier 
                      ? "Current Plan" 
                      : tier.id === "free" 
                        ? "Select Free Tier" 
                        : `Upgrade to ${tier.name}`
                    }
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-800 p-4 rounded mb-4 text-sm">
            <p>Debug: clientSecret = {clientSecret || 'null'}</p>
            <p>Debug: selectedTier = {selectedTier || 'null'}</p>
            <p>Debug: playerId = {playerId || 'null'}</p>
            <p>Debug: email = {email || 'null'}</p>
          </div>
        )}

        {/* Checkout Form */}
        {clientSecret && selectedTier && (
          <Card className="max-w-md mx-auto bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="text-cinema-gold">Complete Your Subscription</CardTitle>
              <CardDescription>
                Subscribing to {subscriptionTiers.find(t => t.id === selectedTier)?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <SubscriptionCheckout 
                  tier={selectedTier} 
                  playerId={playerId!} 
                  email={email}
                  onSuccess={handleSubscriptionSuccess}
                />
              </Elements>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}