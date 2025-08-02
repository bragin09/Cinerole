import { Link, useLocation } from 'wouter';

export function MobileTabBar() {
  const [location] = useLocation();

  const tabs = [
    {
      href: '/',
      icon: '🏠',
      label: 'Home',
      activeIcon: '🏠'
    },
    {
      href: '/library',
      icon: '📚',
      label: 'Library',
      activeIcon: '📚'
    },
    {
      href: '/voice-scene',
      icon: '🎤',
      label: 'Voice',
      activeIcon: '🎤'
    },
    {
      href: '/comics',
      icon: '📖',
      label: 'Comics',
      activeIcon: '📖'
    },
    {
      href: '/custom-movie',
      icon: '🎬',
      label: 'Create',
      activeIcon: '🎬'
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 safe-area-pb">
      <div className="flex items-center justify-around px-2 py-2">
        {tabs.map((tab) => {
          const isActive = location === tab.href || 
            (tab.href !== '/' && location.startsWith(tab.href));

          return (
            <Link key={tab.href} href={tab.href}>
              <div className={`
                flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 min-w-[70px]
                ${isActive 
                  ? 'bg-yellow-500/20 border border-yellow-500/30' 
                  : 'hover:bg-gray-800/50'
                }
              `}>
                <div className={`
                  text-2xl mb-1 transition-transform duration-200
                  ${isActive ? 'scale-110' : 'scale-100'}
                `}>
                  {isActive ? tab.activeIcon : tab.icon}
                </div>
                <span className={`
                  text-xs font-medium transition-colors duration-200
                  ${isActive ? 'text-yellow-400' : 'text-gray-400'}
                `}>
                  {tab.label}
                </span>
                {isActive && (
                  <div className="w-1 h-1 bg-yellow-400 rounded-full mt-1" />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}