import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Film, Lock, User } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();
  const [credentials, setCredentials] = useState({
    username: "",
    password: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Test credentials
    const testUser = "admin";
    const testPassword = "test123";

    try {
      if (credentials.username === testUser && credentials.password === testPassword) {
        // Use auth hook to set login state
        const userData = {
          username: testUser,
          role: "admin",
          fullAccess: true
        };
        
        login(userData);

        toast({
          title: "Login Successful",
          description: "Welcome to CineRole! You now have full access.",
        });

        // Small delay to ensure state update, then redirect
        setTimeout(() => {
          setLocation("/");
        }, 100);
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid username or password. Try admin/test123",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Error",
        description: "An error occurred during login.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-slate-800/50 border-cinema-gold/30">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-cinema-gold rounded-full">
              <Film className="w-8 h-8 text-black" />
            </div>
          </div>
          <CardTitle className="text-2xl text-cinema-gold font-['Playfair_Display']">
            CineRole Login
          </CardTitle>
          <CardDescription className="text-gray-300">
            Enter your credentials to access the cinematic narrative engine
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-white">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={credentials.username}
                  onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                  className="pl-10 bg-slate-700 border-gray-600 text-white placeholder:text-gray-400"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="pl-10 bg-slate-700 border-gray-600 text-white placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-cinema-gold hover:bg-yellow-600 text-black font-semibold"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-4 h-4 border-2 border-black border-t-transparent rounded-full"></div>
                  Logging in...
                </div>
              ) : (
                "Login"
              )}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-slate-700/50 rounded-lg">
            <h4 className="text-white font-semibold mb-2">Test Credentials:</h4>
            <div className="space-y-1 text-sm text-gray-300">
              <div><strong>Username:</strong> admin</div>
              <div><strong>Password:</strong> test123</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}