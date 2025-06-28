import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, Plus, History, Star, Gift, Crown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAdmin } from "@/hooks/useAdmin";

interface CreditsDisplayProps {
  playerId: number;
  compact?: boolean;
}

export function CreditsDisplay({ playerId, compact = false }: CreditsDisplayProps) {
  const [showHistory, setShowHistory] = useState(false);
  const { isAdmin } = useAdmin();

  const { data: creditsData } = useQuery({
    queryKey: ['/api/players', playerId, 'credits'],
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: !isAdmin, // Don't fetch credits for admin
  });

  const { data: transactions } = useQuery({
    queryKey: ['/api/players', playerId, 'credits', 'transactions'],
    enabled: showHistory && !isAdmin,
  });

  const credits = isAdmin ? "∞" : (creditsData?.credits || 0);

  if (compact) {
    return (
      <div className="flex items-center space-x-2 bg-cinema-charcoal/30 backdrop-blur-sm rounded-lg px-3 py-2 border border-cinema-gold/20">
        {isAdmin ? (
          <Crown className="h-4 w-4 text-cinema-gold" />
        ) : (
          <Coins className="h-4 w-4 text-cinema-gold" />
        )}
        <span className="text-cinema-gold font-medium">{credits}</span>
        <span className="text-gray-400 text-sm">{isAdmin ? "Admin" : "Credits"}</span>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <Card className="bg-gradient-to-br from-red-900/30 to-red-800/30 backdrop-blur-md border-cinema-gold/30 shadow-xl">
        <CardHeader className="text-center pb-3">
          <CardTitle className="flex items-center justify-center space-x-2 text-cinema-gold">
            <Crown className="h-5 w-5" />
            <span>Admin Access</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-4xl font-bold text-cinema-gold mb-2">∞</div>
            <Badge variant="secondary" className="bg-red-500/20 text-red-400 border-red-500/30">
              Unlimited Access
            </Badge>
          </div>
          
          <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-lg">
            <h4 className="text-red-400 font-semibold mb-2 flex items-center">
              <Crown className="h-4 w-4 mr-2" />
              Admin Privileges
            </h4>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• Unlimited credits for all features</li>
              <li>• Access to all premium movies</li>
              <li>• Full director style library</li>
              <li>• Advanced AI features</li>
              <li>• Custom movie creation</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-cinema-charcoal/95 to-slate-900/95 backdrop-blur-md border-cinema-gold/30 shadow-xl">
      <CardHeader className="text-center pb-3">
        <CardTitle className="flex items-center justify-center space-x-2 text-cinema-gold">
          <Coins className="h-5 w-5" />
          <span>CineRole Credits</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-4xl font-bold text-cinema-gold mb-2">{credits}</div>
          <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold border-cinema-gold/30">
            Available Credits
          </Badge>
        </div>
        
        <div className="flex space-x-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex-1 bg-cinema-gold text-cinema-black hover:bg-yellow-400 transition-all duration-300">
                <Plus className="h-4 w-4 mr-2" />
                Get Credits
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-cinema-charcoal border-cinema-gold/30">
              <DialogHeader>
                <DialogTitle className="text-cinema-gold">Purchase Credits</DialogTitle>
              </DialogHeader>
              <CreditPurchaseOptions playerId={playerId} />
            </DialogContent>
          </Dialog>
          
          <Button 
            variant="outline" 
            onClick={() => setShowHistory(true)}
            className="border-cinema-gold/30 text-cinema-gold hover:bg-cinema-gold/10"
          >
            <History className="h-4 w-4" />
          </Button>
        </div>

        {showHistory && transactions && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-medium text-gray-300">Recent Transactions</h4>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {transactions.slice(0, 5).map((transaction: any) => (
                <div key={transaction.id} className="flex justify-between text-xs text-gray-400 bg-cinema-black/30 rounded px-2 py-1">
                  <span>{transaction.description}</span>
                  <span className={transaction.amount > 0 ? "text-green-400" : "text-red-400"}>
                    {transaction.amount > 0 ? "+" : ""}{transaction.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreditPurchaseOptions({ playerId }: { playerId: number }) {
  const packages = [
    {
      name: "Starter Pack",
      credits: 250,
      price: "$4.99",
      bonus: "2.5x Value",
      popular: false,
    },
    {
      name: "Creator Pack", 
      credits: 600,
      price: "$9.99",
      bonus: "6x Value",
      popular: true,
    },
    {
      name: "Legend Pack",
      credits: 1500,
      price: "$19.99", 
      bonus: "15x Value",
      popular: false,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="text-center mb-4">
        <p className="text-gray-300 text-sm">Choose your credit package:</p>
      </div>
      
      {packages.map((pkg) => (
        <Card key={pkg.name} className={`cursor-pointer transition-all hover:scale-105 ${
          pkg.popular ? 'border-cinema-gold/50 bg-cinema-gold/5' : 'border-gray-600/30'
        }`}>
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-gray-100">{pkg.name}</h4>
                  {pkg.popular && (
                    <Badge className="bg-cinema-gold text-cinema-black text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
                <p className="text-cinema-gold font-bold">{pkg.credits} Credits</p>
                <p className="text-gray-400 text-xs">{pkg.bonus}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-gray-100">{pkg.price}</p>
                <Button 
                  size="sm" 
                  className="mt-1 bg-cinema-gold text-cinema-black hover:bg-yellow-400"
                >
                  Purchase
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      
      <div className="text-center pt-2">
        <p className="text-gray-400 text-xs">
          <Gift className="h-3 w-3 inline mr-1" />
          Earn free credits daily! Login for 2 credits per day.
        </p>
      </div>
    </div>
  );
}