import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useGameStore } from '@/lib/store';

export default function MobileHome() {
  const { currentPlayer } = useGameStore();
  
  // Fetch movies for featured content
  const { data: movies } = useQuery<any[]>({
    queryKey: ['/api/movies'],
  });

  const featuredMovie = movies?.find(m => m.title === "Braveheart") || movies?.[0];
  const popularCharacters = movies?.slice(0, 6) || [];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="text-center py-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome to CineRole
        </h1>
        <p className="text-gray-400">
          Transform into legendary characters through voice
        </p>
      </div>

      {/* Featured Today */}
      <div className="bg-gray-800/50 rounded-xl p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center">
          🎬 Featured Today
        </h2>
        {featuredMovie && (
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="w-full h-32 bg-gradient-to-r from-orange-600 to-red-700 rounded-lg mb-4 flex items-center justify-center">
              <span className="text-4xl">🏴󠁧󠁢󠁳󠁣󠁴󠁿</span>
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              {featuredMovie.title}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Lead William Wallace in the fight for Scottish freedom
            </p>
            <Link href="/voice-scene">
              <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center">
                Start Conversation ▶️
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/voice-scene">
          <div className="bg-blue-600/20 border border-blue-500/30 rounded-xl p-4 text-center hover:bg-blue-600/30 transition-colors">
            <div className="text-3xl mb-2">🎤</div>
            <div className="text-white font-medium">Voice Chat</div>
            <div className="text-gray-400 text-sm">Talk with characters</div>
          </div>
        </Link>
        
        <Link href="/custom-movie">
          <div className="bg-purple-600/20 border border-purple-500/30 rounded-xl p-4 text-center hover:bg-purple-600/30 transition-colors">
            <div className="text-3xl mb-2">🎬</div>
            <div className="text-white font-medium">Create Story</div>
            <div className="text-gray-400 text-sm">Build adventure</div>
          </div>
        </Link>
      </div>

      {/* Continue Your Stories */}
      <div className="bg-gray-800/50 rounded-xl p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center">
          📚 Popular Characters
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: 'Scar', emoji: '🦁', movie: 'Lion King', free: true },
            { name: 'Tyler', emoji: '👨', movie: 'Fight Club', free: false },
            { name: 'Neo', emoji: '🕴️', movie: 'Matrix', free: false },
            { name: 'Bond', emoji: '🕺', movie: '007', free: false },
            { name: 'Vader', emoji: '👹', movie: 'Star Wars', free: false },
            { name: 'Joker', emoji: '🃏', movie: 'Batman', free: false }
          ].map((char) => (
            <Link key={char.name} href="/voice-scene">
              <div className="bg-gray-700 hover:bg-gray-600 rounded-lg p-3 text-center transition-colors">
                <div className="text-2xl mb-1">{char.emoji}</div>
                <div className="text-white text-sm font-medium">{char.name}</div>
                <div className="text-xs text-gray-400">{char.movie}</div>
                <div className={`text-xs mt-1 ${char.free ? 'text-green-400' : 'text-yellow-400'}`}>
                  {char.free ? 'FREE' : '25₵'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Credits Status */}
      {currentPlayer && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-yellow-400 font-medium">Your Credits</div>
              <div className="text-white text-2xl font-bold">
                ⚡ {currentPlayer.credits || 0}
              </div>
            </div>
            <Link href="/subscription">
              <button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-lg transition-colors">
                Get More
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Bottom Padding for Tab Bar */}
      <div className="h-8" />
    </div>
  );
}