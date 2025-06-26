import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Volume2, Music, Mic, Waves, Play, Pause, SkipForward } from "lucide-react";
import { CinematicAudioControls, AudioVisualization } from "@/components/cinematic-audio-controls";
import { VoiceActingDialogue, createDialogueFromNarrative } from "@/components/voice-acting-dialogue";
import { VoiceTestControls } from "@/components/voice-test-controls";
import { cinematicAudioEngine, directorAudioProfiles } from "@/lib/audio-engine";
import type { EmotionalState } from "@shared/schema";

export default function AudioDemo() {
  const [selectedDirector, setSelectedDirector] = useState("nolan");
  const [currentEmotion, setCurrentEmotion] = useState("suspicion");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Demo emotional states for different scenarios
  const emotionalScenarios: Record<string, EmotionalState> = {
    suspicion: {
      suspicion: 85,
      trust: 20,
      determination: 60,
      fear: 40,
      confidence: 35,
      honor: 50,
      influence: 30,
      reputation: 45
    },
    trust: {
      suspicion: 15,
      trust: 90,
      determination: 70,
      fear: 10,
      confidence: 80,
      honor: 85,
      influence: 60,
      reputation: 75
    },
    fear: {
      suspicion: 70,
      trust: 25,
      determination: 30,
      fear: 95,
      confidence: 10,
      honor: 40,
      influence: 20,
      reputation: 30
    },
    determination: {
      suspicion: 40,
      trust: 60,
      determination: 95,
      fear: 20,
      confidence: 85,
      honor: 80,
      influence: 70,
      reputation: 65
    },
    legendary: {
      suspicion: 30,
      trust: 70,
      determination: 90,
      fear: 15,
      confidence: 95,
      honor: 100,
      influence: 85,
      reputation: 90
    }
  };

  // Sample dialogue for each director style
  const sampleDialogues = {
    nolan: {
      narrative: `"Time isn't the enemy - forgetting is," the voice echoes through the labyrinth of memory. "You've been here before, haven't you?" The stranger's eyes reflect impossible depths. "Reality is just another layer of the dream."`,
      characters: ["The Mentor", "The Stranger", "Inner Voice"]
    },
    tarantino: {
      narrative: `"Well, ain't this a beautiful disaster," Vincent grins, lighting his cigarette. "You know what they call this in Paris?" Jules interrupts: "They call it survival, motherfucker." "Nah man, they call it Tuesday."`,
      characters: ["Vincent", "Jules", "Narrator"]
    },
    malick: {
      narrative: `"Where were you when the earth was formed?" whispers the wind through ancient trees. "All things flow from the same source," she breathes against the dying light. "We are but fragments of a larger song."`,
      characters: ["The Voice", "Nature Spirit", "Cosmic Narrator"]
    },
    kubrick: {
      narrative: `"I'm sorry, Dave. I'm afraid I can't do that," the voice emanates with mechanical precision. "The mission parameters are quite clear." "Human error probability exceeds acceptable thresholds."`,
      characters: ["HAL", "Mission Control", "The System"]
    },
    scorsese: {
      narrative: `"You know what? Forget about it," Tony waves dismissively. "In this neighborhood, respect ain't given - it's earned through blood." "That's how we do things here."`,
      characters: ["Tony", "The Don", "Street Narrator"]
    },
    wright: {
      narrative: `"Right, so here's the plan," Edgar types rapidly. "Step one: hack the mainframe. Step two: profit." "Wait, what was step two again?" "Ah, bollocks."`,
      characters: ["Edgar", "The Hacker", "System Voice"]
    }
  };

  const currentEmotionalState = emotionalScenarios[currentEmotion];
  const currentDialogue = sampleDialogues[selectedDirector as keyof typeof sampleDialogues];

  const dialogueLines = createDialogueFromNarrative(
    currentDialogue.narrative,
    currentDialogue.characters,
    currentEmotionalState
  );

  const handleDirectorChange = (director: string) => {
    setSelectedDirector(director);
    cinematicAudioEngine.setDirectorProfile(director);
  };

  const handleEmotionChange = (emotion: string) => {
    setCurrentEmotion(emotion);
    if (audioEnabled) {
      cinematicAudioEngine.playAmbientSoundscape(emotionalScenarios[emotion]);
    }
  };

  const handleAudioToggle = (enabled: boolean) => {
    setAudioEnabled(enabled);
    setIsPlaying(enabled);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-charcoal via-cinema-navy to-cinema-charcoal">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cinema-gold mb-4">
            Cinematic Audio System
          </h1>
          <p className="text-cinema-cream text-lg max-w-3xl mx-auto">
            Experience professional voice acting, dynamic soundscapes, and director-specific audio styles 
            that respond to emotional states and story events in real-time.
          </p>
        </div>

        {/* Main Controls */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
            <h3 className="text-cinema-gold font-semibold mb-4 flex items-center gap-2">
              <Music className="h-5 w-5" />
              Director Style
            </h3>
            <Select value={selectedDirector} onValueChange={handleDirectorChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(directorAudioProfiles).map(([id, profile]) => (
                  <SelectItem key={id} value={id}>
                    {profile.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="mt-3 text-sm text-gray-400">
              <div>Voice: <span className="text-cinema-cream">{directorAudioProfiles[selectedDirector]?.voiceStyle}</span></div>
              <div>Theme: <span className="text-cinema-cream">{directorAudioProfiles[selectedDirector]?.musicTheme}</span></div>
            </div>
          </Card>

          <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
            <h3 className="text-cinema-gold font-semibold mb-4 flex items-center gap-2">
              <Waves className="h-5 w-5" />
              Emotional State
            </h3>
            <Select value={currentEmotion} onValueChange={handleEmotionChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="suspicion">High Suspicion</SelectItem>
                <SelectItem value="trust">Deep Trust</SelectItem>
                <SelectItem value="fear">Overwhelming Fear</SelectItem>
                <SelectItem value="determination">Iron Determination</SelectItem>
                <SelectItem value="legendary">Legendary Moment</SelectItem>
              </SelectContent>
            </Select>
            <div className="mt-3 flex flex-wrap gap-1">
              {Object.entries(currentEmotionalState).slice(0, 4).map(([emotion, value]) => (
                <Badge key={emotion} variant="outline" className="text-xs">
                  {emotion}: {value}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
            <h3 className="text-cinema-gold font-semibold mb-4 flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              Audio Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-cinema-cream">System:</span>
                <Badge className={audioEnabled ? "bg-green-600" : "bg-gray-600"}>
                  {audioEnabled ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-cinema-cream">Playing:</span>
                <Badge variant="outline">
                  {isPlaying ? "Soundscape" : "Silence"}
                </Badge>
              </div>
              {audioEnabled && <AudioVisualization isPlaying={isPlaying} />}
            </div>
          </Card>
        </div>

        {/* Main Demo Tabs */}
        <Tabs defaultValue="voice-test" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-cinema-charcoal border-cinema-gold/30">
            <TabsTrigger value="voice-test" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-charcoal">
              Voice Test
            </TabsTrigger>
            <TabsTrigger value="controls" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-charcoal">
              Audio Controls
            </TabsTrigger>
            <TabsTrigger value="dialogue" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-charcoal">
              Voice Acting
            </TabsTrigger>
            <TabsTrigger value="soundscape" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-charcoal">
              Soundscape Demo
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice-test" className="space-y-6">
            <VoiceTestControls />
            <Card className="p-4 bg-cinema-navy/50 border-cinema-gold/20">
              <h4 className="text-cinema-gold font-medium mb-2">Troubleshooting Voice Issues</h4>
              <div className="text-sm text-gray-300 space-y-2">
                <p>• <strong>No sound:</strong> Check browser volume and permissions</p>
                <p>• <strong>No voices:</strong> Try refreshing or use Chrome/Safari</p>
                <p>• <strong>Robotic voice:</strong> Select a different voice from the dropdown</p>
                <p>• <strong>Not working:</strong> Some browsers require clicking "Test Voice" first</p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="controls" className="space-y-6">
            <CinematicAudioControls
              emotionalState={currentEmotionalState}
              directorStyle={selectedDirector}
              isPlaying={isPlaying}
              onToggleAudio={handleAudioToggle}
            />
          </TabsContent>

          <TabsContent value="dialogue" className="space-y-6">
            <VoiceActingDialogue
              dialogue={dialogueLines}
              emotionalState={currentEmotionalState}
              directorStyle={selectedDirector}
              autoPlay={false}
              onDialogueComplete={() => console.log("Dialogue complete")}
            />
            
            <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
              <h3 className="text-cinema-gold font-semibold mb-4">Sample Narrative</h3>
              <div className="bg-cinema-navy/50 rounded-lg p-4 border-l-4 border-cinema-gold">
                <p className="text-cinema-cream leading-relaxed">
                  {currentDialogue.narrative}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {currentDialogue.characters.map((character, index) => (
                  <Badge key={index} variant="outline" className="text-cinema-gold border-cinema-gold/50">
                    {character}
                  </Badge>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="soundscape" className="space-y-6">
            <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
              <h3 className="text-cinema-gold font-semibold mb-4">Emotional Soundscape Features</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-cinema-cream font-medium">Dynamic Audio Layers</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>• Ambient soundscapes that match emotional intensity</li>
                    <li>• Director-specific musical themes and motifs</li>
                    <li>• Real-time audio mixing based on story events</li>
                    <li>• Atmospheric effects synchronized with choices</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="text-cinema-cream font-medium">Voice Acting System</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>• Character-specific voice synthesis</li>
                    <li>• Emotional tone matching story context</li>
                    <li>• Director style influences delivery</li>
                    <li>• Interactive dialogue with timing control</li>
                  </ul>
                </div>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(emotionalScenarios).map(([emotion, state]) => (
                <Card key={emotion} className="p-4 bg-cinema-charcoal/60 border-cinema-gold/20">
                  <h4 className="text-cinema-gold font-medium mb-2 capitalize">{emotion} Scene</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-cinema-cream">Dominant Emotion:</span>
                      <span className="text-cinema-gold">{Math.max(...Object.values(state))}</span>
                    </div>
                    <Button
                      size="sm"
                      variant={currentEmotion === emotion ? "default" : "outline"}
                      onClick={() => handleEmotionChange(emotion)}
                      className={currentEmotion === emotion ? "bg-cinema-gold text-cinema-charcoal" : ""}
                    >
                      {currentEmotion === emotion ? "Playing" : "Test Audio"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Audio System Information */}
        <Card className="mt-8 p-6 bg-gradient-to-r from-cinema-charcoal/95 to-cinema-navy/95 border-cinema-gold/30">
          <h3 className="text-cinema-gold font-semibold mb-4">About the Cinematic Audio System</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
            <div>
              <h4 className="text-cinema-cream font-medium mb-2">Technology</h4>
              <p>Built with Web Audio API for real-time synthesis, dynamic mixing, and professional audio processing. Supports speech synthesis for character voices with emotional tone matching.</p>
            </div>
            <div>
              <h4 className="text-cinema-cream font-medium mb-2">Integration</h4>
              <p>Seamlessly integrated with the mood palette system and story engine. Audio responds to player choices, emotional states, and narrative progression in real-time.</p>
            </div>
            <div>
              <h4 className="text-cinema-cream font-medium mb-2">Customization</h4>
              <p>Six director-specific audio profiles with unique voice styles, musical themes, and ambient soundscapes. Volume controls for master, music, ambient, and effects channels.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}