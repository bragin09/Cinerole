import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Film, Wand2, Users, Save, Eye, Settings, Play } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useGameStore } from "@/lib/store";

const storySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  genre: z.string().min(1, "Genre is required"),
  directorStyle: z.string().min(1, "Director style is required"),
  storyFormat: z.string().min(1, "Story format is required"),
});

const genres = [
  "Action", "Drama", "Thriller", "Romance", "Sci-Fi", "Fantasy", 
  "Horror", "Comedy", "Mystery", "Historical", "Western", "War"
];

const directorStyles = [
  { id: "nolan", name: "Christopher Nolan", description: "Complex narratives, time manipulation, practical effects" },
  { id: "tarantino", name: "Quentin Tarantino", description: "Non-linear storytelling, sharp dialogue, stylized violence" },
  { id: "malick", name: "Terrence Malick", description: "Poetic visuals, philosophical themes, nature imagery" },
  { id: "kubrick", name: "Stanley Kubrick", description: "Meticulous composition, psychological depth, symmetrical framing" },
  { id: "scorsese", name: "Martin Scorsese", description: "Character studies, dynamic camera work, moral complexity" },
  { id: "wright", name: "Edgar Wright", description: "Visual comedy, precise editing, genre-blending humor" }
];

const storyFormats = [
  { id: "original", name: "Original Story", description: "Brand new narrative" },
  { id: "sequel", name: "Sequel", description: "Continuation of existing story" },
  { id: "prequel", name: "Prequel", description: "Events before existing story" },
  { id: "remake", name: "Remake", description: "Modern retelling of classic" },
  { id: "alternate", name: "Alternate Universe", description: "Different version of familiar story" },
  { id: "spinoff", name: "Spin-off", description: "Side story from existing universe" }
];

