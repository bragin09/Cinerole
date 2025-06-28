import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/hooks/useAdmin";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Film, 
  BookOpen, 
  TrendingUp, 
  Shield, 
  Database,
  Settings,
  Activity
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AdminDashboard() {
  const { adminSession, isAdmin } = useAdmin();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin) {
      toast({
        title: "Access Denied",
        description: "Admin access required. Redirecting to login...",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation("/login");
      }, 1000);
    }
  }, [isAdmin, setLocation, toast]);

  // Fetch admin statistics
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const response = await fetch("/api/admin/stats", {
        headers: {
          'X-Admin-Session': JSON.stringify(adminSession)
        }
      });
      return response.json();
    },
    enabled: !!isAdmin && !!adminSession,
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-red-400" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-gray-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin w-8 h-8 border-4 border-cinema-gold border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-400">
                Welcome back, {adminSession?.email}
              </p>
            </div>
            <Badge variant="outline" className="bg-red-900/20 text-red-400 border-red-500/30 px-4 py-2">
              <Shield className="h-4 w-4 mr-2" />
              Administrator Access
            </Badge>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Total Movies
              </CardTitle>
              <Film className="h-4 w-4 text-cinema-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {stats?.totalMovies || 0}
              </div>
              <p className="text-xs text-gray-400">
                +4 free classics available
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Total Players
              </CardTitle>
              <Users className="h-4 w-4 text-cinema-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {stats?.totalPlayers || 0}
              </div>
              <p className="text-xs text-gray-400">
                Registered users
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Active Stories
              </CardTitle>
              <BookOpen className="h-4 w-4 text-cinema-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {stats?.totalStories || 0}
              </div>
              <p className="text-xs text-gray-400">
                Interactive narratives
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                System Status
              </CardTitle>
              <Activity className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">
                Operational
              </div>
              <p className="text-xs text-gray-400">
                All systems online
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Admin Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Settings className="h-5 w-5 mr-2 text-cinema-gold" />
                System Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                className="w-full bg-cinema-gold hover:bg-yellow-600 text-black"
                onClick={() => setLocation("/library")}
              >
                <Film className="h-4 w-4 mr-2" />
                Manage Movie Library
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-gray-700 text-white hover:bg-gray-800"
                onClick={() => setLocation("/custom-movie")}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Create Custom Movies
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-gray-700 text-white hover:bg-gray-800"
                onClick={() => setLocation("/credits")}
              >
                <Database className="h-4 w-4 mr-2" />
                Credits Management
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Shield className="h-5 w-5 mr-2 text-cinema-gold" />
                Admin Privileges
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-800 p-4 rounded-lg">
                <h3 className="text-white font-semibold mb-2">Full Access Granted</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Access to all premium movies</li>
                  <li>• Unlimited credits for testing</li>
                  <li>• Create custom movies without restrictions</li>
                  <li>• View system statistics and user data</li>
                  <li>• Access to all narrative engine features</li>
                </ul>
              </div>
              <div className="bg-green-900/20 border border-green-500/30 p-4 rounded-lg">
                <p className="text-green-400 text-sm">
                  ✅ Administrator privileges are active for your session
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Navigation */}
        <div className="mt-8">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Quick Navigation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button 
                  variant="ghost" 
                  className="text-cinema-gold hover:bg-cinema-gold/20 h-auto py-4 flex-col"
                  onClick={() => setLocation("/")}
                >
                  <Film className="h-6 w-6 mb-2" />
                  Home
                </Button>
                <Button 
                  variant="ghost" 
                  className="text-cinema-gold hover:bg-cinema-gold/20 h-auto py-4 flex-col"
                  onClick={() => setLocation("/library")}
                >
                  <BookOpen className="h-6 w-6 mb-2" />
                  Library
                </Button>
                <Button 
                  variant="ghost" 
                  className="text-cinema-gold hover:bg-cinema-gold/20 h-auto py-4 flex-col"
                  onClick={() => setLocation("/api-integration")}
                >
                  <Database className="h-6 w-6 mb-2" />
                  API Integration
                </Button>
                <Button 
                  variant="ghost" 
                  className="text-cinema-gold hover:bg-cinema-gold/20 h-auto py-4 flex-col"
                  onClick={() => setLocation("/mood-demo")}
                >
                  <Activity className="h-6 w-6 mb-2" />
                  Demos
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}