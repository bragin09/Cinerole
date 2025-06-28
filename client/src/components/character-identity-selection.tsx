import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { CharacterIdentity } from "@shared/schema";

interface CharacterIdentitySelectionProps {
  storyId: number;
  playerId: number;
  movieTitle: string;
  onIdentitySelected: (identity: CharacterIdentity) => void;
}

export function CharacterIdentitySelection({ 
  storyId, 
  playerId, 
  movieTitle, 
  onIdentitySelected 
}: CharacterIdentitySelectionProps) {
  const { toast } = useToast();
  const [selectedIdentity, setSelectedIdentity] = useState<any>(null);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customIdentity, setCustomIdentity] = useState({
    name: "",
    origin: "",
    background: "",
    motivation: "",
    personalityTrait: ""
  });

  // Generate identity choices based on player history
  const { data: identityChoices, isLoading } = useQuery({
    queryKey: [`/api/stories/${storyId}/character-identity`],
    queryFn: async () => {
      const response = await apiRequest("POST", `/api/stories/${storyId}/character-identity`, {
        playerId,
        movieTitle
      });
      return response;
    }
  });

  // Set character identity mutation
  const setIdentityMutation = useMutation({
    mutationFn: async (identity: CharacterIdentity) => {
      console.log('Making API request to set identity:', {
        url: `/api/stories/${storyId}/set-identity`,
        payload: { playerId, characterIdentity: identity }
      });
      
      const result = await apiRequest("POST", `/api/stories/${storyId}/set-identity`, {
        playerId,
        characterIdentity: identity
      });
      
      console.log('API response:', result);
      return result;
    },
    onSuccess: (data, identity) => {
      console.log('Identity mutation succeeded:', data, identity);
      
      // Invalidate progress cache to refresh character identity
      queryClient.invalidateQueries({ 
        queryKey: [`/api/players/${playerId}/stories/${storyId}/progress`] 
      });
      
      toast({
        title: "Character Identity Set",
        description: `You are now ${identity.name}`,
      });
      onIdentitySelected(identity);
    },
    onError: (error) => {
      console.error('Identity mutation failed:', error);
      toast({
        title: "Error",
        description: "Failed to set character identity",
        variant: "destructive",
      });
    }
  });

  const handleSelectIdentity = (identity: any) => {
    console.log('Identity selected:', identity);
    console.log('Story ID:', storyId, 'Player ID:', playerId);
    
    const characterIdentity: CharacterIdentity = {
      name: identity.name,
      origin: identity.origin,
      background: identity.background,
      motivation: identity.motivation,
      personalityTrait: identity.personalityTrait,
      type: identity.type,
      description: identity.description || "A unique character approach",
      traits: identity.traits || ["Unique", "Adaptable", "Determined"]
    };
    
    console.log('Sending character identity:', characterIdentity);
    setIdentityMutation.mutate(characterIdentity);
  };

  const handleCustomIdentity = () => {
    if (!customIdentity.name || !customIdentity.origin || !customIdentity.background) {
      toast({
        title: "Incomplete Identity",
        description: "Please fill in at least name, origin, and background",
        variant: "destructive",
      });
      return;
    }

    const characterIdentity: CharacterIdentity = {
      name: customIdentity.name,
      origin: customIdentity.origin,
      background: customIdentity.background,
      motivation: customIdentity.motivation || "Unknown motivation",
      personalityTrait: customIdentity.personalityTrait || "Unique perspective",
      type: "balanced",
      description: "A custom character identity created by the player",
      traits: ["Creative", "Independent", "Unique"]
    };
    setIdentityMutation.mutate(characterIdentity);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cinema-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center text-cinema-black font-bold mx-auto mb-4 animate-pulse">
            ⟳
          </div>
          <p className="text-gray-300">Analyzing your legend...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cinema-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cinema-gold mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Who Are You?
          </h1>
          <p className="text-gray-300 text-lg">
            Define your character for "{movieTitle}"
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Choose from AI-generated identities based on your previous choices, or create your own.
          </p>
        </div>

        {!isCustomMode ? (
          isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinema-gold"></div>
              <span className="ml-3 text-gray-300">Generating character identities...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {(() => {
                console.log('Identity choices data:', identityChoices);
                console.log('Is array?', Array.isArray(identityChoices));
                if (!Array.isArray(identityChoices)) return null;
                return identityChoices.map((identity: any, index: number) => (
                  <Card 
                    key={identity.id} 
                    className="bg-gray-900 border-gray-700 hover:border-cinema-gold transition-colors cursor-pointer"
                    onClick={() => handleSelectIdentity(identity)}
                  >
                    <CardHeader>
                      <CardTitle className="text-cinema-gold text-xl">
                        {identity.name}
                      </CardTitle>
                      <CardDescription className="text-gray-400">
                        {identity.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="text-white">
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-semibold text-cinema-gold">Origin:</span> {identity.origin}
                        </div>
                        <div>
                          <span className="font-semibold text-cinema-gold">Background:</span> {identity.background}
                        </div>
                        <div>
                          <span className="font-semibold text-cinema-gold">Motivation:</span> {identity.motivation}
                        </div>
                        <div>
                          <span className="font-semibold text-cinema-gold">Trait:</span> {identity.personalityTrait}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ));
              })()}
            </div>
          )
        ) : (
          <Card className="bg-gray-900 border-gray-700 max-w-2xl mx-auto mb-8">
            <CardHeader>
              <CardTitle className="text-cinema-gold">Create Your Own Identity</CardTitle>
              <CardDescription className="text-gray-400">
                Define who you are in this story
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Name</Label>
                <Input
                  id="name"
                  value={customIdentity.name}
                  onChange={(e) => setCustomIdentity(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white"
                  placeholder="What do others call you?"
                />
              </div>
              <div>
                <Label htmlFor="origin" className="text-white">Origin</Label>
                <Input
                  id="origin"
                  value={customIdentity.origin}
                  onChange={(e) => setCustomIdentity(prev => ({ ...prev, origin: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white"
                  placeholder="Where do you come from?"
                />
              </div>
              <div>
                <Label htmlFor="background" className="text-white">Background</Label>
                <Textarea
                  id="background"
                  value={customIdentity.background}
                  onChange={(e) => setCustomIdentity(prev => ({ ...prev, background: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white"
                  placeholder="What's your history and experience?"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="motivation" className="text-white">Motivation</Label>
                <Input
                  id="motivation"
                  value={customIdentity.motivation}
                  onChange={(e) => setCustomIdentity(prev => ({ ...prev, motivation: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white"
                  placeholder="What drives you?"
                />
              </div>
              <div>
                <Label htmlFor="trait" className="text-white">Key Personality Trait</Label>
                <Input
                  id="trait"
                  value={customIdentity.personalityTrait}
                  onChange={(e) => setCustomIdentity(prev => ({ ...prev, personalityTrait: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white"
                  placeholder="What defines your character?"
                />
              </div>
              <Button 
                onClick={handleCustomIdentity}
                disabled={setIdentityMutation.isPending}
                className="w-full bg-cinema-gold text-cinema-black hover:bg-yellow-500"
              >
                {setIdentityMutation.isPending ? "Setting Identity..." : "Set Custom Identity"}
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <Button
            onClick={() => setIsCustomMode(!isCustomMode)}
            className="border-2 border-cinema-gold bg-cinema-gold text-cinema-black hover:bg-yellow-500 hover:border-yellow-500 font-bold px-6 py-3 transition-all duration-300"
          >
            {isCustomMode ? "Choose from AI Suggestions" : "Create Your Own Identity"}
          </Button>
        </div>
      </div>
    </div>
  );
}