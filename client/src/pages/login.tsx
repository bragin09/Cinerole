import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string; rememberMe: boolean }) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return await response.json();
    },
    onSuccess: (response: any) => {
      console.log("Login response:", response);
      toast({
        title: "Login Successful",
        description: "Welcome back! You now have admin access.",
      });
      // Store admin session
      const adminSession = {
        email: response.email,
        isAdmin: response.isAdmin,
        id: response.id,
        loginTime: new Date().toISOString()
      };
      console.log("Storing admin session:", adminSession);
      localStorage.setItem("adminSession", JSON.stringify(adminSession));
      // Force page reload to refresh admin state
      window.location.href = "/";
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({ email, password, rememberMe });
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-900 border-gray-800">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-3xl font-bold text-white">
            Login to your account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                placeholder="Enter your email"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 pr-10"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="border-gray-600 data-[state=checked]:bg-blue-600"
                />
                <Label htmlFor="remember" className="text-gray-400 text-sm">
                  Remember me
                </Label>
              </div>
              <button
                type="button"
                className="text-blue-400 hover:text-blue-300 text-sm"
                onClick={() => {
                  toast({
                    title: "Password Reset",
                    description: "Contact support for password reset assistance.",
                  });
                }}
              >
                Forgot Password?
              </button>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Logging in..." : "Login"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gray-900 px-2 text-gray-500">or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="bg-gray-800 border-gray-700 hover:bg-gray-700"
              onClick={() => toast({ title: "LinkedIn login coming soon" })}
            >
              <span className="text-blue-400">in</span>
            </Button>
            <Button
              variant="outline"
              className="bg-gray-800 border-gray-700 hover:bg-gray-700"
              onClick={() => toast({ title: "Google login coming soon" })}
            >
              <span className="text-red-400">G</span>
            </Button>
            <Button
              variant="outline"
              className="bg-gray-800 border-gray-700 hover:bg-gray-700"
              onClick={() => toast({ title: "Facebook login coming soon" })}
            >
              <span className="text-blue-400">f</span>
            </Button>
          </div>

          <div className="text-center">
            <span className="text-gray-400">Don't have an account? </span>
            <button
              onClick={() => setLocation("/signup")}
              className="text-blue-400 hover:text-blue-300"
            >
              Sign up here
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}