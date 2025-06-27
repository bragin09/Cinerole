import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Coins, Plus, History, Star, Gift, 
  Film, Palette, Zap, Crown, 
  Calendar, Trophy, Users, TrendingUp 
} from "lucide-react";
import { CreditsDisplay } from "@/components/credits-display";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function CreditsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Get current player from localStorage or state
  const playerId = JSON.parse(localStorage.getItem('currentPlayer') || '{}').id || 1;

  const { data: player } = useQuery({
    queryKey: ['/api/players', playerId],
  });

  const { data: transactions } = useQuery({
    queryKey: ['/api/players', playerId, 'credits', 'transactions'],
  });

  const purchaseCredits = useMutation({
    mutationFn: async ({ amount, type }: { amount: number; type: string }) => {
      return apiRequest('POST', `/api/players/${playerId}/credits/purchase`, { amount, type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/players', playerId, 'credits'] });
      toast({
        title: "Credits Added!",
        description: "Your credits have been successfully added to your account.",
      });
    },
  });

  const creditPricing = [
    {
      name: "Starter Pack",
      credits: 250,
      price: "$4.99",
      bonus: "Best for casual exploration",
      popular: false,
      features: ["~10 premium movies", "5+ custom choices", "2-3 director styles"]
    },
    {
      name: "Creator Pack", 
      credits: 600,
      price: "$9.99",
      bonus: "Most popular choice",
      popular: true,
      features: ["~24 premium movies", "12+ custom choices", "All director styles", "Voice acting sessions"]
    },
    {
      name: "Legend Pack",
      credits: 1500,
      price: "$19.99", 
      bonus: "Ultimate creative freedom",
      popular: false,
      features: ["~60 premium movies", "30+ custom choices", "All premium features", "Priority AI generation"]
    },
  ];

  const creditUsage = [
    { feature: "Premium Movie Access", cost: 25, icon: Film, description: "Unlock any movie in our premium library" },
    { feature: "Director Style Selection", cost: 10, icon: Palette, description: "Experience Nolan, Tarantino, Kubrick styles" },
    { feature: "Custom Choice Creation", cost: 5, icon: Zap, description: "Forge your own path with AI assistance" },
    { feature: "Voice Acting & Audio", cost: 20, icon: Crown, description: "Full cinematic audio experience" },
  ];

  const freeCredits = [
    { method: "Daily Login", amount: 2, frequency: "Daily", icon: Calendar },
    { method: "Story Completion", amount: 5, frequency: "Per story", icon: Trophy },
    { method: "Community Reviews", amount: 3, frequency: "Per helpful review", icon: Users },
    { method: "Referral Bonus", amount: 50, frequency: "Per new user", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black page-transition">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-cinematic text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold via-yellow-300 to-cinema-gold mb-6 tracking-wider">
            CineRole Credits
          </h1>
          <p className="text-xl text-gray-300 mb-4">The flexible way to experience cinematic storytelling</p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Pay only for what you use. No monthly commitments, just pure creative freedom.
          </p>
        </div>

        {/* Current Credits Display */}
        <div className="flex justify-center mb-12">
          <div className="w-full max-w-md">
            <CreditsDisplay playerId={playerId} />
          </div>
        </div>

        {/* Credit Packages */}
        <section className="mb-16">
          <h2 className="text-3xl font-cinematic text-cinema-gold text-center mb-8">Credit Packages</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {creditPricing.map((pkg) => (
              <Card key={pkg.name} className={`relative transition-all duration-300 hover:scale-105 ${
                pkg.popular 
                  ? 'border-cinema-gold/70 bg-gradient-to-br from-cinema-gold/10 to-yellow-500/5 shadow-2xl shadow-cinema-gold/20' 
                  : 'border-gray-600/30 bg-cinema-charcoal/50'
              }`}>
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-cinema-gold text-cinema-black font-medium px-4 py-1">
                      <Star className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pt-8">
                  <CardTitle className="text-xl text-gray-100">{pkg.name}</CardTitle>
                  <div className="text-4xl font-bold text-cinema-gold">{pkg.credits}</div>
                  <div className="text-sm text-gray-400">Credits</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-100">{pkg.price}</div>
                    <div className="text-sm text-cinema-gold">{pkg.bonus}</div>
                  </div>
                  
                  <Separator className="bg-gray-600/30" />
                  
                  <ul className="space-y-2 text-sm text-gray-300">
                    {pkg.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-cinema-gold rounded-full mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className={`w-full ${
                      pkg.popular 
                        ? 'bg-cinema-gold text-cinema-black hover:bg-yellow-400' 
                        : 'bg-cinema-charcoal text-cinema-gold border border-cinema-gold/30 hover:bg-cinema-gold/10'
                    } transition-all duration-300`}
                    onClick={() => purchaseCredits.mutate({ amount: pkg.credits, type: 'purchase' })}
                    disabled={purchaseCredits.isPending}
                  >
                    {purchaseCredits.isPending ? "Processing..." : "Get Credits"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* How Credits Work */}
        <section className="mb-16">
          <h2 className="text-3xl font-cinematic text-cinema-gold text-center mb-8">How Credits Work</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {creditUsage.map((item) => (
              <Card key={item.feature} className="bg-cinema-charcoal/30 border-gray-600/30 hover:border-cinema-gold/30 transition-colors">
                <CardContent className="p-4 text-center">
                  <item.icon className="h-8 w-8 text-cinema-gold mx-auto mb-3" />
                  <h3 className="font-medium text-gray-100 mb-2">{item.feature}</h3>
                  <div className="text-2xl font-bold text-cinema-gold mb-2">{item.cost} Credits</div>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Free Credits */}
        <section className="mb-16">
          <h2 className="text-3xl font-cinematic text-cinema-gold text-center mb-8">Earn Free Credits</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {freeCredits.map((method) => (
              <Card key={method.method} className="bg-green-900/20 border-green-500/30">
                <CardContent className="p-4 text-center">
                  <method.icon className="h-8 w-8 text-green-400 mx-auto mb-3" />
                  <h3 className="font-medium text-gray-100 mb-2">{method.method}</h3>
                  <div className="text-xl font-bold text-green-400 mb-1">+{method.amount} Credits</div>
                  <p className="text-xs text-gray-400">{method.frequency}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Free Plan Benefits */}
        <section className="mb-16">
          <Card className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-cinema-gold flex items-center justify-center">
                <Gift className="h-6 w-6 mr-2" />
                Free Explorer Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div>
                  <div className="text-3xl font-bold text-blue-400">100</div>
                  <div className="text-sm text-gray-300">Monthly Credits</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-400">4</div>
                  <div className="text-sm text-gray-300">Classic Movies</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-400">10</div>
                  <div className="text-sm text-gray-300">Scenes Per Story</div>
                </div>
              </div>
              <p className="text-gray-300 mb-4">Experience beloved classics completely free with up to 10 scenes per movie!</p>
              <Link href="/library">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Explore Free Movies
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Transaction History */}
        {transactions && transactions.length > 0 && (
          <section>
            <h2 className="text-3xl font-cinematic text-cinema-gold text-center mb-8">Recent Activity</h2>
            <Card className="bg-cinema-charcoal/30 border-gray-600/30">
              <CardContent className="p-0">
                <div className="max-h-64 overflow-y-auto">
                  {transactions.slice(0, 10).map((transaction: any) => (
                    <div key={transaction.id} className="flex justify-between items-center p-4 border-b border-gray-600/20 last:border-b-0">
                      <div>
                        <div className="text-gray-100 font-medium">{transaction.description}</div>
                        <div className="text-gray-400 text-sm">
                          {new Date(transaction.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                      <div className={`text-lg font-bold ${
                        transaction.amount > 0 ? "text-green-400" : "text-red-400"
                      }`}>
                        {transaction.amount > 0 ? "+" : ""}{transaction.amount}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}