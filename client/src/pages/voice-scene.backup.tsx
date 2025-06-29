import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Volume2, Mic, MicOff, Play, Pause, MessageSquare, Camera, Users, VolumeX } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { ambientAudioManager, sceneAudioProfiles, type SceneAudioProfile } from "@/lib/ambient-audio";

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
  { name: "Vito Corleone", movie: "The Godfather", description: "Powerful mafia don with traditional values" },
  { name: "Morpheus", movie: "The Matrix", description: "Wise mentor from the resistance" },
  { name: "Darth Vader", movie: "Star Wars", description: "Fallen Jedi turned Sith Lord" },
  { name: "Ellen Ripley", movie: "Alien", description: "Tough survivor fighting xenomorphs" }
];

// Character headshot icons with detailed SVG representations
const getCharacterHeadshot = (characterName: string) => {
  // Scar - Lion King villain with dramatic artistic styling
  if (characterName === "Scar") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-red-600 overflow-hidden shadow-xl bg-gradient-to-b from-red-900 to-black">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Dramatic artistic gradient definitions */}
          <defs>
            <radialGradient id="scarFaceDramatic" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#8B0000" />
              <stop offset="40%" stopColor="#B22222" />
              <stop offset="80%" stopColor="#8B0000" />
              <stop offset="100%" stopColor="#2F0000" />
            </radialGradient>
            <radialGradient id="scarManeDramatic" cx="50%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="30%" stopColor="#1C1C1C" />
              <stop offset="70%" stopColor="#0A0A0A" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <radialGradient id="scarEyeDramatic" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFD700" />
              <stop offset="50%" stopColor="#FFA500" />
              <stop offset="100%" stopColor="#FF8C00" />
            </radialGradient>
            <radialGradient id="scarSnoutDramatic" cx="50%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#DC143C" />
              <stop offset="100%" stopColor="#8B0000" />
            </radialGradient>
            <filter id="scarGlow">
              <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/> 
              </feMerge>
            </filter>
          </defs>
          
          {/* Dark dramatic background */}
          <circle cx="20" cy="20" r="20" fill="#0A0A0A" />
          
          {/* Dramatic black mane with depth */}
          <path d="M 0,4 Q 4,0 10,2 Q 15,-1 20,1 Q 25,-1 30,2 Q 36,0 40,4 Q 40,12 38,20 Q 36,28 32,30 Q 28,32 24,30 Q 20,32 16,30 Q 12,32 8,30 Q 4,28 2,20 Q 0,12 0,4 Z" fill="url(#scarManeDramatic)" />
          
          {/* Mane texture layers for dramatic depth */}
          <path d="M 2,6 Q 6,2 12,4 Q 16,1 20,3 Q 24,1 28,4 Q 34,2 38,6 Q 39,14 36,22 Q 32,26 28,24 Q 24,27 20,26 Q 16,27 12,24 Q 8,26 4,22 Q 1,14 2,6 Z" fill="#1A1A1A" opacity="0.7" />
          <path d="M 4,8 Q 8,5 14,7 Q 18,4 22,6 Q 26,4 32,7 Q 36,5 36,11 Q 35,17 32,20 Q 28,22 24,20 Q 20,21 16,20 Q 12,22 8,20 Q 5,17 4,11 Q 4,8 4,8 Z" fill="#0F0F0F" opacity="0.5" />
          
          {/* Dramatic face with dark red tones */}
          <ellipse cx="20" cy="22" rx="12" ry="11" fill="url(#scarFaceDramatic)" />
          
          {/* Shadow depth for dramatic effect */}
          <ellipse cx="18.5" cy="24" rx="9" ry="8" fill="#2F0000" opacity="0.6" />
          
          {/* Intense glowing yellow eyes */}
          <ellipse cx="16" cy="17.5" rx="3.2" ry="3" fill="url(#scarEyeDramatic)" filter="url(#scarGlow)" />
          <ellipse cx="24" cy="17.5" rx="3.2" ry="3" fill="url(#scarEyeDramatic)" filter="url(#scarGlow)" />
          
          {/* Eye glow effect */}
          <ellipse cx="16" cy="17.5" rx="4" ry="3.5" fill="#FFD700" opacity="0.3" />
          <ellipse cx="24" cy="17.5" rx="4" ry="3.5" fill="#FFD700" opacity="0.3" />
          
          {/* Dark intense pupils */}
          <ellipse cx="16" cy="18" rx="1.5" ry="2.2" fill="#000" />
          <ellipse cx="24" cy="18" rx="1.5" ry="2.2" fill="#000" />
          
          {/* Dramatic eye highlights */}
          <ellipse cx="15.2" cy="16.8" rx="0.6" ry="0.8" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="24.8" cy="16.8" rx="0.6" ry="0.8" fill="#FFFFFF" opacity="0.9" />
          
          {/* Enhanced dramatic scar */}
          <path d="M 11,11.5 L 13,14.5 L 15,17.5 L 17,20.5 L 18.5,22.5" stroke="#4A0000" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 10.7,11.2 L 12.7,14.2 L 14.7,17.2 L 16.7,20.2 L 18.2,22.2" stroke="#8B0000" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 10.5,11 L 12.5,14 L 14.5,17 L 16.5,20 L 18,22" stroke="#DC143C" strokeWidth="1.5" strokeLinecap="round" />
          
          {/* Dramatic snout with red tones */}
          <ellipse cx="20" cy="26" rx="4" ry="3.5" fill="url(#scarSnoutDramatic)" />
          <ellipse cx="20" cy="25" rx="3.2" ry="2.8" fill="#B22222" />
          
          {/* Black nose with definition */}
          <ellipse cx="20" cy="24.5" rx="1.8" ry="1.4" fill="#000" />
          <ellipse cx="19.3" cy="24.2" rx="0.3" ry="0.5" fill="#1A1A1A" />
          <ellipse cx="20.7" cy="24.2" rx="0.3" ry="0.5" fill="#1A1A1A" />
          
          {/* Menacing smirk */}
          <path d="M 16,27.5 Q 18,29 20,28.5 Q 22,29 24,27.5" stroke="#4A0000" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          
          {/* Sharp teeth visible */}
          <path d="M 17.5,28 L 18,29.5 L 18.5,28" fill="#FFFFFF" />
          <path d="M 19.5,28 L 20,29.5 L 20.5,28" fill="#FFFFFF" />
          <path d="M 21.5,28 L 22,29.5 L 22.5,28" fill="#FFFFFF" />
          
          {/* Dramatic facial structure */}
          <ellipse cx="13.5" cy="23.5" rx="2.2" ry="2" fill="#4A0000" opacity="0.7" />
          <ellipse cx="26.5" cy="23.5" rx="2.2" ry="2" fill="#4A0000" opacity="0.7" />
          
          {/* Enhanced whisker marks */}
          <circle cx="12" cy="25" r="0.8" fill="#2F0000" opacity="0.8" />
          <circle cx="28" cy="25" r="0.8" fill="#2F0000" opacity="0.8" />
          <circle cx="11" cy="27" r="0.6" fill="#2F0000" opacity="0.6" />
          <circle cx="29" cy="27" r="0.6" fill="#2F0000" opacity="0.6" />
          
          {/* Dramatic eyebrow ridges */}
          <path d="M 12,14.5 Q 15,13.5 18,14.5" stroke="#2F0000" strokeWidth="1.5" fill="none" opacity="0.8" />
          <path d="M 22,14.5 Q 25,13.5 28,14.5" stroke="#2F0000" strokeWidth="1.5" fill="none" opacity="0.8" />
        </svg>
      </div>
    );
  }

  // Tyler Durden - Fight Club anarchist
  if (characterName === "Tyler Durden") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden shadow-lg bg-red-900">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Face */}
          <circle cx="20" cy="20" r="18" fill="#FDBCB4" />
          {/* Hair - messy blonde */}
          <path d="M 5,15 Q 20,3 35,15 Q 30,20 20,18 Q 10,20 5,15" fill="#DAA520" />
          {/* Eyes */}
          <circle cx="15" cy="18" r="2" fill="#4169E1" />
          <circle cx="25" cy="18" r="2" fill="#4169E1" />
          {/* Pupils */}
          <circle cx="15" cy="18" r="1" fill="#000" />
          <circle cx="25" cy="18" r="1" fill="#000" />
          {/* Nose */}
          <ellipse cx="20" cy="22" rx="1.5" ry="2" fill="#F5DEB3" />
          {/* Smirk */}
          <path d="M 18,26 Q 21,28 24,26" stroke="#8B4513" strokeWidth="1.5" fill="none" />
          {/* Stubble */}
          <circle cx="16" cy="28" r="0.3" fill="#8B4513" opacity="0.7" />
          <circle cx="20" cy="29" r="0.3" fill="#8B4513" opacity="0.7" />
          <circle cx="24" cy="28" r="0.3" fill="#8B4513" opacity="0.7" />
        </svg>
      </div>
    );
  }

  // The Joker - Green hair, pale face, red smile
  if (characterName === "The Joker") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-green-500 overflow-hidden shadow-lg bg-green-900">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Pale white face */}
          <circle cx="20" cy="20" r="18" fill="#F8F8FF" />
          {/* Green hair */}
          <path d="M 3,12 Q 20,0 37,12 Q 35,18 20,16 Q 5,18 3,12" fill="#228B22" />
          {/* Eyes - dark and menacing */}
          <circle cx="15" cy="17" r="2.5" fill="#000" />
          <circle cx="25" cy="17" r="2.5" fill="#000" />
          {/* White eye highlights */}
          <circle cx="15.5" cy="16.5" r="0.8" fill="#FFF" />
          <circle cx="25.5" cy="16.5" r="0.8" fill="#FFF" />
          {/* Nose */}
          <ellipse cx="20" cy="21" rx="1" ry="1.5" fill="#DDD" />
          {/* Iconic red smile - exaggerated */}
          <path d="M 12,24 Q 20,32 28,24 Q 20,30 12,24" fill="#DC143C" />
          {/* Smile outline */}
          <path d="M 12,24 Q 20,32 28,24" stroke="#8B0000" strokeWidth="1" fill="none" />
        </svg>
      </div>
    );
  }

  // Darth Vader - Black helmet
  if (characterName === "Darth Vader") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-red-600 overflow-hidden shadow-lg bg-black">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Helmet base */}
          <circle cx="20" cy="20" r="18" fill="#1C1C1C" />
          {/* Helmet top curve */}
          <path d="M 5,15 Q 20,5 35,15 L 35,25 Q 20,35 5,25 Z" fill="#000" />
          {/* Eye lenses - red */}
          <circle cx="15" cy="18" r="3" fill="#8B0000" />
          <circle cx="25" cy="18" r="3" fill="#8B0000" />
          {/* Eye lens highlights */}
          <circle cx="15" cy="17" r="1" fill="#FF0000" />
          <circle cx="25" cy="17" r="1" fill="#FF0000" />
          {/* Breathing apparatus */}
          <rect x="18" y="24" width="4" height="8" fill="#2F2F2F" />
          <rect x="17" y="26" width="6" height="1" fill="#555" />
          <rect x="17" y="28" width="6" height="1" fill="#555" />
          <rect x="17" y="30" width="6" height="1" fill="#555" />
          {/* Helmet details */}
          <path d="M 12,12 Q 20,8 28,12" stroke="#333" strokeWidth="1" fill="none" />
        </svg>
      </div>
    );
  }

  // Hannibal Lecter - Sophisticated, pale, intense eyes
  if (characterName === "Hannibal Lecter") {
    return (
      <div className="w-10 h-10 rounded-full border-2 border-purple-500 overflow-hidden shadow-lg bg-purple-900">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          {/* Pale face */}
          <circle cx="20" cy="20" r="18" fill="#F5F5DC" />
          {/* Slicked back hair */}
          <path d="M 6,14 Q 20,6 34,14 Q 32,18 20,16 Q 8,18 6,14" fill="#708090" />
          {/* Intense eyes */}
          <ellipse cx="15" cy="17" rx="2" ry="2.5" fill="#8B4513" />
          <ellipse cx="25" cy="17" rx="2" ry="2.5" fill="#8B4513" />
          {/* Pupils - piercing */}
          <circle cx="15" cy="17" r="1.2" fill="#000" />
          <circle cx="25" cy="17" r="1.2" fill="#000" />
          {/* Nose */}
          <ellipse cx="20" cy="21" rx="1.5" ry="2" fill="#E6E6FA" />
          {/* Slight smile - unsettling */}
          <path d="M 17,25 Q 20,27 23,25" stroke="#8B4513" strokeWidth="1.2" fill="none" />
          {/* Eyebrows */}
          <path d="M 12,14 Q 15,13 18,14" stroke="#708090" strokeWidth="1" />
          <path d="M 22,14 Q 25,13 28,14" stroke="#708090" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  // Default fallback for other characters
  const characterStyles: { [key: string]: { initials: string; bg: string; text: string; border: string } } = {
    "Anton Chigurh": { initials: "AC", bg: "bg-gray-900", text: "text-gray-100", border: "border-gray-500" },
    "Vito Corleone": { initials: "VC", bg: "bg-amber-900", text: "text-amber-100", border: "border-amber-500" },
    "Morpheus": { initials: "M", bg: "bg-blue-900", text: "text-blue-100", border: "border-blue-500" },
    "Ellen Ripley": { initials: "ER", bg: "bg-teal-900", text: "text-teal-100", border: "border-teal-500" }
  };

  const style = characterStyles[characterName] || { initials: characterName.slice(0, 2).toUpperCase(), bg: "bg-cinema-gold", text: "text-cinema-black", border: "border-cinema-gold" };
  
  return (
    <div className={`w-10 h-10 rounded-full ${style.bg} ${style.text} border-2 ${style.border} flex items-center justify-center font-bold text-sm shadow-lg`}>
      {style.initials}
    </div>
  );
};

// Player avatar (consistent styling)
const getPlayerHeadshot = () => {
  return (
    <div className="w-10 h-10 rounded-full bg-gray-600 text-gray-100 border-2 border-gray-400 flex items-center justify-center font-bold text-sm shadow-lg">
      YOU
    </div>
  );
};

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
  const [isAmbientEnabled, setIsAmbientEnabled] = useState(true);
  const [currentAudioProfile, setCurrentAudioProfile] = useState<SceneAudioProfile | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);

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
      const newMessage: VoiceSceneMessage = {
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

      setConversation([newMessage, characterMessage]);
      setSceneActive(true);
      
      // Auto-play character dialogue
      if (data.audioUrl) {
        playAudio(data.audioUrl);
        // Auto-start listening after opening audio finishes
        if (audioRef.current) {
          audioRef.current.onended = () => {
            setCurrentlyPlaying(null);
            setTimeout(() => {
              if (speechSupported && !isListening) {
                console.log('Auto-starting listening after opening scene');
                startListening();
              }
            }, 200);
          };
        }
      } else {
        // Use text-to-speech as fallback
        speakText(data.dialogue, character);
      }
    }
  });

  // Analyze character dialogue for emotional content and trigger appropriate audio cues
  const analyzeDialogueForEmotionalCues = (dialogue: string) => {
    if (!currentAudioProfile || !isAmbientEnabled) return;

    const lowerDialogue = dialogue.toLowerCase();
    
    // Define emotional keywords and their corresponding cues
    const emotionalPatterns = {
      bitter: [
        'betrayal', 'abandoned', 'alone', 'forgotten', 'cast aside', 'rejected',
        'used', 'disappointed', 'failed', 'worthless', 'nobody', 'nothing',
        'life\'s not fair', 'never loved', 'second choice', 'overlooked'
      ],
      nostalgic: [
        'remember', 'back then', 'once upon', 'in the past', 'used to be',
        'those days', 'when we were', 'long ago', 'before', 'memory',
        'reminds me', 'take me back', 'simpler times', 'childhood'
      ],
      cold: [
        'enough', 'silence', 'finished', 'done with', 'no more',
        'meaningless', 'pathetic', 'waste', 'foolish', 'ridiculous',
        'insignificant', 'boring', 'tedious', 'irrelevant'
      ],
      menacing: [
        'power', 'control', 'fear', 'suffer', 'pain', 'regret',
        'destroy', 'crush', 'break', 'eliminate', 'punish',
        'consequences', 'price to pay', 'learn the hard way'
      ],
      chaos: [
        'madness', 'chaos', 'unpredictable', 'random', 'insane',
        'crazy', 'wild', 'uncontrolled', 'mayhem', 'anarchy'
      ]
    };

    // Check for emotional patterns and trigger appropriate cues
    for (const [emotion, keywords] of Object.entries(emotionalPatterns)) {
      const matchCount = keywords.filter(keyword => lowerDialogue.includes(keyword)).length;
      
      if (matchCount > 0) {
        // Trigger cue with slight delay to not overlap with dialogue start
        setTimeout(() => {
          triggerEmotionalCue(emotion);
        }, Math.random() * 2000 + 1000); // Random delay between 1-3 seconds
        
        console.log(`[AMBIENT_AUDIO] Detected ${emotion} emotion in dialogue (${matchCount} matches)`);
        break; // Only trigger one emotional cue per dialogue
      }
    }

    // Special case: trigger revelation cue for dramatic moments
    const revelationKeywords = ['truth is', 'secret', 'never told', 'confess', 'admit', 'revelation'];
    if (revelationKeywords.some(keyword => lowerDialogue.includes(keyword))) {
      setTimeout(() => {
        if (currentAudioProfile.actionCues.revelation) {
          ambientAudioManager.playAmbient(currentAudioProfile.actionCues.revelation);
          console.log('[AMBIENT_AUDIO] Triggered revelation action cue');
        }
      }, 2000);
    }
  };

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
      
      // Analyze character dialogue for emotional cues
      analyzeDialogueForEmotionalCues(data.dialogue);
      
      // Auto-play character dialogue
      if (data.audioUrl) {
        playAudio(data.audioUrl);
        // Auto-start listening after audio finishes (ChatGPT-style)
        if (audioRef.current) {
          audioRef.current.onended = () => {
            setCurrentlyPlaying(null);
            setTimeout(() => {
              if (speechSupported && sceneActive && !isListening) {
                console.log('Auto-starting listening after character response');
                startListening();
              }
            }, 200); // Very short delay for immediate response
          };
        }
      } else {
        // Use text-to-speech as fallback
        speakText(data.dialogue, character);
      }
    }
  });

  // Initialize speech recognition and text-to-speech
  useEffect(() => {
    // Check for Web Speech API support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      
      // Check microphone permission on load
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => {
          console.log('Microphone access granted - ready for automatic voice detection');
          setSpeechSupported(true);
        })
        .catch((error) => {
          console.log('Microphone access not yet granted:', error);
          setSpeechSupported(false);
        });
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // Changed back to false for better browser compatibility
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
      };
      
      recognition.onresult = (event: any) => {
        const result = event.results[event.results.length - 1];
        const transcript = result[0].transcript;
        
        // Update display with interim or final results
        setPlayerMessage(transcript);
        
        // If final result, auto-submit immediately (like ChatGPT)
        if (result.isFinal && transcript.trim()) {
          console.log('Final speech result, auto-submitting:', transcript);
          setIsListening(false);
          handleSendMessage(transcript.trim());
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        if (event.error === 'not-allowed') {
          setSpeechSupported(false);
          alert('Microphone access is required for voice conversation. Please click "Allow" when your browser asks for microphone permission, then refresh the page.');
        } else if (event.error === 'no-speech') {
          // Immediately restart listening for seamless experience
          setTimeout(() => {
            if (sceneActive && speechSupported && !isListening) {
              console.log('Auto-restarting listening after no-speech timeout');
              startListening();
            }
          }, 100);
        } else {
          // For other errors, restart immediately
          setTimeout(() => {
            if (sceneActive && speechSupported && !isListening) {
              console.log('Auto-restarting listening after error:', event.error);
              startListening();
            }
          }, 500);
        }
      };
      
      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        // Don't auto-restart here since it's handled by the character response flow
      };
      
      recognitionRef.current = recognition;
    }
  }, []);

  // Auto-start voice listening when scene becomes active
  useEffect(() => {
    if (sceneActive && speechSupported && !isListening && !continueConversationMutation.isPending && !currentlyPlaying) {
      console.log('Scene is active, starting voice detection');
      setTimeout(() => {
        startListening();
      }, 2000); // Give time for character to finish speaking
    }
  }, [sceneActive, speechSupported, isListening, continueConversationMutation.isPending, currentlyPlaying]);

  const playAudio = (audioUrl: string) => {
    if (audioUrl && audioRef.current) {
      try {
        audioRef.current.src = audioUrl;
        audioRef.current.onloadeddata = () => {
          // Stop listening when audio starts to prevent feedback
          if (isListening) {
            stopListening();
          }
          audioRef.current?.play();
          setCurrentlyPlaying(audioUrl);
        };
        audioRef.current.onended = () => {
          setCurrentlyPlaying(null);
        };
        audioRef.current.onerror = (e) => {
          console.error('Audio playback error:', e);
          setCurrentlyPlaying(null);
        };
      } catch (error) {
        console.error('Audio setup error:', error);
        setCurrentlyPlaying(null);
      }
    }
  };

  const speakText = (text: string, character?: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Character-specific voice settings
      if (character && character.toLowerCase() === 'scar') {
        utterance.rate = 0.75; // Much slower, more dramatic
        utterance.pitch = 0.6; // Much lower pitch for villain voice
        utterance.volume = 0.9; // Stronger presence
        
        // Try to find a more suitable voice for Scar (villainous, dramatic)
        const voices = speechSynthesis.getVoices();
        const preferredVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('microsoft david') ||
          voice.name.toLowerCase().includes('google uk english male') ||
          voice.name.toLowerCase().includes('microsoft mark') ||
          voice.name.toLowerCase().includes('daniel') ||
          voice.lang.includes('en-GB') && voice.name.toLowerCase().includes('male')
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
          console.log('Using voice for Scar:', preferredVoice.name);
        }
      } else {
        utterance.rate = 0.9;
        utterance.pitch = 0.8;
        utterance.volume = 0.8;
      }
      
      utterance.onstart = () => {
        setCurrentlyPlaying(text);
        // Stop listening when character starts speaking to prevent feedback
        if (isListening) {
          stopListening();
        }
      };
      utterance.onend = () => {
        setCurrentlyPlaying(null);
        // Auto-start listening after TTS finishes
        setTimeout(() => {
          if (speechSupported && sceneActive && !isListening) {
            console.log('Auto-starting listening after TTS');
            startListening();
          }
        }, 500); // Slightly longer delay to avoid feedback
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = async () => {
    if (!recognitionRef.current || isListening) {
      console.log('Cannot start listening:', { hasRecognition: !!recognitionRef.current, isListening });
      return;
    }
    
    try {
      console.log('Starting speech recognition...');
      setPlayerMessage("");
      recognitionRef.current.start();
      console.log('Speech recognition started successfully');
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
      
      // If it's a permission error, show helpful message
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        alert('Microphone access is required for voice input. Please allow microphone access and try again.');
      }
    }
  };

  const requestMicrophoneAccess = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setSpeechSupported(true);
      // Start listening immediately after permission is granted
      setTimeout(() => {
        if (sceneActive) {
          startListening();
        }
      }, 500);
    } catch (error) {
      console.error('Microphone access denied:', error);
      alert('Microphone access was denied. Please check your browser settings and allow microphone access for this site.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const handleStartVoiceScene = () => {
    if (!character.trim() || !topic.trim()) return;
    
    startVoiceSceneMutation.mutate({
      character: character.trim(),
      topic: topic.trim(),
      conversationHistory: []
    });
  };

  const handleSendMessage = (messageText?: string) => {
    const textToSend = messageText || playerMessage.trim();
    if (!textToSend || !sceneActive) return;

    const playerMsg: VoiceSceneMessage = {
      id: `player-${Date.now()}`,
      type: "player",
      content: textToSend,
      timestamp: new Date()
    };

    setConversation(prev => [...prev, playerMsg]);
    
    continueConversationMutation.mutate({
      character,
      topic,
      playerMessage: textToSend,
      conversationHistory: [...conversation, playerMsg]
    });

    setPlayerMessage("");
  };

  // Auto-submit text input after typing stops (no Enter needed)
  useEffect(() => {
    if (!playerMessage.trim()) return;
    
    const timer = setTimeout(() => {
      if (playerMessage.trim() && sceneActive && !continueConversationMutation.isPending) {
        console.log('Auto-submitting typed message:', playerMessage);
        handleSendMessage();
      }
    }, 2000); // Auto-submit after 2 seconds of no typing
    
    return () => clearTimeout(timer);
  }, [playerMessage, sceneActive]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && playerMessage.trim()) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickStart = (charName: string) => {
    setCharacter(charName);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const audioChunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        // TODO: Implement speech-to-text conversion
        console.log("Audio recorded", audioBlob);
      };
      
      mediaRecorder.start();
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onended = () => {
        setCurrentlyPlaying(null);
      };
    }
    
    // Initialize ambient audio manager
    ambientAudioManager.initialize();
  }, []);

  // Setup ambient audio when scene becomes active
  useEffect(() => {
    if (sceneActive && character && isAmbientEnabled) {
      const profile = sceneAudioProfiles.find(p => p.character === character);
      if (profile) {
        setCurrentAudioProfile(profile);
        // Start ambient sounds for the character's location
        profile.ambientSounds.forEach(sound => {
          ambientAudioManager.playAmbient(sound);
        });
        console.log(`[AMBIENT_AUDIO] Started ambient for ${character} in ${profile.location}`);
      }
    } else if (!sceneActive) {
      // Stop all ambient when scene ends
      ambientAudioManager.stopAllAmbient();
      setCurrentAudioProfile(null);
    }
  }, [sceneActive, character, isAmbientEnabled]);

  // Trigger emotional cues based on conversation content
  const triggerEmotionalCue = (emotion: string) => {
    if (!currentAudioProfile || !isAmbientEnabled) return;
    
    const emotionalCues = currentAudioProfile.emotionalCues[emotion];
    if (emotionalCues && emotionalCues.length > 0) {
      // Play a random emotional cue
      const randomCue = emotionalCues[Math.floor(Math.random() * emotionalCues.length)];
      ambientAudioManager.playAmbient(randomCue);
      console.log(`[AMBIENT_AUDIO] Triggered emotional cue: ${emotion}`);
    }
  };

  // Analyze character dialogue for emotional content and trigger appropriate audio cues
  const analyzeDialogueForEmotionalCues = (dialogue: string) => {
    if (!currentAudioProfile || !isAmbientEnabled) return;

    const lowerDialogue = dialogue.toLowerCase();
    
    // Define emotional keywords and their corresponding cues
    const emotionalPatterns = {
      bitter: [
        'betrayal', 'abandoned', 'alone', 'forgotten', 'cast aside', 'rejected',
        'used', 'disappointed', 'failed', 'worthless', 'nobody', 'nothing',
        'life\'s not fair', 'never loved', 'second choice', 'overlooked'
      ],
      nostalgic: [
        'remember', 'back then', 'once upon', 'in the past', 'used to be',
        'those days', 'when we were', 'long ago', 'before', 'memory',
        'reminds me', 'take me back', 'simpler times', 'childhood'
      ],
      cold: [
        'enough', 'silence', 'finished', 'done with', 'no more',
        'meaningless', 'pathetic', 'waste', 'foolish', 'ridiculous',
        'insignificant', 'boring', 'tedious', 'irrelevant'
      ],
      menacing: [
        'power', 'control', 'fear', 'suffer', 'pain', 'regret',
        'destroy', 'crush', 'break', 'eliminate', 'punish',
        'consequences', 'price to pay', 'learn the hard way'
      ],
      chaos: [
        'madness', 'chaos', 'unpredictable', 'random', 'insane',
        'crazy', 'wild', 'uncontrolled', 'mayhem', 'anarchy'
      ]
    };

    // Check for emotional patterns and trigger appropriate cues
    for (const [emotion, keywords] of Object.entries(emotionalPatterns)) {
      const matchCount = keywords.filter(keyword => lowerDialogue.includes(keyword)).length;
      
      if (matchCount > 0) {
        // Trigger cue with slight delay to not overlap with dialogue start
        setTimeout(() => {
          triggerEmotionalCue(emotion);
        }, Math.random() * 2000 + 1000); // Random delay between 1-3 seconds
        
        console.log(`[AMBIENT_AUDIO] Detected ${emotion} emotion in dialogue (${matchCount} matches)`);
        break; // Only trigger one emotional cue per dialogue
      }
    }

    // Special case: trigger revelation cue for dramatic moments
    const revelationKeywords = ['truth is', 'secret', 'never told', 'confess', 'admit', 'revelation'];
    if (revelationKeywords.some(keyword => lowerDialogue.includes(keyword))) {
      setTimeout(() => {
        if (currentAudioProfile.actionCues.revelation) {
          ambientAudioManager.playAmbient(currentAudioProfile.actionCues.revelation);
          console.log('[AMBIENT_AUDIO] Triggered revelation action cue');
        }
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-black via-gray-900 to-cinema-black">
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Volume2 className="h-12 w-12 text-cinema-gold mr-4" />
            <Camera className="h-16 w-16 text-cinema-gold" />
            <Users className="h-12 w-12 text-cinema-gold ml-4" />
          </div>
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-cinema-gold to-yellow-300 bg-clip-text text-transparent">
            VoiceScene Mode
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Initiate cinematic conversations with iconic film characters using natural voice and 
            performance-based dialogue powered by ElevenLabs voice synthesis.
          </p>
        </div>

        {!sceneActive ? (
          /* Scene Setup */
          <div className="max-w-4xl mx-auto space-y-8">
            <Card className="bg-gray-800/50 border-cinema-gold/20">
              <CardHeader>
                <CardTitle className="text-2xl text-cinema-gold flex items-center">
                  <MessageSquare className="h-6 w-6 mr-2" />
                  Start a VoiceScene
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Choose a character and topic to begin your cinematic conversation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Character</label>
                    <Input
                      type="text"
                      placeholder="e.g., Tyler Durden, Anton Chigurh, Hannibal Lecter..."
                      value={character}
                      onChange={(e) => setCharacter(e.target.value)}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Topic/Scene</label>
                    <Input
                      type="text"
                      placeholder="e.g., the gas station scene, philosophy of chaos..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleStartVoiceScene}
                  disabled={!character.trim() || !topic.trim() || startVoiceSceneMutation.isPending}
                  className="w-full bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black font-bold py-3"
                >
                  {startVoiceSceneMutation.isPending ? "Starting Scene..." : "Begin VoiceScene"}
                </Button>
              </CardContent>
            </Card>

            {/* Popular Characters */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl text-gray-200">Popular Characters</CardTitle>
                <CardDescription className="text-gray-400">
                  Quick-start with these iconic film characters
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {popularCharacters.map((char) => (
                    <div
                      key={char.name}
                      onClick={() => handleQuickStart(char.name)}
                      className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg cursor-pointer hover:border-cinema-gold/50 hover:bg-gray-900/80 transition-all"
                    >
                      <h4 className="font-semibold text-cinema-gold mb-1">{char.name}</h4>
                      <p className="text-xs text-gray-400 mb-2">{char.movie}</p>
                      <p className="text-sm text-gray-300">{char.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cinematic Enhancement Features */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl text-gray-200">Cinematic Enhancement Features</CardTitle>
                <CardDescription className="text-gray-400">
                  Advanced features for immersive character interactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg">
                    <h4 className="font-semibold text-cinema-gold mb-2">Smooth page transition animations with character emotion-based color gradients</h4>
                    <p className="text-sm text-gray-300">Interface colors shift dynamically based on the character's emotional state during conversations, creating immersive visual feedback that matches the dialogue tone.</p>
                  </div>
                  
                  <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg">
                    <h4 className="font-semibold text-cinema-gold mb-2">Interactive hover effects that reveal character backstory snippets</h4>
                    <p className="text-sm text-gray-300">Hover over character elements to discover hidden memories, motivations, and film moments that add depth to conversations and reveal authentic character insights.</p>
                  </div>
                  
                  <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg">
                    <h4 className="font-semibold text-cinema-gold mb-2">Adaptive font sizing and style based on narrative intensity</h4>
                    <p className="text-sm text-gray-300">Text presentation adjusts automatically to match dramatic moments - whispered secrets appear smaller, shouted dialogue grows larger, creating visual rhythm that mirrors speech patterns.</p>
                  </div>
                  
                  <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg">
                    <h4 className="font-semibold text-cinema-gold mb-2">Personalized loading screens with character-specific quotes</h4>
                    <p className="text-sm text-gray-300">Each character displays their iconic quotes during scene transitions, maintaining immersion and building anticipation for the next dialogue exchange.</p>
                  </div>
                  
                  <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg">
                    <h4 className="font-semibold text-cinema-gold mb-2">Contextual sound effect library for narrative moments</h4>
                    <p className="text-sm text-gray-300">Ambient sounds and audio cues that match conversation settings - prison cells echo, forest scenes include wind, battle moments have distant sounds, enhancing emotional presence.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Active Conversation */
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Conversation History */}
            <Card className="bg-gray-800/50 border-gray-700 min-h-[500px]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {getCharacterHeadshot(character)}
                    <div className="ml-3">
                      <CardTitle className="text-xl text-cinema-gold">
                        VoiceScene with {character}
                      </CardTitle>
                      <p className="text-sm text-gray-400 mt-1">
                        {popularCharacters.find(c => c.name === character)?.movie || "Interactive Conversation"}
                        {currentAudioProfile && (
                          <span className="ml-2 text-xs text-cinema-gold/70">
                            • {currentAudioProfile.location}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAmbientEnabled(!isAmbientEnabled)}
                      className={`border ${isAmbientEnabled 
                        ? 'border-cinema-gold/50 text-cinema-gold hover:bg-cinema-gold/10' 
                        : 'border-gray-600 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {isAmbientEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                      <span className="ml-2 hidden sm:inline">
                        {isAmbientEnabled ? 'Ambient On' : 'Ambient Off'}
                      </span>
                    </Button>
                    <Badge variant="outline" className="border-cinema-gold text-cinema-gold">
                      Scene Active
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 max-h-[400px] overflow-y-auto">
                {conversation.map((message) => (
                  <div key={message.id} className="space-y-2">
                    {message.type === "scene" && (
                      <div className="bg-gray-900/70 p-4 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center mb-2">
                          <Camera className="h-4 w-4 text-blue-400 mr-2" />
                          <span className="text-blue-400 font-semibold text-sm">Scene Setup</span>
                        </div>
                        <p className="text-gray-300 italic">{message.content}</p>
                      </div>
                    )}
                    
                    {message.type === "character" && (
                      <div className="bg-cinema-gold/10 p-4 rounded-lg border-l-4 border-cinema-gold">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            {getCharacterHeadshot(message.character || character)}
                            <div className="ml-3">
                              <span className="text-cinema-gold font-semibold">{message.character}</span>
                              {currentlyPlaying === message.content && (
                                <span className="ml-2 text-xs text-cinema-gold animate-pulse">🔊 Speaking...</span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {message.audioUrl && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => playAudio(message.audioUrl!)}
                                className="border-cinema-gold/30 hover:border-cinema-gold"
                              >
                                <Volume2 className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => speakText(message.content)}
                              disabled={currentlyPlaying === message.content}
                              className="border-cinema-gold/30 hover:border-cinema-gold text-cinema-gold hover:text-cinema-gold"
                            >
                              {currentlyPlaying === message.content ? <Pause className="h-3 w-3 text-cinema-gold" /> : <Play className="h-3 w-3 text-cinema-gold" />}
                            </Button>
                          </div>
                        </div>
                        <p className="text-gray-200">{message.content}</p>
                      </div>
                    )}
                    
                    {message.type === "player" && (
                      <div className="bg-gray-700/50 p-4 rounded-lg border-l-4 border-gray-500 ml-8">
                        <div className="flex items-center mb-3">
                          {getPlayerHeadshot()}
                          <div className="ml-3">
                            <span className="text-gray-300 font-semibold text-sm">You</span>
                          </div>
                        </div>
                        <p className="text-gray-200">{message.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Player Input */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                {isListening && (
                  <div className="mb-4 p-4 bg-cinema-gold/20 border border-cinema-gold rounded-lg animate-pulse">
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-cinema-gold rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-cinema-gold rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-cinema-gold rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-lg font-medium text-cinema-gold">Listening... Speak now</span>
                      <Mic className="h-5 w-5 text-cinema-gold" />
                    </div>
                  </div>
                )}
                <div className="space-y-3">
                  {/* Voice Status and Instructions */}
                  <div className="text-center space-y-3">
                    {!speechSupported ? (
                      <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4">
                        <div className="flex items-center justify-center gap-2 text-yellow-400 mb-2">
                          <Mic className="h-5 w-5" />
                          <span className="font-medium">Microphone Access Required</span>
                        </div>
                        <p className="text-sm text-yellow-300 mb-3">
                          To enable voice conversation, please allow microphone access when your browser asks. 
                          Look for the microphone permission popup and click "Allow".
                        </p>
                        <Button
                          onClick={requestMicrophoneAccess}
                          className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black px-4 py-2"
                        >
                          <Mic className="h-4 w-4 mr-2" />
                          Enable Voice Input
                        </Button>
                      </div>
                    ) : isListening ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-center gap-2 text-cinema-gold">
                          <Mic className="h-5 w-5" />
                          <span className="text-lg font-medium">Listening... Speak now</span>
                        </div>
                        <Button
                          onClick={stopListening}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-sm"
                        >
                          Stop Listening
                        </Button>
                      </div>
                    ) : continueConversationMutation.isPending ? (
                      <div className="flex items-center justify-center gap-2 text-gray-400">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cinema-gold"></div>
                        <span className="text-sm">Character is responding...</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-gray-400 text-sm">Voice conversation ready</div>
                        <Button
                          onClick={startListening}
                          className="bg-cinema-gold hover:bg-cinema-gold/80 text-cinema-black px-4 py-2"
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
                      className="bg-gray-900/80 border-gray-600 focus:border-cinema-gold text-white placeholder:text-gray-400 resize-none"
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