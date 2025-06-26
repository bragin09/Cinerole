import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Volume2, Play, Mic, Settings, RefreshCw } from "lucide-react";

interface Voice {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
}

export function VoiceTestControls() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [testText, setTestText] = useState("Hello! This is a test of the voice synthesis system.");
  const [isPlaying, setIsPlaying] = useState(false);
  const [pitch, setPitch] = useState([1.0]);
  const [rate, setRate] = useState([1.0]);
  const [volume, setVolume] = useState([0.8]);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    checkSpeechSupport();
    loadVoices();
  }, []);

  const checkSpeechSupport = () => {
    const supported = 'speechSynthesis' in window;
    setIsSupported(supported);
    
    if (!supported) {
      console.warn('Speech synthesis not supported in this browser');
    }
  };

  const loadVoices = () => {
    if (!('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const availableVoices = speechSynthesis.getVoices().map(voice => ({
        name: voice.name,
        lang: voice.lang,
        localService: voice.localService,
        default: voice.default
      }));
      
      console.log('Loaded voices:', availableVoices.length);
      setVoices(availableVoices);
      
      // Auto-select first English voice
      const englishVoice = availableVoices.find(v => v.lang.includes('en'));
      if (englishVoice && !selectedVoice) {
        setSelectedVoice(englishVoice.name);
      }
    };

    // Try to load voices immediately
    updateVoices();

    // Also listen for the voiceschanged event
    speechSynthesis.addEventListener('voiceschanged', updateVoices);
    
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  };

  const testVoice = async () => {
    if (!isSupported || isPlaying) return;

    setIsPlaying(true);

    try {
      // Cancel any existing speech
      speechSynthesis.cancel();
      
      await new Promise(resolve => setTimeout(resolve, 100));

      const utterance = new SpeechSynthesisUtterance(testText);
      utterance.pitch = pitch[0];
      utterance.rate = rate[0];
      utterance.volume = volume[0];

      // Find and set the selected voice
      if (selectedVoice) {
        const voice = speechSynthesis.getVoices().find(v => v.name === selectedVoice);
        if (voice) {
          utterance.voice = voice;
        }
      }

      utterance.onstart = () => {
        console.log('Voice test started');
      };

      utterance.onend = () => {
        console.log('Voice test completed');
        setIsPlaying(false);
      };

      utterance.onerror = (event) => {
        console.error('Voice test error:', event.error);
        setIsPlaying(false);
      };

      speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Voice test failed:', error);
      setIsPlaying(false);
    }
  };

  const refreshVoices = () => {
    speechSynthesis.cancel();
    setVoices([]);
    setSelectedVoice("");
    setTimeout(loadVoices, 100);
  };

  if (!isSupported) {
    return (
      <Card className="p-6 bg-red-900/20 border-red-500/30">
        <div className="text-center">
          <Mic className="h-8 w-8 text-red-400 mx-auto mb-3" />
          <h3 className="text-red-300 font-semibold mb-2">Speech Synthesis Not Supported</h3>
          <p className="text-red-200 text-sm">
            Your browser doesn't support speech synthesis. Please try a modern browser like Chrome, Firefox, or Safari.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-cinema-charcoal/80 border-cinema-gold/30">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mic className="h-5 w-5 text-cinema-gold" />
            <span className="font-semibold text-cinema-cream">Voice System Test</span>
            <Badge className={voices.length > 0 ? "bg-green-600" : "bg-yellow-600"}>
              {voices.length} voices
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refreshVoices}
              disabled={isPlaying}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            
            <Button
              onClick={testVoice}
              disabled={isPlaying || !selectedVoice}
              className="bg-cinema-gold text-cinema-charcoal hover:bg-cinema-gold/80"
            >
              {isPlaying ? (
                <>
                  <Volume2 className="h-4 w-4 mr-2 animate-pulse" />
                  Playing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Test Voice
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Voice Selection */}
        <div className="space-y-3">
          <label className="text-cinema-cream font-medium">Select Voice:</label>
          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a voice..." />
            </SelectTrigger>
            <SelectContent>
              {voices.map((voice) => (
                <SelectItem key={voice.name} value={voice.name}>
                  <div className="flex items-center gap-2">
                    <span>{voice.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {voice.lang}
                    </Badge>
                    {voice.localService && (
                      <Badge variant="outline" className="text-xs bg-green-600">
                        Local
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Test Text */}
        <div className="space-y-3">
          <label className="text-cinema-cream font-medium">Test Text:</label>
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full p-3 bg-cinema-navy border border-cinema-gold/30 rounded-md text-cinema-cream resize-none"
            rows={3}
            placeholder="Enter text to test voice synthesis..."
          />
        </div>

        {/* Voice Parameters */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-cinema-cream text-sm">
              Pitch: {pitch[0].toFixed(1)}
            </label>
            <Slider
              value={pitch}
              onValueChange={setPitch}
              min={0.1}
              max={2.0}
              step={0.1}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-cinema-cream text-sm">
              Rate: {rate[0].toFixed(1)}
            </label>
            <Slider
              value={rate}
              onValueChange={setRate}
              min={0.1}
              max={2.0}
              step={0.1}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-cinema-cream text-sm">
              Volume: {Math.round(volume[0] * 100)}%
            </label>
            <Slider
              value={volume}
              onValueChange={setVolume}
              min={0.0}
              max={1.0}
              step={0.1}
              className="w-full"
            />
          </div>
        </div>

        {/* Voice Info */}
        {selectedVoice && (
          <div className="border-t border-cinema-gold/20 pt-4">
            <div className="text-sm text-gray-400">
              <div>Selected: <span className="text-cinema-cream">{selectedVoice}</span></div>
              <div className="mt-1">
                System Status: <span className="text-cinema-gold">
                  {speechSynthesis.speaking ? "Speaking" : 
                   speechSynthesis.pending ? "Pending" : "Ready"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Troubleshooting */}
        {voices.length === 0 && (
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
            <h4 className="text-yellow-300 font-medium mb-2">No Voices Available</h4>
            <div className="text-yellow-200 text-sm space-y-1">
              <p>• Try refreshing the page</p>
              <p>• Check if your browser supports speech synthesis</p>
              <p>• On mobile, voices may take time to load</p>
              <p>• Some browsers require user interaction first</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}