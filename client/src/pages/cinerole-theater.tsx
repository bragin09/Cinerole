import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Theater, Calendar, Heart, Eye, Users, Star, Clock, 
  Play, Search, Filter, TrendingUp, Award, MessageCircle 
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function CineroleTheater() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch published community stories
  const { data: communityStories = [], isLoading: storiesLoading } = useQuery({
    queryKey: ["/api/community/stories"],
    retry: false,
  });

  // Fetch upcoming premieres
  const { data: upcomingPremieres = [], isLoading: premieresLoading } = useQuery({
    queryKey: ["/api/community/premieres"],
    retry: false,
  });

  // Like story mutation
  const likeStoryMutation = useMutation({
    mutationFn: async (storyId: number) => {
      const response = await apiRequest("POST", `/api/community/stories/${storyId}/like`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/stories"] });
    },
    onError: (error) => {
      toast({
        title: "Like Failed",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Attend premiere mutation
  const attendPremiereMutation = useMutation({
    mutationFn: async ({ storyId, reaction }: { storyId: number; reaction?: string }) => {
      const response = await apiRequest("POST", `/api/community/stories/${storyId}/attend`, { reaction });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Premiere Attended",
        description: "You're now attending this story premiere!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/community/premieres"] });
    },
    onError: (error) => {
      toast({
        title: "Attendance Failed",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const filteredStories = communityStories.filter((story: any) => {
    const matchesSearch = story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         story.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || story.genre.toLowerCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cinema-gold mb-2 font-['Playfair_Display'] flex items-center justify-center gap-3">
            <Theater className="w-10 h-10" />
            Cinerole Theater
          </h1>
          <p className="text-lg text-gray-300">
            Where community stories premiere and audiences gather for cinematic experiences
          </p>
        </div>

        {/* Theater Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-4">
              <Play className="w-6 h-6 text-cinema-gold mx-auto mb-1" />
              <div className="text-xl font-bold text-white">{communityStories.length}</div>
              <div className="text-sm text-gray-400">Stories Available</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-4">
              <Calendar className="w-6 h-6 text-cinema-gold mx-auto mb-1" />
              <div className="text-xl font-bold text-white">{upcomingPremieres.length}</div>
              <div className="text-sm text-gray-400">Upcoming Premieres</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-4">
              <Users className="w-6 h-6 text-cinema-gold mx-auto mb-1" />
              <div className="text-xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Active Attendees</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-4">
              <Award className="w-6 h-6 text-cinema-gold mx-auto mb-1" />
              <div className="text-xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Stories Awarded</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="stories" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
            <TabsTrigger value="stories" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-black">
              Featured Stories
            </TabsTrigger>
            <TabsTrigger value="premieres" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-black">
              Premieres
            </TabsTrigger>
            <TabsTrigger value="trending" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-black">
              Trending
            </TabsTrigger>
          </TabsList>

          {/* Featured Stories Tab */}
          <TabsContent value="stories" className="mt-6">
            {/* Search and Filter */}
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search stories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-700 border-gray-600 text-white"
                />
              </div>
              <Button variant="outline" className="border-gray-600 text-white">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>

            {storiesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-cinema-gold border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-400 mt-2">Loading stories...</p>
              </div>
            ) : filteredStories.length === 0 ? (
              <div className="text-center py-12">
                <Theater className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Stories Available</h3>
                <p className="text-gray-400">
                  Be the first to publish a story in Cinerole Studio
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStories.map((story: any) => (
                  <Card key={story.id} className="bg-slate-800/50 border-gray-700 hover:border-cinema-gold/50 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <CardTitle className="text-white text-lg">{story.title}</CardTitle>
                        <Badge variant="outline" className="text-cinema-gold border-cinema-gold">
                          {story.genre}
                        </Badge>
                      </div>
                      <CardDescription className="text-gray-300 line-clamp-2">
                        {story.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Story Stats */}
                        <div className="flex items-center justify-between text-sm text-gray-400">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              <span>{story.viewCount || 0}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Heart className="w-4 h-4" />
                              <span>{story.likeCount || 0}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>~15 min</span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-cinema-gold hover:bg-yellow-600 text-black flex-1">
                            <Play className="w-4 h-4 mr-1" />
                            Experience
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => likeStoryMutation.mutate(story.id)}
                            disabled={likeStoryMutation.isPending}
                            className="border-gray-600 text-white hover:border-cinema-gold"
                          >
                            <Heart className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gray-600 text-white hover:border-cinema-gold"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Creator Info */}
                        <div className="text-xs text-gray-500">
                          Created by {story.creatorName || "Anonymous"}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Premieres Tab */}
          <TabsContent value="premieres" className="mt-6">
            {premieresLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-cinema-gold border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-400 mt-2">Loading premieres...</p>
              </div>
            ) : upcomingPremieres.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Upcoming Premieres</h3>
                <p className="text-gray-400 mb-4">
                  Schedule your story premiere in Cinerole Studio
                </p>
                <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                  Coming Soon
                </Badge>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {upcomingPremieres.map((premiere: any) => (
                  <Card key={premiere.id} className="bg-slate-800/50 border-cinema-gold/30">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar className="w-6 h-6 text-cinema-gold" />
                        <CardTitle className="text-cinema-gold">Story Premiere</CardTitle>
                      </div>
                      <CardTitle className="text-white text-xl">{premiere.storyTitle}</CardTitle>
                      <CardDescription className="text-gray-300">
                        {premiere.storyDescription}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-400">
                            Premiere Date: {new Date(premiere.premiereDate).toLocaleDateString()}
                          </div>
                          <Badge className="bg-cinema-gold text-black">
                            {premiere.attendeeCount || 0} Attending
                          </Badge>
                        </div>
                        <Button
                          onClick={() => attendPremiereMutation.mutate({ storyId: premiere.storyId })}
                          disabled={attendPremiereMutation.isPending}
                          className="w-full bg-cinema-gold hover:bg-yellow-600 text-black"
                        >
                          <Users className="w-4 h-4 mr-2" />
                          Attend Premiere
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Trending Tab */}
          <TabsContent value="trending" className="mt-6">
            <div className="text-center py-12">
              <TrendingUp className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Trending Stories</h3>
              <p className="text-gray-400 mb-4">
                Discover the most popular community stories
              </p>
              <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                Coming Soon
              </Badge>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}