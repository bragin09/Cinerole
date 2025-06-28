import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface PlayerIdentityFormProps {
  onSubmit: (identity: {
    name: string;
    origin: string;
    motivation: string;
  }) => void;
  movieTitle: string;
}

export function PlayerIdentityForm({ onSubmit, movieTitle }: PlayerIdentityFormProps) {
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [motivation, setMotivation] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && origin.trim()) {
      onSubmit({
        name: name.trim(),
        origin: origin.trim(),
        motivation: motivation.trim()
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl bg-slate-800/90 border-cinema-gold/30">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-3xl font-serif text-cinema-gold">
            Who Are You in This Story?
          </CardTitle>
          <p className="text-gray-300 text-lg">
            Before entering the world of <span className="text-cinema-gold font-medium">{movieTitle}</span>, 
            define your character's identity and presence in this narrative.
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-200 font-medium">
                Your Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="What do others call you?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-700/50 border-cinema-gold/30 text-white placeholder:text-gray-400 focus:border-cinema-gold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="origin" className="text-gray-200 font-medium">
                Your Origin
              </Label>
              <Input
                id="origin"
                type="text"
                placeholder="Where do you come from? What's your background?"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="bg-slate-700/50 border-cinema-gold/30 text-white placeholder:text-gray-400 focus:border-cinema-gold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="motivation" className="text-gray-200 font-medium">
                Your Drive (Optional)
              </Label>
              <Textarea
                id="motivation"
                placeholder="What motivates you? What are you seeking in this story?"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                className="bg-slate-700/50 border-cinema-gold/30 text-white placeholder:text-gray-400 focus:border-cinema-gold resize-none"
                rows={3}
              />
            </div>

            <div className="pt-4">
              <Button 
                type="submit" 
                className="w-full bg-cinema-gold hover:bg-cinema-gold/90 text-cinema-black font-bold py-3 text-lg transition-all duration-300"
                disabled={!name.trim() || !origin.trim()}
              >
                Begin Your Legend
              </Button>
            </div>
          </form>

          <div className="text-center text-sm text-gray-400 border-t border-cinema-gold/20 pt-4">
            Your identity will shape how the story perceives and responds to your choices
          </div>
        </CardContent>
      </Card>
    </div>
  );
}