export default function CineroleStudio() {
  const [activeTab, setActiveTab] = useState<"create" | "manage" | "collaborate">("create");
  const [editingStory, setEditingStory] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentPlayer } = useGameStore();

  const form = useForm<z.infer<typeof storySchema>>({
    resolver: zodResolver(storySchema),
    defaultValues: {
      title: "",
      description: "",
      genre: "",
      directorStyle: "",
      storyFormat: "",
    },
  });

  // Fetch user's stories
  const { data: userStories = [], isLoading: storiesLoading } = useQuery({
    queryKey: ["/api/community/my-stories", currentPlayer?.id],
    queryFn: async () => {
      if (!currentPlayer?.id) return [];
      const response = await fetch(`/api/community/my-stories?playerId=${currentPlayer.id}`);
      if (!response.ok) throw new Error('Failed to fetch stories');
      return response.json();
    },
    enabled: !!currentPlayer?.id,
    retry: false,
  });

  // Create story mutation
  const createStoryMutation = useMutation({
    mutationFn: async (data: z.infer<typeof storySchema>) => {
      const storyData = {
        ...data,
        creatorId: currentPlayer?.id
      };
      const response = await apiRequest("POST", "/api/community/stories", storyData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Story Created",
        description: "Your new story has been created and saved as a draft.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/community/my-stories", currentPlayer?.id] });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Creation Failed",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update story mutation
  const updateStoryMutation = useMutation({
    mutationFn: async (data: { id: number; updates: z.infer<typeof storySchema> }) => {
      const response = await apiRequest("PUT", `/api/community/stories/${data.id}`, data.updates);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Story Updated",
        description: "Your story has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/community/my-stories", currentPlayer?.id] });
      setEditingStory(null);
      setActiveTab("manage");
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof storySchema>) => {
    if (editingStory) {
      updateStoryMutation.mutate({ id: editingStory.id, updates: data });
    } else {
      createStoryMutation.mutate(data);
    }
  };

  // Handle editing story
  const handleEditStory = (story: any) => {
    setEditingStory(story);
    form.reset({
      title: story.title,
      description: story.description,
      genre: story.genre,
      directorStyle: story.directorStyle,
      storyFormat: story.storyFormat,
    });
    setActiveTab("create");
  };

  const handleCancelEdit = () => {
    setEditingStory(null);
    form.reset();
  };

  // Test story mutation
  const testStoryMutation = useMutation({
    mutationFn: async (storyId: number) => {
      const response = await apiRequest("POST", `/api/community/stories/${storyId}/test`);
      return response.json();
    },
    onSuccess: (data) => {
      // Store test data in session storage for the story page to access
      console.log('Test story response data:', data);
      sessionStorage.setItem(`test-story-${data.storyId}`, JSON.stringify(data));
      console.log('Stored test data in session storage for story:', data.storyId);
      
      // Navigate to the test story page with the preview data
      window.location.href = `/story/test/${data.storyId}`;
    },
    onError: (error) => {
      toast({
        title: "Test Failed",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleTestStory = (story: any) => {
    testStoryMutation.mutate(story.id);
  };

  const handlePreview = () => {
    const formData = form.getValues();
    
    toast({
      title: "Story Preview",
      description: `Title: ${formData.title || 'Untitled'}\nGenre: ${formData.genre || 'Not selected'}\nDirector: ${formData.directorStyle || 'Not selected'}\nFormat: ${formData.storyFormat || 'Not selected'}`,
    });
  };

  return (
    <div className="cinerole-studio min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cinema-gold mb-2 font-['Playfair_Display']">
            Cinerole Studio
          </h1>
          <p className="text-lg text-gray-300">
            Professional story creation mod tool for building cinematic narratives
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 rounded-lg p-1">
            <Button
              variant={activeTab === "create" ? "default" : "ghost"}
              onClick={() => setActiveTab("create")}
              className={activeTab === "create" ? "bg-cinema-gold text-black" : "text-white"}
            >
              <Wand2 className="w-4 h-4 mr-2" />
              Create Story
            </Button>
            <Button
              variant={activeTab === "manage" ? "default" : "ghost"}
              onClick={() => setActiveTab("manage")}
              className={activeTab === "manage" ? "bg-cinema-gold text-black" : "text-white"}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Stories
            </Button>
            <Button
              variant={activeTab === "collaborate" ? "default" : "ghost"}
              onClick={() => setActiveTab("collaborate")}
              className={activeTab === "collaborate" ? "bg-cinema-gold text-black" : "text-white"}
            >
              <Users className="w-4 h-4 mr-2" />
              Collaborate
            </Button>
          </div>
        </div>

        {/* Create Story Tab */}
        {activeTab === "create" && (
          <div className="max-w-4xl mx-auto">
            <Card className="bg-slate-800/50 border-cinema-gold/30">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <Film className="w-6 h-6" />
                  {editingStory ? "Edit Story" : "Create New Story"}
                </CardTitle>
                <CardDescription className="text-gray-300">
                  {editingStory 
                    ? `Editing: ${editingStory.title}` 
                    : "Build your cinematic narrative with professional storytelling tools"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Story Title</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter your story title..."
                                className="bg-slate-700 border-gray-600 text-white"
                                {...field}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="genre"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Genre</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-slate-700 border-gray-600 text-white">
                                  <SelectValue placeholder="Select genre" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {genres.map((genre) => (
                                  <SelectItem key={genre} value={genre.toLowerCase()}>
                                    {genre}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Story Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe your story's premise, themes, and vision..."
                              className="bg-slate-700 border-gray-600 text-white min-h-24"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <div className="grid md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="directorStyle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Director Style</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-slate-700 border-gray-600 text-white">
                                  <SelectValue placeholder="Choose director style" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {directorStyles.map((style) => (
                                  <SelectItem key={style.id} value={style.id}>
                                    <div>
                                      <div className="font-semibold">{style.name}</div>
                                      <div className="text-sm text-gray-400">{style.description}</div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="storyFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Story Format</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-slate-700 border-gray-600 text-white">
                                  <SelectValue placeholder="Choose story format" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {storyFormats.map((format) => (
                                  <SelectItem key={format.id} value={format.id}>
                                    <div>
                                      <div className="font-semibold">{format.name}</div>
                                      <div className="text-sm text-gray-400">{format.description}</div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button
                        type="submit"
                        disabled={createStoryMutation.isPending || updateStoryMutation.isPending}
                        className="bg-cinema-gold hover:bg-yellow-600 text-black font-semibold"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {editingStory 
                          ? (updateStoryMutation.isPending ? "Updating..." : "Update Story")
                          : (createStoryMutation.isPending ? "Creating..." : "Create Story")
                        }
                      </Button>
                      
                      {editingStory && (
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleCancelEdit}
                          className="border-2 border-gray-600 text-white hover:bg-red-600 hover:border-red-600 bg-slate-800/50 font-semibold"
                          style={{ 
                            color: 'white !important', 
                            backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                            borderColor: '#6b7280',
                            minHeight: '40px'
                          }}
                        >
                          <span style={{ color: 'white !important' }}>Cancel Edit</span>
                        </Button>
                      )}
                      
                      <button 
                        type="button" 
                        onClick={handlePreview}
                        className="px-4 py-2 border-2 border-gray-600 rounded-md font-semibold text-white bg-slate-800/50 hover:bg-cinema-gold hover:text-black transition-colors flex items-center gap-2"
                        style={{ 
                          color: 'white', 
                          backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                          borderColor: '#6b7280',
                          minHeight: '40px'
                        }}
                      >
                        <Eye className="w-4 h-4" style={{ color: 'white' }} />
                        <span style={{ color: 'white' }}>Preview</span>
                      </button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Manage Stories Tab */}
        {activeTab === "manage" && (
          <div className="max-w-6xl mx-auto">
            <Card className="bg-slate-800/50 border-cinema-gold/30">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <Settings className="w-6 h-6" />
                  My Stories
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Manage, edit, and publish your created stories
                </CardDescription>
              </CardHeader>
              <CardContent>
                {storiesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-cinema-gold border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-gray-400 mt-2">Loading your stories...</p>
                  </div>
                ) : userStories.length === 0 ? (
                  <div className="text-center py-12">
                    <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Stories Yet</h3>
                    <p className="text-gray-400 mb-4">
                      Create your first story to get started
                    </p>
                    <Button
                      onClick={() => setActiveTab("create")}
                      className="bg-cinema-gold hover:bg-yellow-600 text-black"
                    >
                      Create Story
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {userStories.map((story: any) => (
                      <Card key={story.id} className="bg-slate-700/50 border-gray-600">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-white text-lg">{story.title}</CardTitle>
                            <Badge
                              variant={story.isPublished ? "default" : "secondary"}
                              className={story.isPublished ? "bg-green-600" : "bg-yellow-600"}
                            >
                              {story.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </div>
                          <CardDescription className="text-gray-300">
                            {story.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex gap-2 mb-4">
                            <Badge variant="outline" className="text-cinema-gold border-cinema-gold">
                              {story.genre}
                            </Badge>
                            <Badge variant="outline" className="text-cinema-gold border-cinema-gold">
                              {story.directorStyle}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-2 border-gray-600 text-white hover:bg-cinema-gold hover:text-black bg-slate-800/50 font-semibold"
                              onClick={() => handleEditStory(story)}
                              style={{ 
                                color: 'white !important', 
                                backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                                borderColor: '#6b7280',
                                minHeight: '36px'
                              }}
                            >
                              <Settings className="w-4 h-4 mr-1 text-white" />
                              <span style={{ color: 'white !important' }}>Edit</span>
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-2 border-gray-600 text-white hover:bg-cinema-gold hover:text-black bg-slate-800/50 font-semibold"
                              onClick={() => handleTestStory(story)}
                              disabled={testStoryMutation.isPending}
                              style={{ 
                                color: 'white !important', 
                                backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                                borderColor: '#6b7280',
                                minHeight: '36px'
                              }}
                            >
                              {testStoryMutation.isPending ? (
                                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-1"></div>
                              ) : (
                                <Play className="w-4 h-4 mr-1 text-white" />
                              )}
                              <span style={{ color: 'white !important' }}>
                                {testStoryMutation.isPending ? 'Testing...' : 'Test'}
                              </span>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Collaborate Tab */}
        {activeTab === "collaborate" && (
          <div className="max-w-4xl mx-auto">
            <Card className="bg-slate-800/50 border-cinema-gold/30">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <Users className="w-6 h-6" />
                  Collaboration Hub
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Invite collaborators and manage team projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Collaboration Features</h3>
                  <p className="text-gray-400 mb-4">
                    Invite co-writers, editors, and beta readers to your stories
                  </p>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Coming Soon
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}