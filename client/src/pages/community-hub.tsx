import React from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Film, Users, Calendar, Star, Eye, Clock } from "lucide-react";

export default function CommunityHub() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-slate-900 to-cinema-black text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-cinema-gold mb-4 font-['Playfair_Display']">
            Community Hub
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Where storytellers gather to create, share, and experience cinematic legends together
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Cinerole Studio Card */}
          <Card className="bg-slate-800/50 border-cinema-gold/30 hover:border-cinema-gold/60 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-cinema-gold text-2xl">
                <Film className="w-8 h-8" />
                Cinerole Studio
              </CardTitle>
              <CardDescription className="text-gray-300 text-lg">
                Professional story creation mod tool for building cinematic narratives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Scene Builder
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Director Styles
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    AI Assistant
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Collaboration
                  </Badge>
                </div>
                <Link href="/studio">
                  <Button className="w-full bg-cinema-gold hover:bg-yellow-600 text-black font-semibold">
                    Enter Studio
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Cinerole Theater Card */}
          <Card className="bg-slate-800/50 border-cinema-gold/30 hover:border-cinema-gold/60 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-cinema-gold text-2xl">
                <Users className="w-8 h-8" />
                Cinerole Theater
              </CardTitle>
              <CardDescription className="text-gray-300 text-lg">
                Premiere community stories and attend exclusive narrative events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Story Premieres
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Community Voting
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Live Events
                  </Badge>
                  <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                    Reviews
                  </Badge>
                </div>
                <Link href="/theater">
                  <Button className="w-full bg-cinema-gold hover:bg-yellow-600 text-black font-semibold">
                    Enter Theater
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Featured Stories Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-cinema-gold mb-6 font-['Playfair_Display']">
            Featured Community Stories
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Placeholder for featured stories - will be populated dynamically */}
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-slate-800/50 border-gray-700 hover:border-cinema-gold/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Coming Soon</CardTitle>
                  <CardDescription className="text-gray-400">
                    Featured stories from the community will appear here
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      <span>0 views</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4" />
                      <span>0 likes</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Upcoming Premieres */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-cinema-gold mb-6 font-['Playfair_Display']">
            Upcoming Premieres
          </h2>
          <Card className="bg-slate-800/50 border-gray-700">
            <CardContent className="p-8 text-center">
              <Calendar className="w-16 h-16 text-cinema-gold mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Premieres Scheduled</h3>
              <p className="text-gray-400">
                Be the first to schedule a premiere in Cinerole Theater
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Community Stats */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-6">
              <Film className="w-8 h-8 text-cinema-gold mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Community Stories</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-6">
              <Users className="w-8 h-8 text-cinema-gold mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Active Creators</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-6">
              <Calendar className="w-8 h-8 text-cinema-gold mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Premieres This Week</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-gray-700 text-center">
            <CardContent className="p-6">
              <Clock className="w-8 h-8 text-cinema-gold mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">0</div>
              <div className="text-sm text-gray-400">Hours Watched</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}