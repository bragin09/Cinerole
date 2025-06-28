import { useState, useEffect } from "react";

interface AdminSession {
  email: string;
  isAdmin: boolean;
  id: number;
  loginTime: string;
}

export function useAdmin() {
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for admin session in localStorage
    try {
      const storedSession = localStorage.getItem("adminSession");
      if (storedSession) {
        const session = JSON.parse(storedSession);
        // Check if session is still valid (e.g., within 24 hours)
        const loginTime = new Date(session.loginTime);
        const now = new Date();
        const hoursSinceLogin = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceLogin < 24 && session.isAdmin) {
          setAdminSession(session);
        } else {
          // Session expired
          localStorage.removeItem("adminSession");
        }
      }
    } catch (error) {
      console.error("Error parsing admin session:", error);
      localStorage.removeItem("adminSession");
    }
    setIsLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem("adminSession");
    setAdminSession(null);
  };

  const updateSession = (session: AdminSession) => {
    setAdminSession(session);
    localStorage.setItem("adminSession", JSON.stringify(session));
  };

  return {
    adminSession,
    isAdmin: !!adminSession?.isAdmin,
    isLoading,
    logout,
    updateSession,
  };
}