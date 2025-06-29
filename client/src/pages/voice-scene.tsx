import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Volume2, Mic, MicOff, Play, Pause, MessageSquare, Camera, Users } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface VoiceSceneMessage {
  id: string;
  type: "scene" | "character" | "player";
  content: string;
  character?: string;
  audioUrl?: string;
  timestamp: Date;
}

interface VoiceSceneRequest {
  character: string;
  topic: string;
  playerMessage?: string;
  conversationHistory: VoiceSceneMessage[];
}

const popularCharacters = [
  { name: "Tyler Durden", movie: "Fight Club", description: "Charismatic anarchist philosopher" },
  { name: "Anton Chigurh", movie: "No Country for Old Men", description: "Philosophical hitman with a twisted moral code" },
  { name: "Hannibal Lecter", movie: "The Silence of the Lambs", description: "Brilliant psychiatrist and cannibalistic serial killer" },
  { name: "The Joker", movie: "The Dark Knight", description: "Chaotic criminal mastermind" },
  { name: "Scar", movie: "The Lion King", description: "Cunning, jealous lion with theatrical flair" },
  { name: "Scar (Russian)", movie: "The Lion King", description: "Хитрый, ревнивый лев с театральным стилем (русский)" },
  { name: "Rafiki", movie: "The Lion King", description: "Wise, eccentric mandrill shaman with playful humor" },
  { name: "Vito Corleone", movie: "The Godfather", description: "Powerful mafia don with traditional values" },
  { name: "Morpheus", movie: "The Matrix", description: "Wise mentor from the resistance" },
  { name: "Darth Vader", movie: "Star Wars", description: "Fallen Jedi turned Sith Lord" },
  { name: "Ellen Ripley", movie: "Alien", description: "Tough survivor fighting xenomorphs" }
];

// Character headshot icons with custom designs
const getCharacterHeadshot = (characterName: string) => {
  // Scar - Using user-provided dramatic artwork
  if (characterName === "Scar") {
    return (
      <div 
        className="w-10 h-10 rounded-full border-2 border-yellow-500 overflow-hidden shadow-xl bg-cover bg-center"
        style={{
          backgroundImage: `url('/attached_assets/Снимок экрана 2025-06-29 в 1.23.20 PM_1751228605072.png')`,
          backgroundPosition: 'center 30%'
        }}
      >
      </div>
    );
  }

  // Russian Scar - Same artwork with Russian-themed border
  if (characterName === "Scar (Russian)") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden shadow-xl bg-cover bg-center relative"
        style={{
          backgroundImage: `url('/attached_assets/Снимок экрана 2025-06-29 в 1.23.20 PM_1751228605072.png')`,
          backgroundPosition: 'center 30%'
        }}
      >
        {/* Russian flag corner indicator */}
        <div className="absolute top-0 right-0 w-3 h-3 bg-gradient-to-b from-white via-blue-600 to-red-600 rounded-bl-full opacity-90"></div>
      </div>
    );
  }

  // Rafiki - Custom SVG design
  if (characterName === "Rafiki") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-amber-400 overflow-hidden shadow-xl bg-gradient-to-br from-orange-700 to-amber-800">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Base face */}
          <ellipse cx="20" cy="22" rx="16" ry="18" fill="#8B4513" />
          {/* Face highlight */}
          <ellipse cx="20" cy="20" rx="14" ry="16" fill="#CD853F" />
          {/* Blue face markings */}
          <path d="M12 16 Q20 12 28 16 Q26 18 20 18 Q14 18 12 16" fill="#4169E1" />
          <path d="M14 24 Q20 22 26 24 Q24 26 20 26 Q16 26 14 24" fill="#4169E1" />
          {/* Eyes */}
          <circle cx="16" cy="18" r="2" fill="white" />
          <circle cx="24" cy="18" r="2" fill="white" />
          <circle cx="16" cy="18" r="1.2" fill="black" />
          <circle cx="24" cy="18" r="1.2" fill="black" />
          <circle cx="16.5" cy="17.5" r="0.3" fill="white" />
          <circle cx="24.5" cy="17.5" r="0.3" fill="white" />
          {/* Nose */}
          <ellipse cx="20" cy="22" rx="1" ry="1.5" fill="#654321" />
          {/* Mouth */}
          <path d="M18 25 Q20 27 22 25" stroke="#654321" strokeWidth="1" fill="none" />
          {/* Beard/mane */}
          <path d="M15 30 Q20 32 25 30 Q23 35 20 35 Q17 35 15 30" fill="#DEB887" />
          {/* Staff hint */}
          <rect x="32" y="8" width="2" height="12" fill="#8B4513" />
          <circle cx="33" cy="6" r="2" fill="#DAA520" />
        </svg>
      </div>
    );
  }

  // Default character avatars with color themes
  const characterColors = {
    "Tyler Durden": "bg-gradient-to-br from-red-900 via-red-800 to-red-600 text-red-400",
    "Anton Chigurh": "bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-400",
    "Hannibal Lecter": "bg-gradient-to-br from-purple-900 via-purple-800 to-purple-600 text-purple-400",
    "The Joker": "bg-gradient-to-br from-green-900 via-green-800 to-green-600 text-green-400",
    "Scar (Russian)": "bg-gradient-to-br from-red-800 via-red-700 to-amber-600 text-red-300",
    "Rafiki": "bg-gradient-to-br from-amber-800 via-orange-700 to-red-600 text-amber-300",
    "Vito Corleone": "bg-gradient-to-br from-amber-900 via-amber-800 to-amber-600 text-amber-400",
    "Morpheus": "bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 text-blue-400",
    "Darth Vader": "bg-gradient-to-br from-red-950 via-black to-red-950 text-red-400",
    "Ellen Ripley": "bg-gradient-to-br from-orange-900 via-orange-800 to-orange-600 text-orange-400"
  };

  const colorClass = characterColors[characterName as keyof typeof characterColors] || "bg-gradient-to-br from-gray-700 to-gray-900 text-gray-300";
  const initials = characterName.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <div className={`w-10 h-10 rounded-full border-2 border-cinema-gold ${colorClass} flex items-center justify-center shadow-xl`}>
      <span className="text-sm font-bold">{initials}</span>
    </div>
  );
};

