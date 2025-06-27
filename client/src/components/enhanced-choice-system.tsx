import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Pen, Sparkles, Zap, Shield, Heart, Sword } from "lucide-react";
import type { Choice } from "@shared/schema";

interface EnhancedChoiceSystemProps {
  choices: Choice[];
  onChoiceSelect: (choice: Choice) => void;
  isLoading?: boolean;
  allowCustomInput?: boolean;
}

export function EnhancedChoiceSystem({ 
  choices, 
  onChoiceSelect, 
  isLoading = false,
  allowCustomInput = true 
}: EnhancedChoiceSystemProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customChoiceText, setCustomChoiceText] = useState("");
  const [customChoiceDescription, setCustomChoiceDescription] = useState("");
  const [isProcessingCustomChoice, setIsProcessingCustomChoice] = useState(false);

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case "low": return <Shield className="h-4 w-4" />;
      case "medium": return <Zap className="h-4 w-4" />;
      case "high": return <Sword className="h-4 w-4" />;
      default: return <Heart className="h-4 w-4" />;
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "low": return "border-green-500 text-green-400";
      case "medium": return "border-yellow-500 text-yellow-400";
      case "high": return "border-red-500 text-red-400";
      default: return "border-purple-500 text-purple-400";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "analytical": return "🧠";
      case "diplomatic": return "🤝";
      case "aggressive": return "⚔️";
      case "passive": return "🛡️";
      case "mythic": return "⭐";
      case "sacrificial": return "💝";
      default: return "🎭";
    }
  };

  const handleCustomChoice = async () => {
    if (!customChoiceText.trim() || isProcessingCustomChoice) return;

    setIsProcessingCustomChoice(true);
    try {
      // Enhance the custom choice using AI
      const response = await fetch('/api/choices/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customText: customChoiceText.trim(),
          sceneContext: "Player-created choice in interactive narrative"
        })
      });

      if (response.ok) {
        const enhancedChoice = await response.json();
        enhancedChoice.id = `custom_${Date.now()}`;
        enhancedChoice.text = customChoiceText.trim();
        if (customChoiceDescription.trim()) {
          enhancedChoice.description = customChoiceDescription.trim();
        }
        console.log('Enhanced choice created, calling onChoiceSelect:', enhancedChoice);
        onChoiceSelect(enhancedChoice);
        
        // Add a brief delay to show success before closing
        await new Promise(resolve => setTimeout(resolve, 500));
      } else {
        console.log('AI enhancement failed, using fallback choice');
        // Fallback to basic custom choice if AI enhancement fails
        const customChoice: Choice = {
          id: `custom_${Date.now()}`,
          text: customChoiceText.trim(),
          description: customChoiceDescription.trim() || "A custom path forged by your own will",
          riskLevel: "medium",
          type: "mythic",
          emotionalImpact: {
            determination: 15,
            confidence: 10,
            influence: 5
          },
          butterflyEffect: {
            shortTerm: "Your unique approach creates immediate ripples",
            longTerm: "This original choice shapes your legend in unexpected ways",
            generationalEcho: "Future generations will remember this moment of pure creativity"
          },
          moralWeight: "heavy"
        };
        onChoiceSelect(customChoice);
      }
    } catch (error) {
      console.error('Failed to enhance custom choice:', error);
      // Fallback to basic custom choice
      const customChoice: Choice = {
        id: `custom_${Date.now()}`,
        text: customChoiceText.trim(),
        description: customChoiceDescription.trim() || "A custom path forged by your own will",
        riskLevel: "medium",
        type: "mythic",
        emotionalImpact: {
          determination: 15,
          confidence: 10,
          influence: 5
        },
        butterflyEffect: {
          shortTerm: "Your unique approach creates immediate ripples",
          longTerm: "This original choice shapes your legend in unexpected ways",
          generationalEcho: "Future generations will remember this moment of pure creativity"
        },
        moralWeight: "heavy"
      };
      onChoiceSelect(customChoice);
      
      // Add a brief delay to show success before closing
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      console.log('Closing custom choice dialog and resetting form');
      setIsProcessingCustomChoice(false);
      setShowCustomInput(false);
      setCustomChoiceText("");
      setCustomChoiceDescription("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-cinema-gold mb-2">Choose Your Path</h3>
        <p className="text-gray-400">Every choice shapes your legend and echoes through generations</p>
      </div>

      {/* Predefined Choices */}
      <div className="grid gap-4">
        {choices.map((choice, index) => (
          <Card 
            key={choice.id} 
            className={`bg-gray-800/80 border-gray-600 hover:border-cinema-gold/70 transition-all duration-300 cursor-pointer transform hover:scale-105 shadow-lg hover:shadow-cinema-gold/20 ${
              isLoading ? 'opacity-50 pointer-events-none' : ''
            }`}
            onClick={() => !isLoading && onChoiceSelect(choice)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-white font-semibold mb-3 flex items-center leading-relaxed">
                    <span className="text-2xl mr-3">{getTypeIcon(choice.type)}</span>
                    {choice.text}
                  </CardTitle>
                  <CardDescription className="text-gray-200 text-base leading-relaxed">
                    {choice.description}
                  </CardDescription>
                </div>
                <div className="flex flex-col items-end space-y-2 ml-4">
                  <Badge 
                    variant="outline" 
                    className={`${getRiskColor(choice.riskLevel)} border-opacity-80 font-medium`}
                  >
                    {getRiskIcon(choice.riskLevel)}
                    <span className="ml-1 capitalize">{choice.riskLevel} Risk</span>
                  </Badge>
                  <Badge variant="outline" className="border-gray-400 text-gray-200 capitalize font-medium">
                    {choice.type}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {/* Emotional Impact */}
                {Object.keys(choice.emotionalImpact).length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Emotional Impact</h4>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(choice.emotionalImpact).map(([emotion, value]) => (
                        <Badge 
                          key={emotion} 
                          variant="secondary" 
                          className={`text-xs font-medium ${
                            value > 0 ? 'bg-green-800/40 text-green-300 border-green-600/50' : 'bg-red-800/40 text-red-300 border-red-600/50'
                          }`}
                        >
                          {emotion} {value > 0 ? '+' : ''}{value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Butterfly Effect Preview */}
                {choice.butterflyEffect && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Consequences</h4>
                    <p className="text-sm text-gray-300 italic leading-relaxed">
                      "{choice.butterflyEffect.shortTerm}"
                    </p>
                  </div>
                )}

                {/* Moral Weight */}
                {choice.moralWeight && (
                  <div className="flex items-center justify-end">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        choice.moralWeight === 'legendary' ? 'border-purple-500 text-purple-400' :
                        choice.moralWeight === 'heavy' ? 'border-orange-500 text-orange-400' :
                        'border-blue-500 text-blue-400'
                      }`}
                    >
                      {choice.moralWeight === 'legendary' ? '⭐' : 
                       choice.moralWeight === 'heavy' ? '⚖️' : '🤲'} {choice.moralWeight}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator className="bg-cinema-gold/20" />

      {/* Custom Choice Option */}
      {allowCustomInput && (
        <div className="space-y-4">
          {!showCustomInput ? (
            <Button
              onClick={() => setShowCustomInput(true)}
              variant="outline"
              className="w-full py-6 border-cinema-gold/30 hover:border-cinema-gold hover:bg-cinema-gold/10 text-cinema-gold hover:text-cinema-black transition-colors"
              disabled={isLoading}
            >
              <Pen className="h-5 w-5 mr-2 text-cinema-gold" />
              <span className="text-lg font-semibold text-cinema-gold">Forge Your Own Path</span>
              <Sparkles className="h-5 w-5 ml-2 text-cinema-gold" />
            </Button>
          ) : (
            <Card className="bg-gray-800/50 border-cinema-gold/30">
              <CardHeader>
                <CardTitle className="text-xl text-cinema-gold flex items-center">
                  <Pen className="h-6 w-6 mr-2" />
                  Create Your Custom Choice
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Write your own action and shape your legend in a completely unique way
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">
                    Your Action
                  </label>
                  <Input
                    placeholder="e.g., Challenge the villain to single combat, Seek ancient wisdom from the oracle..."
                    value={customChoiceText}
                    onChange={(e) => setCustomChoiceText(e.target.value)}
                    className="bg-gray-900/50 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-500"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">
                    Description (Optional)
                  </label>
                  <Textarea
                    placeholder="Describe the motivation or details behind your choice..."
                    value={customChoiceDescription}
                    onChange={(e) => setCustomChoiceDescription(e.target.value)}
                    className="bg-gray-900/50 border-gray-600 focus:border-cinema-gold min-h-[80px] text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={handleCustomChoice}
                    disabled={!customChoiceText.trim() || isLoading || isProcessingCustomChoice}
                    className="flex-1 bg-cinema-gold hover:bg-yellow-600 text-black font-semibold disabled:bg-gray-600 disabled:text-gray-400"
                  >
                    {isProcessingCustomChoice ? (
                      <div className="flex items-center">
                        <div className="animate-spin w-4 h-4 border-2 border-black border-t-transparent rounded-full mr-2"></div>
                        Creating Choice...
                      </div>
                    ) : (
                      "Make This Choice"
                    )}
                  </Button>
                  <Button
                    onClick={() => setShowCustomInput(false)}
                    variant="outline"
                    className="border-gray-600 hover:border-gray-500 text-gray-300 hover:text-white"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}