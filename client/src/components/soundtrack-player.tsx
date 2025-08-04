import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, VolumeX, Music, Loader2 } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface SoundtrackPlayerProps {
  sceneId: string;
  storyId: number;
  mood?: string;
  narrative?: string;
  character?: string;
  setting?: string;
  tension?: string;
  autoPlay?: boolean;
  className?: string;
}

interface Soundtrack {
  id: number;
  title: string;
  audioUrl: string | null;
  status: 'generating' | 'completed' | 'failed';
  duration?: number;
  tags?: any;
  creditsUsed: number;
}

export function SoundtrackPlayer({
  sceneId,
  storyId,
  mood = 'epic',
  narrative = 'An epic adventure unfolds',
  character = 'Hero',
  setting = 'mystical realm',
  tension = 'building',
  autoPlay = false,
  className = ''
}: SoundtrackPlayerProps) {
  const { currentPlayer } = useGameStore();
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [soundtrack, setSoundtrack] = useState<Soundtrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing soundtrack for scene
  useEffect(() => {
    if (currentPlayer?.id && sceneId) {
      loadSoundtrack();
    }
  }, [currentPlayer?.id, sceneId]);

  const loadSoundtrack = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/soundtracks/scene/${currentPlayer?.id}/${sceneId}`);
      const data = await response.json();
      
      if (data && data.id) {
        setSoundtrack(data);
        if (autoPlay && data.status === 'completed' && data.audioUrl) {
          setTimeout(() => playAudio(), 1000);
        }
      }
    } catch (error) {
      console.error('Failed to load soundtrack:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSoundtrack = async () => {
    if (!currentPlayer?.id) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to generate soundtracks.",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsGenerating(true);
      const response = await apiRequest('POST', '/api/soundtracks/generate', {
        playerId: currentPlayer.id,
        sceneId,
        storyId,
        mood,
        narrative,
        character,
        setting,
        tension
      });

      const newSoundtrack = await response.json();
      setSoundtrack(newSoundtrack);

      toast({
        title: "Soundtrack Generation Started",
        description: `Generating ${mood} soundtrack for this scene. This will cost 1 credit.`,
      });

      // Poll for completion if generating
      if (newSoundtrack.status === 'generating') {
        pollForCompletion(newSoundtrack.id);
      } else if (newSoundtrack.status === 'completed' && autoPlay) {
        setTimeout(() => playAudio(), 1000);
      }
    } catch (error: any) {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate soundtrack. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const pollForCompletion = async (soundtrackId: number) => {
    const maxAttempts = 36; // 3 minutes max (5s intervals)
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`/api/soundtracks/scene/${currentPlayer?.id}/${sceneId}`);
        const data = await response.json();

        if (data && data.id === soundtrackId) {
          setSoundtrack(data);

          if (data.status === 'completed' && data.audioUrl) {
            toast({
              title: "Soundtrack Ready!",
              description: "Your cinematic soundtrack has been generated successfully.",
            });
            if (autoPlay) {
              setTimeout(() => playAudio(), 500);
            }
            return;
          }

          if (data.status === 'failed') {
            toast({
              title: "Generation Failed",
              description: "Soundtrack generation failed. Please try again.",
              variant: "destructive"
            });
            return;
          }
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000);
        } else {
          toast({
            title: "Generation Timeout",
            description: "Soundtrack generation is taking longer than expected. Check back later.",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Polling error:', error);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000);
        }
      }
    };

    setTimeout(poll, 5000);
  };

  const playAudio = () => {
    if (audioRef.current && soundtrack?.audioUrl) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  if (isLoading) {
    return (
      <Card className={`bg-gray-800 border-gray-700 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-yellow-400 mr-2" />
            <span className="text-gray-400 text-sm">Loading soundtrack...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gray-800 border-gray-700 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-medium">
                {soundtrack ? soundtrack.title : "Scene Soundtrack"}
              </div>
              <div className="text-gray-400 text-sm flex items-center space-x-2">
                <span className="capitalize">{mood}</span>
                {soundtrack && (
                  <>
                    <span>•</span>
                    <Badge variant={soundtrack.status === 'completed' ? 'default' : 'secondary'}>
                      {soundtrack.status}
                    </Badge>
                    {soundtrack.creditsUsed > 0 && (
                      <>
                        <span>•</span>
                        <span>{soundtrack.creditsUsed} credit{soundtrack.creditsUsed !== 1 ? 's' : ''}</span>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {soundtrack?.status === 'completed' && soundtrack.audioUrl ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMute}
                  className="text-gray-400 hover:text-white"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={isPlaying ? pauseAudio : playAudio}
                  className="text-gray-400 hover:text-white"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
              </>
            ) : soundtrack?.status === 'generating' ? (
              <div className="flex items-center text-yellow-400">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                <span className="text-sm">Generating...</span>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={generateSoundtrack}
                disabled={isGenerating}
                className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Music className="w-4 h-4 mr-2" />
                    Generate Soundtrack
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {soundtrack?.audioUrl && soundtrack.audioUrl !== 'null' && (
          <audio
            ref={audioRef}
            src={soundtrack.audioUrl}
            onEnded={handleAudioEnded}
            onError={(e) => {
              console.error('Audio error:', e);
              console.error('Failed audio URL:', soundtrack.audioUrl);
              toast({
                title: "Audio Error",
                description: "Unable to play soundtrack. The audio file may not be available.",
                variant: "destructive"
              });
            }}
            onCanPlay={() => {
              console.log('Audio can play:', soundtrack.audioUrl);
            }}
            loop
            muted={isMuted}
            className="hidden"
            crossOrigin="anonymous"
          />
        )}
      </CardContent>
    </Card>
  );
}