import { ReactNode, useEffect, useState } from 'react';
import { MobileMainMenu } from './mobile-main-menu';
import { MobileTabBar } from './mobile-tab-bar';

interface MobileLayoutProps {
  children: ReactNode;
  className?: string;
}

export function MobileLayout({ children, className = '' }: MobileLayoutProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // Tailwind md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  if (!isMobile) {
    // Return regular layout for desktop
    return (
      <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black ${className}`}>
      {/* Mobile Header/Menu */}
      <MobileMainMenu />
      
      {/* Main Content Area */}
      <main className="pt-16 pb-20 px-4 min-h-screen">
        <div className="max-w-lg mx-auto">
          {children}
        </div>
      </main>
      
      {/* Mobile Tab Bar */}
      <MobileTabBar />
    </div>
  );
}