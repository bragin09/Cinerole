import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useGameStore } from '@/lib/store';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, BookOpen, Sparkles, Clock, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ComicPanel {
  panel_number: number;
  scene_description: string;
  caption: string;
  speech_bubble?: string;
  image_prompt: string;
}

interface ComicScript {
  title: string;
  visual_style: string;
  panels: ComicPanel[];
  export_data: {
    pdf_layout: string;
    image_prompts: string[];
    caption_data: string[];
    speech_bubbles: string[];
    comic_title: string;
  };
}

interface GeneratedComic {
  id: number;
  playerId: number;
  storyProgressId: number;
  title: string;
  visualStyle: string;
  comicScript: ComicScript;
  markdownContent: string;
  status: string;
  createdAt: string;
}

export default function ComicGenerator() {
  const { currentPlayer } = useGameStore();
  const { toast } = useToast();
  const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
  const [generatingComic, setGeneratingComic] = useState(false);
  const [previewComic, setPreviewComic] = useState<ComicScript | null>(null);
  const [markdownContent, setMarkdownContent] = useState<string>('');

  // Create demo story progress data for testing
  const demoStoryProgress = currentPlayer ? [
    {
      id: 1,
      playerId: currentPlayer.id,
      storyId: 1,
      currentScene: 15,
      progressPercentage: 100,
      decisions: [
        { choiceText: "Chose to protect the innocent" },
        { choiceText: "Spared the enemy general" },
        { choiceText: "Refused the throne" }
      ],
      emotionalState: { courage: 8, honor: 7, wisdom: 6, compassion: 9 },
      stats: { totalDecisions: 15, moralChoices: 12, pragmaticChoices: 3 }
    },
    {
      id: 2,
      playerId: currentPlayer.id,
      storyId: 2,
      currentScene: 8,
      progressPercentage: 60,
      decisions: [
        { choiceText: "Fought with cunning strategy" },
        { choiceText: "Chose pragmatic alliance" }
      ],
      emotionalState: { courage: 6, honor: 5, wisdom: 9, compassion: 4 },
      stats: { totalDecisions: 8, moralChoices: 3, pragmaticChoices: 5 }
    }
  ] : [];

  // Fetch player's existing comics
  const { data: existingComics, refetch: refetchComics } = useQuery<GeneratedComic[]>({
    queryKey: [`/api/comics/player/${currentPlayer?.id}`],
    enabled: !!currentPlayer?.id && !isNaN(currentPlayer.id)
  });

  // Generate comic mutation
  const generateComicMutation = useMutation({
    mutationFn: async ({ playerId, storyProgressId }: { playerId: number; storyProgressId: number }) => {
      const response = await apiRequest('POST', '/api/comics/generate', {
        playerId,
        storyProgressId
      });
      return response.json();
    },
    onSuccess: (data) => {
      setPreviewComic(data.comicScript);
      setMarkdownContent(data.markdownContent);
      setGeneratingComic(false);
      refetchComics();
      toast({
        title: "Comic Generated!",
        description: "Your personalized comic book is ready to view and download.",
      });
    },
    onError: (error: any) => {
      setGeneratingComic(false);
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate comic. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleGenerateComic = async () => {
    if (!currentPlayer?.id || !selectedStoryId || isNaN(currentPlayer.id)) {
      toast({
        title: "Invalid Selection",
        description: "Please ensure you're logged in and have selected a story.",
        variant: "destructive"
      });
      return;
    }
    
    setGeneratingComic(true);
    generateComicMutation.mutate({
      playerId: currentPlayer.id,
      storyProgressId: selectedStoryId
    });
  };

  const handleDownloadComic = async (comicId: number, title: string) => {
    try {
      const response = await fetch(`/api/comics/${comicId}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${title.replace(/[^a-z0-9]/gi, '_')}.md`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Download Started",
        description: "Your comic book is being downloaded.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download comic. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (!currentPlayer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-gray-800 border-yellow-500/30">
          <CardContent className="text-center py-8">
            <BookOpen className="mx-auto w-12 h-12 text-yellow-400 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Sign In Required</h2>
            <p className="text-gray-400">Please sign in to generate your personalized comic books.</p>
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
          <Sparkles className="w-8 h-8 text-yellow-400" />
          CineRole Chronicle Generator
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Transform your completed story adventures into personalized digital comic books. 
          Each comic captures your choices, emotional journey, and legendary moments.
        </p>
      </div>

      {/* Story Selection */}
      <Card className="bg-gray-800 border-yellow-500/30">
        <CardHeader>
          <CardTitle className="text-yellow-400 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Generate New Comic
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {demoStoryProgress && demoStoryProgress.length > 0 ? (
            <>
              <div className="grid gap-3">
                {demoStoryProgress.map((progress: any) => (
                  <div
                    key={progress.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedStoryId === progress.id
                        ? 'border-yellow-500 bg-yellow-500/10'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                    onClick={() => setSelectedStoryId(progress.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white font-medium">Story Progress #{progress.id}</h3>
                        <p className="text-gray-400 text-sm">
                          Progress: {progress.progressPercentage}% • 
                          Scene: {progress.currentScene}
                        </p>
                      </div>
                      <Badge variant={progress.progressPercentage >= 100 ? "default" : "secondary"}>
                        {progress.progressPercentage >= 100 ? "Completed" : "In Progress"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button
                onClick={handleGenerateComic}
                disabled={!selectedStoryId || generatingComic}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
              >
                {generatingComic ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Generating Comic...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Comic Book
                  </>
                )}
              </Button>
            </>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="mx-auto w-12 h-12 text-gray-500 mb-4" />
              <p className="text-gray-400">Complete a story adventure first to generate your comic book!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generated Comic Preview */}
      {previewComic && (
        <Card className="bg-gray-800 border-yellow-500/30">
          <CardHeader>
            <CardTitle className="text-yellow-400 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              {previewComic.title}
            </CardTitle>
            <p className="text-gray-400">Visual Style: {previewComic.visual_style}</p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96 pr-4">
              <div className="space-y-6">
                {previewComic.panels.map((panel) => (
                  <div key={panel.panel_number} className="border-l-4 border-yellow-500 pl-4">
                    <h3 className="text-white font-bold mb-2">Panel {panel.panel_number}</h3>
                    <p className="text-gray-300 mb-2">{panel.scene_description}</p>
                    <blockquote className="text-yellow-400 italic mb-2">"{panel.caption}"</blockquote>
                    {panel.speech_bubble && (
                      <p className="text-blue-300 mb-2">💬 "{panel.speech_bubble}"</p>
                    )}
                    <div className="bg-gray-700 p-3 rounded text-sm">
                      <strong className="text-gray-300">Image Prompt:</strong>
                      <p className="text-gray-400 mt-1">{panel.image_prompt}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Existing Comics */}
      {existingComics && existingComics.length > 0 && (
        <Card className="bg-gray-800 border-yellow-500/30">
          <CardHeader>
            <CardTitle className="text-yellow-400 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Your Comic Collection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {existingComics.map((comic) => (
                <Card key={comic.id} className="bg-gray-700 border-gray-600">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-white text-lg">{comic.title}</CardTitle>
                    <p className="text-gray-400 text-sm">{comic.visualStyle}</p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={comic.status === 'downloaded' ? 'default' : 'secondary'}>
                        {comic.status}
                      </Badge>
                      <span className="text-gray-400 text-xs">
                        {new Date(comic.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <Button
                      onClick={() => handleDownloadComic(comic.id, comic.title)}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-black"
                      size="sm"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}