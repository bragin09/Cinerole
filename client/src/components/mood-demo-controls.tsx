import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateMoodPalette, applyMoodPalette, directorMoodProfiles } from "@/lib/mood-palette";
import type { EmotionalState } from "@shared/schema";

interface MoodDemoControlsProps {
  onEmotionalStateChange?: (state: EmotionalState) => void;
  onDirectorStyleChange?: (style: string) => void;
}

export function MoodDemoControls({ onEmotionalStateChange, onDirectorStyleChange }: MoodDemoControlsProps) {
  const [emotionalState, setEmotionalState] = useState<EmotionalState>({
    suspicion: 30,
    trust: 60,
    determination: 70,
    fear: 20,
    confidence: 80,
    honor: 65,
    influence: 45,
    reputation: 55
  });

  const [selectedDirector, setSelectedDirector] = useState("nolan");

  const handleEmotionChange = (emotion: keyof EmotionalState, value: number[]) => {
    const newState = { ...emotionalState, [emotion]: value[0] };
    setEmotionalState(newState);
    
    // Apply mood palette immediately
    const palette = calculateMoodPalette(newState, selectedDirector);
    applyMoodPalette(palette);
    
    onEmotionalStateChange?.(newState);
  };

  const handleDirectorChange = (director: string) => {
    setSelectedDirector(director);
    
    // Apply new director's palette
    const palette = calculateMoodPalette(emotionalState, director);
    applyMoodPalette(palette);
    
    onDirectorStyleChange?.(director);
  };

  const presetScenarios = [
    {
      name: "Intense Suspicion",
      state: { suspicion: 90, trust: 10, determination: 60, fear: 70, confidence: 30, honor: 40, influence: 20, reputation: 25 }
    },
    {
      name: "Growing Trust",
      state: { suspicion: 15, trust: 85, determination: 70, fear: 10, confidence: 80, honor: 75, influence: 60, reputation: 70 }
    },
    {
      name: "Rising Fear",
      state: { suspicion: 60, trust: 20, determination: 30, fear: 90, confidence: 15, honor: 50, influence: 25, reputation: 35 }
    },
    {
      name: "Legendary Moment",
      state: { suspicion: 20, trust: 80, determination: 95, fear: 5, confidence: 90, honor: 95, influence: 85, reputation: 90 }
    }
  ];

  const applyPreset = (preset: typeof presetScenarios[0]) => {
    setEmotionalState(preset.state);
    const palette = calculateMoodPalette(preset.state, selectedDirector);
    applyMoodPalette(palette);
    onEmotionalStateChange?.(preset.state);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Mood Palette Demo Controls</CardTitle>
        <CardDescription>
          Adjust emotional states and director styles to see the interface colors change in real-time
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Director Style Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Director Style</label>
          <Select value={selectedDirector} onValueChange={handleDirectorChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(directorMoodProfiles).map((director) => (
                <SelectItem key={director.id} value={director.id}>
                  {director.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Emotional State Sliders */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">Emotional Dimensions</h4>
          
          {Object.entries(emotionalState).map(([emotion, value]) => (
            <div key={emotion} className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm capitalize">{emotion}</label>
                <span className="text-sm text-muted-foreground">{value}%</span>
              </div>
              <Slider
                value={[value]}
                onValueChange={(val) => handleEmotionChange(emotion as keyof EmotionalState, val)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          ))}
        </div>

        {/* Preset Scenarios */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Preset Scenarios</h4>
          <div className="grid grid-cols-2 gap-2">
            {presetScenarios.map((preset) => (
              <Button
                key={preset.name}
                variant="outline"
                size="sm"
                onClick={() => applyPreset(preset)}
                className="text-xs"
              >
                {preset.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Current Palette Preview */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Current Palette</h4>
          <div className="grid grid-cols-4 gap-2">
            <div 
              className="h-8 rounded border"
              style={{ backgroundColor: 'var(--mood-primary)' }}
              title="Primary"
            />
            <div 
              className="h-8 rounded border"
              style={{ backgroundColor: 'var(--mood-secondary)' }}
              title="Secondary"
            />
            <div 
              className="h-8 rounded border"
              style={{ backgroundColor: 'var(--mood-accent)' }}
              title="Accent"
            />
            <div 
              className="h-8 rounded border"
              style={{ backgroundColor: 'var(--mood-highlight)' }}
              title="Highlight"
            />
          </div>
        </div>

      </CardContent>
    </Card>
  );
}