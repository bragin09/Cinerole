import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Music, Play, Pause, Download, Volume2, Clock, Zap } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import { SoundtrackPlayer } from '@/components/soundtrack-player';

interface Soundtrack {
  id: number;
  sceneId: string;
  storyId: number;
  title: string;
  prompt: string;
  audioUrl: string | null;
  status: 'generating' | 'completed' | 'failed';
  duration?: number;
  tags?: any;
  creditsUsed: number;
  createdAt: string;
}

export default function SoundtracksPage() {
  const { currentPlayer } = useGameStore();

  // Fetch player's soundtracks
  const { data: soundtracks, isLoading } = useQuery<Soundtrack[]>({
    queryKey: [`/api/soundtracks/player/${currentPlayer?.id}`],
    enabled: !!currentPlayer?.id
  });

  if (!currentPlayer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-gray-800 border-yellow-500/30">
          <CardContent className="text-center py-8">
            <Music className="mx-auto w-12 h-12 text-yellow-400 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Sign In Required</h2>
            <p className="text-gray-400">Please sign in to access your soundtracks.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
          <Music className="w-8 h-8 text-yellow-400" />
          Cinematic Soundtracks
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          AI-generated cinematic soundtracks powered by Mubert. Each soundtrack
          is crafted to match the mood, setting, and narrative of your scenes.
        </p>
      </div>

      {/* Demo Soundtrack Generator */}
      <Card className="bg-gray-800 border-yellow-500/30">
        <CardHeader>
          <CardTitle className="text-yellow-400 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Generate Demo Soundtrack
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 mb-4">
            Experience Mubert AI music generation with a sample epic fantasy scene:
          </p>
          <SoundtrackPlayer
            sceneId="braveheart_demo"
            storyId={1}
            mood="epic"
            narrative="The final confrontation begins as destiny calls the hero to face their greatest challenge in the name of freedom and honor"
            character="Highland Warrior"
            setting="Scottish battlefield"
            tension="high"
            autoPlay={false}
          />
        </CardContent>
      </Card>

      {/* Your Soundtracks */}
      <Card className="bg-gray-800 border-yellow-500/30">
        <CardHeader>
          <CardTitle className="text-yellow-400 flex items-center gap-2">
            <Music className="w-5 h-5" />
            Your Soundtracks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading your soundtracks...</p>
            </div>
          ) : soundtracks && soundtracks.length > 0 ? (
            <div className="grid gap-4">
              {soundtracks.map((soundtrack) => (
                <SoundtrackCard key={soundtrack.id} soundtrack={soundtrack} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Music className="mx-auto w-12 h-12 text-gray-600 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Soundtracks Yet</h3>
              <p className="text-gray-400 mb-4">
                Generate your first soundtrack by playing a story and clicking the soundtrack button during scenes.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">How Soundtrack Generation Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Music className="w-6 h-6 text-blue-400" />
              </div>
              <h4 className="font-semibold text-white mb-2">AI Analysis</h4>
              <p className="text-gray-400 text-sm">
                Our AI analyzes your scene's mood, characters, setting, and narrative context.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-purple-400" />
              </div>
              <h4 className="font-semibold text-white mb-2">Mubert Generation</h4>
              <p className="text-gray-400 text-sm">
                Powered by Mubert AI to create unique, cinematic instrumental soundtracks.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Play className="w-6 h-6 text-green-400" />
              </div>
              <h4 className="font-semibold text-white mb-2">Seamless Playback</h4>
              <p className="text-gray-400 text-sm">
                Soundtracks loop automatically during scenes to enhance your immersion.
              </p>
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4 mt-6">
            <div className="flex items-center text-yellow-400 mb-2">
              <Zap className="w-4 h-4 mr-2" />
              <span className="font-semibold">Credit Cost</span>
            </div>
            <p className="text-gray-300 text-sm">
              • 1 credit per soundtrack generation<br />
              • 3 credits for soundtrack collection download<br />
              • Soundtracks are cached per scene to avoid duplicate charges
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SoundtrackCard({ soundtrack }: { soundtrack: Soundtrack }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'Unknown';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card className="bg-gray-700 border-gray-600">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-white font-medium">{soundtrack.title}</h4>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <span>Scene: {soundtrack.sceneId}</span>
                  <span>•</span>
                  <Badge variant={soundtrack.status === 'completed' ? 'default' : 'secondary'}>
                    {soundtrack.status}
                  </Badge>
                  {soundtrack.duration && (
                    <>
                      <span>•</span>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDuration(soundtrack.duration)}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            {soundtrack.tags && (
              <div className="flex flex-wrap gap-1 mb-2">
                {Object.entries(soundtrack.tags).map(([key, value]) => (
                  <Badge key={key} variant="outline" className="text-xs">
                    {key}: {String(value)}
                  </Badge>
                ))}
              </div>
            )}
            
            <p className="text-gray-400 text-sm line-clamp-2">{soundtrack.prompt}</p>
          </div>

          <div className="flex items-center space-x-2 ml-4">
            <div className="text-right text-sm text-gray-400">
              <div>{formatDate(soundtrack.createdAt)}</div>
              <div className="flex items-center">
                <Zap className="w-3 h-3 mr-1 text-yellow-400" />
                {soundtrack.creditsUsed}
              </div>
            </div>
            
            {soundtrack.status === 'completed' && soundtrack.audioUrl && (
              <Button
                variant="outline"
                size="sm"
                className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                onClick={() => {
                  if (isPlaying) {
                    // Pause logic
                    setIsPlaying(false);
                  } else {
                    // Play logic - you could implement a global audio player
                    setIsPlaying(true);
                  }
                }}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}