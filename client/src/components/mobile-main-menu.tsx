import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useGameStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';

interface Player {
  id: number;
  name: string;
  initials: string;
  credits: number;
  subscriptionTier: string;
}

export function MobileMainMenu() {
  const [location] = useLocation();
  const { currentPlayer } = useGameStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Fetch current player data
  const { data: players } = useQuery<Player[]>({
    queryKey: ['/api/players'],
  });

  // Check admin status from session
  const { data: adminStatus } = useQuery<{ isAdmin: boolean }>({
    queryKey: ['/api/auth/check'],
  });

  const player = players?.find(p => p.id === currentPlayer?.id) || currentPlayer;
  const isAdmin = adminStatus?.isAdmin || false;

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const menuItems = [
    {
      href: '/',
      icon: '🏠',
      label: 'Home',
      description: 'Featured stories & quick start'
    },
    {
      href: '/library',
      icon: '📚',
      label: 'Movie Library',
      description: 'Browse all characters'
    },
    {
      href: '/voice-scene',
      icon: '🎤',
      label: 'Voice Chat',
      description: 'Talk with characters'
    },
    {
      href: '/custom-movie',
      icon: '🎬',
      label: 'Create Story',
      description: 'Build your own adventure'
    },
    {
      href: '/comics',
      icon: '📖',
      label: 'Comic Chronicles',
      description: 'Generate personalized comics'
    },
    {
      href: '/soundtracks',
      icon: '🎵',
      label: 'Soundtracks',
      description: 'AI-generated cinematic music'
    }
  ];

  const profileItems = [
    {
      href: '/subscription',
      icon: '💳',
      label: 'Credits & Plans',
      description: 'Manage subscription'
    },
    {
      href: '/admin',
      icon: '👑',
      label: 'Admin Dashboard',
      description: 'System management',
      adminOnly: true
    }
  ];

  return (
    <>
      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold text-sm">C</span>
              </div>
              <span className="text-white font-bold text-lg">CineRole</span>
            </div>
          </Link>

          {/* Credits & Profile */}
          <div className="flex items-center space-x-3">
            {/* Credits Display */}
            {player && (
              <div className="flex items-center space-x-1 bg-gray-800 rounded-full px-3 py-1">
                <span className="text-yellow-400">⚡</span>
                <span className="text-white text-sm font-medium">
                  {isAdmin ? '∞' : player.credits || 0}
                </span>
              </div>
            )}

            {/* Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-white hover:bg-gray-700 transition-colors"
              aria-label="Open menu"
            >
              <svg
                className={`w-5 h-5 transition-transform ${isMenuOpen ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Panel */}
      <div className={`
        fixed top-0 right-0 h-full w-80 bg-gray-900 z-50 transform transition-transform duration-300 ease-in-out
        ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="p-6 pt-20">
          {/* User Profile Section */}
          {player && (
            <div className="mb-8 p-4 bg-gray-800 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {player.initials || player.name.substring(0, 2).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="text-white font-medium">
                    {player.name || 'Player'}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {player.isAdmin ? (
                      <span className="text-red-400 flex items-center">
                        <span className="mr-1">👑</span>
                        Admin
                      </span>
                    ) : (
                      `${player.subscriptionTier || 'Free'} Plan`
                    )}
                  </div>
                </div>
              </div>
              
              {/* Credits Display */}
              <div className="flex items-center justify-between bg-gray-700 rounded-lg px-3 py-2">
                <span className="text-gray-300 text-sm">Available Credits</span>
                <div className="flex items-center space-x-1">
                  <span className="text-yellow-400">⚡</span>
                  <span className="text-white font-bold">
                    {player.isAdmin ? '∞' : player.credits || 0}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Main Navigation */}
          <div className="space-y-2 mb-8">
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide mb-3">
              Navigate
            </h3>
            {menuItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div className={`
                  flex items-center space-x-4 p-4 rounded-xl transition-all duration-200
                  ${location === item.href 
                    ? 'bg-yellow-500/20 border border-yellow-500/30' 
                    : 'hover:bg-gray-800'
                  }
                `}>
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center text-lg
                    ${location === item.href 
                      ? 'bg-yellow-500 text-black' 
                      : 'bg-gray-700 text-white'
                    }
                  `}>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <div className={`
                      font-medium
                      ${location === item.href ? 'text-yellow-400' : 'text-white'}
                    `}>
                      {item.label}
                    </div>
                    <div className="text-gray-400 text-sm">
                      {item.description}
                    </div>
                  </div>
                  {location === item.href && (
                    <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Profile & Settings */}
          <div className="space-y-2">
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide mb-3">
              Account
            </h3>
            {profileItems.map((item) => {
              // Skip admin-only items for non-admin users
              if (item.adminOnly && !player?.isAdmin) return null;
              
              return (
                <Link key={item.href} href={item.href}>
                  <div className={`
                    flex items-center space-x-4 p-4 rounded-xl transition-all duration-200
                    ${location === item.href 
                      ? 'bg-yellow-500/20 border border-yellow-500/30' 
                      : 'hover:bg-gray-800'
                    }
                  `}>
                    <div className={`
                      w-10 h-10 rounded-lg flex items-center justify-center text-lg
                      ${location === item.href 
                        ? 'bg-yellow-500 text-black' 
                        : 'bg-gray-700 text-white'
                      }
                    `}>
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <div className={`
                        font-medium
                        ${location === item.href ? 'text-yellow-400' : 'text-white'}
                      `}>
                        {item.label}
                      </div>
                      <div className="text-gray-400 text-sm">
                        {item.description}
                      </div>
                    </div>
                    {location === item.href && (
                      <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                    )}
                  </div>
                </Link>
              )
            })}
          </div>

          {/* App Info */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <div className="text-center text-gray-500 text-sm">
              CineRole v1.0
              <br />
              Cinematic Storytelling Engine
            </div>
          </div>
        </div>
      </div>

      {/* Body Padding for Fixed Header */}
      <div className="h-16" />
    </>
  );
}