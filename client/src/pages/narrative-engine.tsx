import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { useGameStore } from "@/lib/store";
import { Camera, Film, Crown, Heart, Skull, Shield, Sword, Eye, Palette } from "lucide-react";
import type { DirectorStyle, PlayerArchetype } from "@shared/schema";

export default function NarrativeEngine() {
  const [, setLocation] = useLocation();
  const { currentPlayer, setCurrentPlayer } = useGameStore();
  const [selectedMovie, setSelectedMovie] = useState<string>("");
  const [selectedDirector, setSelectedDirector] = useState<string>("");
  const [selectedFormat, setSelectedFormat] = useState<string>("");
  const [narrativeMode, setNarrativeMode] = useState<string>("");
  const [sessionReady, setSessionReady] = useState(false);

  const directorStyles: DirectorStyle[] = [
    {
      id: "nolan",
      name: "Christopher Nolan",
      description: "Non-linear storytelling, psychological depth, reality-bending narratives",
      cinematography: {
        colorPalette: ["#1a1a1a", "#f4f4f4", "#b8860b", "#4682b4"],
        lighting: "stark",
        cameraMovement: "sweeping",
        visualMetaphors: ["mirrors", "time", "memory", "dreams"]
      },
      pacing: "contemplative",
      themes: ["time", "memory", "identity", "reality"]
    },
    {
      id: "tarantino",
      name: "Quentin Tarantino",
      description: "Sharp dialogue, non-linear narrative, stylized violence, pop culture",
      cinematography: {
        colorPalette: ["#8b0000", "#ffd700", "#000000", "#ffffff"],
        lighting: "golden-hour",
        cameraMovement: "static",
        visualMetaphors: ["blood", "music", "revenge", "honor"]
      },
      pacing: "explosive",
      themes: ["revenge", "honor", "violence", "redemption"]
    },
    {
      id: "malick",
      name: "Terrence Malick",
      description: "Philosophical poetry, nature imagery, transcendent beauty, inner voice",
      cinematography: {
        colorPalette: ["#228b22", "#ffd700", "#87ceeb", "#daa520"],
        lighting: "golden-hour",
        cameraMovement: "fluid",
        visualMetaphors: ["nature", "light", "water", "wind"]
      },
      pacing: "slow-burn",
      themes: ["nature", "spirituality", "existence", "love"]
    },
    {
      id: "kubrick",
      name: "Stanley Kubrick",
      description: "Perfectionist symmetry, psychological horror, cold precision, visual mastery",
      cinematography: {
        colorPalette: ["#ffffff", "#000000", "#ff0000", "#c0c0c0"],
        lighting: "stark",
        cameraMovement: "static",
        visualMetaphors: ["symmetry", "isolation", "madness", "control"]
      },
      pacing: "contemplative",
      themes: ["madness", "isolation", "power", "humanity"]
    }
  ];

  const archetypes: PlayerArchetype[] = [
    {
      id: "martyr",
      name: "Martyr",
      description: "One who sacrifices everything for a greater cause",
      traits: ["Selfless", "Determined", "Inspiring", "Tragic"],
      progressPercent: 0
    },
    {
      id: "tyrant",
      name: "Tyrant",
      description: "One who rules through fear and absolute power",
      traits: ["Commanding", "Ruthless", "Strategic", "Feared"],
      progressPercent: 0
    },
    {
      id: "ghost",
      name: "Ghost",
      description: "One who operates from the shadows, leaving no trace",
      traits: ["Mysterious", "Elusive", "Calculating", "Haunting"],
      progressPercent: 0
    },
    {
      id: "redeemer",
      name: "Redeemer",
      description: "One who seeks to right the wrongs of the past",
      traits: ["Compassionate", "Just", "Hopeful", "Healing"],
      progressPercent: 0
    }
  ];

  const movies = [
    "The Maltese Falcon",
    "Casablanca",
    "Blade Runner 2049",
    "The Godfather",
    "Lawrence of Arabia",
    "2001: A Space Odyssey",
    "Vertigo"
  ];

  const formats = [
    { id: "prequel", name: "Prequel", description: "Before the original story" },
    { id: "sequel", name: "Sequel", description: "After the original story" },
    { id: "remake", name: "Remake", description: "Retelling with modern sensibilities" },
    { id: "reimagining", name: "Reimagining", description: "Complete creative reinvention" }
  ];

  const narrativeModes = [
    { id: "full", name: "Full Immersion", description: "All narrative systems active - emotional feedback, butterfly effects, moral irony, timeline echoes" },
    { id: "focused", name: "Focused Journey", description: "Core story experience with selective advanced systems" }
  ];

  useEffect(() => {
    setSessionReady(selectedMovie && selectedDirector && selectedFormat && narrativeMode);
  }, [selectedMovie, selectedDirector, selectedFormat, narrativeMode]);

  const handleBeginMythmaking = () => {
    if (sessionReady) {
      // Initialize player with archetype tracking
      const enhancedPlayer = {
        ...currentPlayer,
        name: currentPlayer?.name || "The Protagonist",
        initials: currentPlayer?.initials || "TP"
      };
      
      if (enhancedPlayer) {
        setCurrentPlayer(enhancedPlayer);
      }
      
      setLocation("/story");
    }
  };

  const getArchetypeIcon = (archetype: string) => {
    switch (archetype) {
      case "Martyr": return Crown;
      case "Tyrant": return Sword;
      case "Ghost": return Eye;
      case "Redeemer": return Heart;
      default: return Shield;
    }
  };

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-cinematic text-cinema-gold mb-4">
            Welcome, Myth-maker
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Enter the bleeding-edge cinematic narrative engine. You don't simulate a story — 
            you forge a living legend from your soul and the world's memory.
          </p>
        </div>

        <Tabs defaultValue="setup" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-cinema-charcoal">
            <TabsTrigger value="setup" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              Story Setup
            </TabsTrigger>
            <TabsTrigger value="systems" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              Narrative Systems
            </TabsTrigger>
            <TabsTrigger value="archetypes" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              Player Archetypes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="setup">
            <div className="grid gap-8">
              {/* Movie Selection */}
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold flex items-center">
                    <Film className="w-5 h-5 mr-2" />
                    Which movie or cinematic universe shall we enter?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedMovie} onValueChange={setSelectedMovie}>
                    <SelectTrigger className="bg-cinema-black border-gray-700">
                      <SelectValue placeholder="Choose your cinematic world..." />
                    </SelectTrigger>
                    <SelectContent className="bg-cinema-black border-gray-700">
                      {movies.map((movie) => (
                        <SelectItem key={movie} value={movie}>{movie}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Director Style */}
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold flex items-center">
                    <Camera className="w-5 h-5 mr-2" />
                    What director's style should shape the tone?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {directorStyles.map((director) => (
                      <div
                        key={director.id}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedDirector === director.id
                            ? "border-cinema-gold bg-cinema-black"
                            : "border-gray-700 bg-cinema-black hover:border-gray-600"
                        }`}
                        onClick={() => setSelectedDirector(director.id)}
                      >
                        <h3 className="text-lg font-semibold text-cinema-gold mb-2">{director.name}</h3>
                        <p className="text-gray-300 text-sm mb-3">{director.description}</p>
                        <div className="flex items-center space-x-2 mb-2">
                          <Palette className="w-4 h-4 text-gray-400" />
                          <div className="flex space-x-1">
                            {director.cinematography.colorPalette.slice(0, 4).map((color, index) => (
                              <div
                                key={index}
                                className="w-4 h-4 rounded-full border border-gray-600"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {director.themes.map((theme) => (
                            <Badge key={theme} variant="secondary" className="text-xs">
                              {theme}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Story Format */}
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold">What format?</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {formats.map((format) => (
                      <div
                        key={format.id}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all text-center ${
                          selectedFormat === format.id
                            ? "border-cinema-gold bg-cinema-black"
                            : "border-gray-700 bg-cinema-black hover:border-gray-600"
                        }`}
                        onClick={() => setSelectedFormat(format.id)}
                      >
                        <h3 className="text-lg font-semibold text-cinema-gold mb-2">{format.name}</h3>
                        <p className="text-gray-300 text-sm">{format.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Narrative Mode */}
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold">Would you like full immersion or a focused experience?</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {narrativeModes.map((mode) => (
                      <div
                        key={mode.id}
                        className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                          narrativeMode === mode.id
                            ? "border-cinema-gold bg-cinema-black"
                            : "border-gray-700 bg-cinema-black hover:border-gray-600"
                        }`}
                        onClick={() => setNarrativeMode(mode.id)}
                      >
                        <h3 className="text-lg font-semibold text-cinema-gold mb-3">{mode.name}</h3>
                        <p className="text-gray-300 text-sm">{mode.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Begin Button */}
              <div className="text-center">
                <Button
                  className={`px-12 py-6 text-xl font-cinematic ${
                    sessionReady
                      ? "bg-cinema-gold text-cinema-black hover:bg-yellow-500"
                      : "bg-gray-600 text-gray-400 cursor-not-allowed"
                  }`}
                  disabled={!sessionReady}
                  onClick={handleBeginMythmaking}
                >
                  Begin the Myth
                </Button>
                {!sessionReady && (
                  <p className="text-gray-400 text-sm mt-4">
                    Complete all selections above to begin your legend
                  </p>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="systems">
            <div className="grid gap-6">
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold">Enabled Narrative Systems</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {[
                      { name: "Emotional Feedback", description: "NPCs shift loyalty, fear, and admiration based on your actions", active: true },
                      { name: "Butterfly Effects", description: "Small acts cause long-term ripple outcomes across generations", active: true },
                      { name: "Moral Irony", description: "Unexpected or tragic consequences of good and evil actions", active: true },
                      { name: "Timeline Echoes", description: "Hauntings, dreams, and alternate pasts manifest", active: true },
                      { name: "Archetype Tracker", description: "Evolution into Martyr, Tyrant, Ghost, Redeemer, or other legends", active: true },
                      { name: "Living World Map", description: "Territories and relationships evolve with your story", active: true },
                      { name: "Legacy Stats", description: "Honor, Fear, Influence, Reputation tracking", active: true },
                      { name: "Echo Ledger", description: "Tracks choices, betrayals, regrets for future consequences", active: true },
                      { name: "Generational Echoes", description: "Children and NPCs reflect your legend across time", active: true }
                    ].map((system, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-cinema-black rounded-lg">
                        <div>
                          <h3 className="text-cinema-gold font-semibold">{system.name}</h3>
                          <p className="text-gray-300 text-sm">{system.description}</p>
                        </div>
                        <Badge className={system.active ? "bg-green-600" : "bg-gray-600"}>
                          {system.active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold">Companion Modules</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {[
                      { name: "Combat Director", description: "Emotionally-driven tactical combat with moral weight", trigger: "Call the Combat Director" },
                      { name: "Lore Archivist", description: "Manages world-building, legends, memory, history", trigger: "Let the Archivist speak" },
                      { name: "Cinematographer", description: "Adjusts visual metaphor, tone, pacing, transitions", trigger: "Darken the lens" },
                      { name: "Guilt & Forgiveness Engine", description: "Tracks unresolved emotional weight and moral trauma", trigger: "Let me speak with the past" },
                      { name: "Dream & Prophecy Module", description: "Mythic visions, future echoes, and lost memories", trigger: "Let me dream" }
                    ].map((module, index) => (
                      <div key={index} className="p-4 bg-cinema-black rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-cinema-gold font-semibold">{module.name}</h3>
                          <Badge variant="outline" className="border-cinema-gold text-cinema-gold">Available</Badge>
                        </div>
                        <p className="text-gray-300 text-sm mb-2">{module.description}</p>
                        <code className="text-xs text-gray-400 bg-gray-900 px-2 py-1 rounded">
                          Trigger: "{module.trigger}"
                        </code>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="archetypes">
            <div className="grid gap-6">
              <Card className="bg-cinema-charcoal border-gray-800">
                <CardHeader>
                  <CardTitle className="text-cinema-gold">Player Archetypes</CardTitle>
                  <p className="text-gray-300">Your choices will evolve you into one of these legendary forms</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {archetypes.map((archetype) => {
                      const ArchetypeIcon = getArchetypeIcon(archetype.name);
                      return (
                        <div key={archetype.id} className="p-6 bg-cinema-black rounded-lg border border-gray-700">
                          <div className="flex items-center mb-4">
                            <div className="w-12 h-12 bg-cinema-gold rounded-full flex items-center justify-center mr-4">
                              <ArchetypeIcon className="w-6 h-6 text-cinema-black" />
                            </div>
                            <div>
                              <h3 className="text-xl font-cinematic text-cinema-gold">{archetype.name}</h3>
                              <p className="text-gray-300 text-sm">{archetype.description}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <h4 className="text-cinema-gold font-semibold">Traits:</h4>
                            <div className="flex flex-wrap gap-2">
                              {archetype.traits.map((trait) => (
                                <Badge key={trait} variant="secondary" className="text-xs">
                                  {trait}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}