// Player headshot
const getPlayerHeadshot = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-xs border-2 border-blue-400">
    YOU
  </div>
);

export default function VoiceScene() {
  const [character, setCharacter] = useState("");
  const [topic, setTopic] = useState("");
  const [playerMessage, setPlayerMessage] = useState("");
  const [conversation, setConversation] = useState<VoiceSceneMessage[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [sceneActive, setSceneActive] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechCooldown, setSpeechCooldown] = useState(false);
  const [audioInProgress, setAudioInProgress] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);
  const conversationEndRef = useRef<HTMLDivElement>(null);

  const startVoiceSceneMutation = useMutation({
    mutationFn: async (request: VoiceSceneRequest) => {
      const response = await fetch("/api/voice-scene/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });
      if (!response.ok) throw new Error("Failed to start voice scene");
      return await response.json();
    },
    onSuccess: (data) => {
      const sceneMessage: VoiceSceneMessage = {
        id: `scene-${Date.now()}`,
        type: "scene",
        content: data.sceneSetup,
        timestamp: new Date()
      };

      const characterMessage: VoiceSceneMessage = {
        id: `char-${Date.now()}`,
        type: "character",
        content: data.dialogue,
        character: data.character,
        audioUrl: data.audioUrl,
        timestamp: new Date()
      };

      setConversation([sceneMessage, characterMessage]);
      setSceneActive(true);
      
      // Auto-scroll to latest message
      setTimeout(() => {
        conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      // Set audio in progress flag to prevent speech recognition
      setAudioInProgress(true);
      
      // Play audio if available
      if (data.audioUrl) {
        playAudio(data.audioUrl);
      } else {
        // Use text-to-speech as fallback
        speakText(data.dialogue, character);
      }

      // Start automatic voice detection if speech is supported
      if (speechSupported && !isListening) {
        setTimeout(() => {
          if (sceneActive) {
            console.log('Auto-starting listening after opening scene');
            startListening();
          }
        }, 200);
      }
    }
  });

  const continueConversationMutation = useMutation({
    mutationFn: async (request: VoiceSceneRequest) => {
      const response = await fetch("/api/voice-scene/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });
      if (!response.ok) throw new Error("Failed to continue conversation");
      return await response.json();
    },
    onSuccess: (data) => {
      const characterMessage: VoiceSceneMessage = {
        id: `char-${Date.now()}`,
        type: "character",
        content: data.dialogue,
        character: data.character,
        audioUrl: data.audioUrl,
        timestamp: new Date()
      };

      setConversation(prev => [...prev, characterMessage]);
      
      // Auto-scroll to latest message
      setTimeout(() => {
        conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      // Set audio in progress flag to prevent speech recognition
      setAudioInProgress(true);
      
      // Play character audio
      if (data.audioUrl) {
        playAudio(data.audioUrl);
      } else if (speechSupported && sceneActive && !isListening) {
        // Use text-to-speech for character voice
        speakText(data.dialogue, character);
      }
    }
  });

  const playAudio = (audioUrl: string) => {
    if (audioRef.current) {
      // Stop speech recognition immediately when audio starts
      if (isListening && recognitionRef.current) {
        console.log('Stopping speech recognition to prevent audio feedback');
        recognitionRef.current.stop();
        setIsListening(false);
      }

      audioRef.current.src = audioUrl;
      audioRef.current.volume = 0.8;
      setCurrentlyPlaying(audioUrl);

      audioRef.current.onended = () => {
        console.log('Character audio ended, clearing currently playing');
        setCurrentlyPlaying(null);
        // Set a moderate cooldown period to prevent feedback
        setSpeechCooldown(true);
        setTimeout(() => {
          setSpeechCooldown(false);
          setAudioInProgress(false);
          if (sceneActive && speechSupported && !isListening && !currentlyPlaying) {
            console.log('Auto-restarting listening after character audio ended (3 second delay)');
            startListening();
          }
        }, 3000); // Reduced delay for better conversation flow
      };

      audioRef.current.onerror = (e) => {
        console.error('Audio playback error:', e);
        setCurrentlyPlaying(null);
      };

      audioRef.current.play().catch(error => {
        console.error('Audio setup error:', error);
        setCurrentlyPlaying(null);
      });
    }
  };

  // Enhanced text-to-speech with character-specific voices
  const speakText = (text: string, characterName?: string) => {
    if ('speechSynthesis' in window) {
      // Stop speech recognition immediately when TTS starts
      if (isListening && recognitionRef.current) {
        console.log('Stopping speech recognition to prevent TTS feedback');
        recognitionRef.current.stop();
        setIsListening(false);
      }
      
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      // Clean text from performance cues for natural speech
      const cleanText = text
        .replace(/\([^)]*\)/g, '') // Remove parenthetical directions
        .replace(/\[[^\]]*\]/g, '') // Remove square bracket actions
        .replace(/\*[^*]*\*/g, '')  // Remove asterisk actions
        .replace(/\s+/g, ' ')       // Clean up multiple spaces
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      // Character-specific voice settings
      if (characterName === "Scar") {
        // Find a suitable British/dramatic voice for Scar
        const voices = window.speechSynthesis.getVoices();
        const britishVoice = voices.find(v => 
          v.lang.includes('en-GB') || 
          v.name.includes('British') || 
          v.name.includes('UK') ||
          v.name.includes('Daniel') ||
          v.name.includes('Male')
        );
        
        if (britishVoice) {
          utterance.voice = britishVoice;
        }
        
        utterance.pitch = 0.6;  // Much lower pitch for dramatic effect
        utterance.rate = 0.75;  // Slower, more menacing delivery
      } else {
        utterance.pitch = 0.8;
        utterance.rate = 0.9;
      }

      utterance.volume = 0.9;
      setCurrentlyPlaying(text);

      utterance.onend = () => {
        console.log('TTS ended, clearing currently playing');
        setCurrentlyPlaying(null);
        // Set a moderate cooldown period to prevent feedback
        setSpeechCooldown(true);
        setTimeout(() => {
          setSpeechCooldown(false);
          setAudioInProgress(false);
          if (sceneActive && speechSupported && !isListening && !currentlyPlaying) {
            console.log('Auto-restarting listening after TTS ended (3 second delay)');
            startListening();
          }
        }, 3000); // Reduced delay for better conversation flow
      };

      utterance.onerror = () => {
        setCurrentlyPlaying(null);
      };

      // Speak with delay to ensure recognition is stopped
      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 100);
    }
  };

  // Speech recognition functions
  const requestMicrophoneAccess = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Microphone access granted - checking speech recognition support');
      
      // Check for speech recognition support after permission granted
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        setSpeechSupported(true);
        console.log('Speech recognition supported - voice input ready');
      } else {
        console.log('Speech recognition not supported in this browser');
        setSpeechSupported(false);
      }
    } catch (error) {
      console.error('Microphone access denied:', error);
      setSpeechSupported(false);
    }
  };

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      // Set language based on character selection
      const isRussianCharacter = character.toLowerCase().includes('russian');
      recognition.lang = isRussianCharacter ? 'ru-RU' : 'en-US';
      
      console.log(`Speech recognition language set to: ${recognition.lang} for character: ${character}`);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        console.log('Speech recognized:', transcript);
        setPlayerMessage(transcript);
        
        // Auto-submit the recognized speech
        if (recognitionRef.current) {
          recognitionRef.current = null;
        }
        setIsListening(false);
        
        // Submit the message automatically
        setTimeout(() => {
          submitPlayerMessage(transcript);
        }, 100);
      };

      recognition.onerror = (event: any) => {
        console.log('Speech recognition error:', event.error);
        setIsListening(false);
        
        // Auto-restart on certain errors if scene is still active and not in cooldown
        if (sceneActive && speechSupported && !isListening && !currentlyPlaying && !speechCooldown && !audioInProgress) {
          const errorType = event.error;
          if (errorType === 'no-speech') {
            console.log('Auto-restarting listening after no-speech timeout');
            setTimeout(() => {
              if (!currentlyPlaying && !speechCooldown && !audioInProgress) startListening();
            }, 2000); // Reduced delay for faster recovery
          } else if (errorType === 'aborted') {
            console.log('Auto-restarting listening after error:', errorType);
            setTimeout(() => {
              if (!currentlyPlaying && !speechCooldown && !audioInProgress) startListening();
            }, 2500); // Reduced delay for faster recovery
          } else {
            console.log('Speech recognition error, trying again:', errorType);
            setTimeout(() => {
              if (!currentlyPlaying && !speechCooldown && !audioInProgress) startListening();
            }, 3000); // Reduced delay for faster recovery
          }
        }
      };

      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        
        // Completely disable auto-restart to prevent feedback loops
        // Speech recognition will only restart after character audio ends with proper cooldown
        console.log('Speech recognition ended - waiting for manual restart after audio cooldown');
      };

      recognitionRef.current = recognition;
    }
  };

  const startListening = () => {
    // Enhanced checks to prevent audio feedback
    if (sceneActive && speechSupported && !isListening && !currentlyPlaying && !speechCooldown && !audioInProgress) {
      try {
        console.log('Starting speech recognition...');
        if (!recognitionRef.current) {
          initializeSpeechRecognition();
        }
        
        if (recognitionRef.current) {
          recognitionRef.current.start();
          setIsListening(true);
          console.log('Speech recognition started successfully');
        }
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
        
        // Only retry if no audio is playing, scene is still active, and not in cooldown
        if (sceneActive && speechSupported && !isListening && !currentlyPlaying && !speechCooldown && !audioInProgress) {
          setTimeout(() => {
            console.log('Retrying speech recognition after error');
            if (sceneActive && speechSupported && !isListening && !currentlyPlaying && !speechCooldown && !audioInProgress) {
              startListening();
            }
          }, 2000); // Reduced delay for faster recovery
        }
      }
    } else {
      // Log why we're not starting speech recognition
      if (currentlyPlaying) {
        console.log('Not starting speech recognition - audio currently playing');
      }
      if (isListening) {
        console.log('Not starting speech recognition - already listening');
      }
      if (!sceneActive) {
        console.log('Not starting speech recognition - scene not active');
      }
      if (!speechSupported) {
        console.log('Not starting speech recognition - speech not supported');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      console.log('Speech recognition stopped manually');
    }
  };

  // Auto-submit message functionality
  const submitPlayerMessage = (message?: string) => {
    const messageToSend = message || playerMessage;
    if (messageToSend.trim() && sceneActive) {
      console.log('Submitting player message:', messageToSend);
      
      // Add player message to conversation
      const newPlayerMessage: VoiceSceneMessage = {
        id: `player-${Date.now()}`,
        type: "player",
        content: messageToSend,
        timestamp: new Date()
      };

      setConversation(prev => [...prev, newPlayerMessage]);
      
      // Auto-scroll to latest message
      setTimeout(() => {
        conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      // Continue conversation
      continueConversationMutation.mutate({
        character,
        topic,
        playerMessage: messageToSend,
        conversationHistory: conversation
      });

      setPlayerMessage("");
    }
  };

  // Auto-submit timer for typed messages
  useEffect(() => {
    if (playerMessage.trim() && sceneActive) {
      const timer = setTimeout(() => {
        submitPlayerMessage();
      }, 2000); // Auto-submit after 2 seconds of typing inactivity

      return () => clearTimeout(timer);
    }
  }, [playerMessage, sceneActive]);

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitPlayerMessage();
    }
  };

  // Recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        console.log("Audio recorded", audioBlob);
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Check for speech recognition support and request microphone access
  useEffect(() => {
    const checkSpeechSupport = async () => {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        console.log('Speech recognition API detected - requesting microphone access');
        await requestMicrophoneAccess();
      } else {
        console.log('Speech recognition not supported in this browser');
        setSpeechSupported(false);
      }
    };

    checkSpeechSupport();
  }, []);

  // Auto-start voice detection when scene becomes active
  useEffect(() => {
    if (sceneActive && speechSupported && !isListening) {
      console.log('Scene is active, starting voice detection');
      setTimeout(() => {
        startListening();
      }, 1000);
    }
  }, [sceneActive, speechSupported]);

  // Reinitialize speech recognition when character changes
  useEffect(() => {
    if (sceneActive && character) {
      // Stop current recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsListening(false);
      
      // Reinitialize with new language setting
      setTimeout(() => {
        console.log(`Reinitializing speech recognition for character: ${character}`);
        initializeSpeechRecognition();
        if (speechSupported && !isListening) {
          startListening();
        }
      }, 500);
    }
  }, [character]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-cinema-charcoal to-cinema-black text-white p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-cinema-gold font-serif">VoiceScene</h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Engage in authentic conversations with iconic movie characters through AI-generated dialogue and voice synthesis
          </p>
        </div>

        {!sceneActive ? (
          <div className="space-y-6">
            {/* Character Selection */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Choose Your Character
                </CardTitle>
                <CardDescription>Select an iconic character to have a conversation with</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {popularCharacters.map((char) => (
                    <Button
                      key={char.name}
                      variant={character === char.name ? "default" : "outline"}
                      onClick={() => setCharacter(char.name)}
                      className="h-auto p-4 text-left justify-start space-y-2 bg-gray-900/50 hover:bg-gray-800/70 border-gray-600"
                    >
                      <div className="flex items-center gap-3">
                        {getCharacterHeadshot(char.name)}
                        <div>
                          <div className="font-semibold text-white">{char.name}</div>
                          <div className="text-xs text-gray-400">{char.movie}</div>
                          <div className="text-xs text-gray-500 mt-1">{char.description}</div>
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Conversation Topic */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Conversation Topic
                </CardTitle>
                <CardDescription>What would you like to discuss with {character || "your chosen character"}?</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="e.g., 'Your philosophy on life', 'What drives you?', 'Tell me about your past'"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                  rows={3}
                />
              </CardContent>
            </Card>

            {/* Start Scene Button */}
            <div className="flex justify-center">
              <Button
                onClick={() => startVoiceSceneMutation.mutate({ character, topic, conversationHistory: [] })}
                disabled={!character || !topic || startVoiceSceneMutation.isPending}
                className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black font-semibold px-8 py-3 text-lg"
              >
                {startVoiceSceneMutation.isPending ? "Starting Scene..." : "Begin Conversation"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Character Badge */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-gray-800/30 rounded-lg border border-gray-700">
              <div className="flex items-center gap-3">
                {getCharacterHeadshot(character)}
                <div>
                  <h2 className="text-xl font-semibold text-cinema-gold">{character}</h2>
                  <p className="text-gray-400">{popularCharacters.find(c => c.name === character)?.movie}</p>
                </div>
              </div>
            </div>

            {/* Conversation Display */}
            <Card className="bg-gray-800/50 border-gray-700 min-h-[400px]">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Live Conversation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 max-h-[600px] overflow-y-auto p-6">
                <div className="space-y-6">
                  {conversation.map((message) => (
                    <div key={message.id}>
                      {message.type === "scene" && (
                        <div className="bg-blue-900/20 p-4 rounded-lg border-l-4 border-blue-500 max-w-4xl mx-auto">
                          <div className="flex items-center mb-2">
                            <Camera className="h-4 w-4 text-blue-400 mr-2" />
                            <span className="text-blue-400 font-semibold text-sm">Scene Setting</span>
                          </div>
                          <p className="text-gray-300 italic text-sm leading-relaxed">{message.content}</p>
                        </div>
                      )}
                      
                      {message.type === "character" && (
                        <div className="bg-cinema-gold/10 p-4 rounded-lg border-l-4 border-cinema-gold max-w-4xl mr-8">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center flex-1 min-w-0">
                              {getCharacterHeadshot(message.character || character)}
                              <div className="ml-3">
                                <span className="text-cinema-gold font-semibold text-sm">{message.character}</span>
                                {currentlyPlaying === message.content && (
                                  <span className="ml-2 text-xs text-cinema-gold animate-pulse">🔊 Speaking...</span>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0 ml-4">
                              {message.audioUrl && (
                                <button
                                  onClick={() => playAudio(message.audioUrl!)}
                                  className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black p-1.5 rounded transition-colors"
                                >
                                  <Volume2 className="h-3 w-3" />
                                </button>
                              )}
                              <button
                                onClick={() => speakText(message.content)}
                                disabled={currentlyPlaying === message.content}
                                className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black p-1.5 rounded transition-colors disabled:opacity-50"
                              >
                                {currentlyPlaying === message.content ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                              </button>
                            </div>
                          </div>
                          <div className="pr-8">
                            <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
                          </div>
                        </div>
                      )}
                      
                      {message.type === "player" && (
                        <div className="bg-gray-700/50 p-4 rounded-lg border-l-4 border-gray-500 max-w-3xl ml-auto">
                          <div className="flex items-center mb-3">
                            {getPlayerHeadshot()}
                            <div className="ml-3">
                              <span className="text-gray-300 font-semibold text-sm">You</span>
                            </div>
                          </div>
                          <p className="text-gray-200 text-sm leading-relaxed break-words">{message.content}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  {/* Scroll target for auto-scroll functionality */}
                  <div ref={conversationEndRef} className="h-1" />
                </div>
              </CardContent>
            </Card>

            {/* Player Input */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4 sm:p-6">
                {continueConversationMutation.isPending && (
                  <div className="text-center mb-4">
                    <div className="flex items-center justify-center gap-2 text-cinema-gold">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cinema-gold"></div>
                      <span className="text-sm">Character is responding...</span>
                    </div>
                  </div>
                )}
                <div className="space-y-3">
                  {/* Voice Status and Instructions */}
                  <div className="text-center space-y-3">
                    {!speechSupported ? (
                      <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-3 sm:p-4">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-yellow-400 mb-2">
                          <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
                          <span className="font-medium text-sm sm:text-base">Microphone Access Required</span>
                        </div>
                        <p className="text-xs sm:text-sm text-yellow-300 mb-3 px-2">
                          To enable voice conversation, please allow microphone access when your browser asks. 
                          Look for the microphone permission popup and click "Allow".
                        </p>
                        <Button
                          onClick={requestMicrophoneAccess}
                          className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black px-3 py-2 text-sm"
                        >
                          <Mic className="h-4 w-4 mr-2" />
                          Enable Voice Input
                        </Button>
                      </div>
                    ) : isListening ? (
                      <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-cinema-gold">
                          <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
                          <span className="text-base sm:text-lg font-medium">Listening... Speak now</span>
                        </div>
                        <Button
                          onClick={stopListening}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 text-sm"
                        >
                          Stop Listening
                        </Button>
                      </div>
                    ) : continueConversationMutation.isPending ? (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-gray-400">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cinema-gold"></div>
                        <span className="text-sm">Character is responding...</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-gray-400 text-xs sm:text-sm">Voice conversation ready</div>
                        <Button
                          onClick={startListening}
                          className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black px-3 py-2 text-sm"
                        >
                          <Mic className="h-4 w-4 mr-2" />
                          Start Speaking
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {/* Text Input - Auto-submit backup */}
                  <div className="space-y-2">
                    <Textarea
                      placeholder={speechSupported ? "Or type here - sends automatically..." : "Type here - sends automatically..."}
                      value={playerMessage}
                      onChange={(e) => setPlayerMessage(e.target.value)}
                      onKeyDown={handleKeyPress}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400 resize-none mobile-scroll"
                      rows={2}
                    />
                    {playerMessage.trim() && (
                      <div className="text-xs text-gray-400 text-center">
                        Typing detected - will send automatically...
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scene Controls */}
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => {
                  setSceneActive(false);
                  setConversation([]);
                  setCharacter("");
                  setTopic("");
                }}
                className="border-red-500/30 hover:border-red-500 text-red-400 hover:text-red-300"
              >
                End Scene
              </Button>
            </div>
          </div>
        )}

        {/* Hidden Audio Element */}
        <audio ref={audioRef} className="hidden" />
      </div>
    </div>
  );
}