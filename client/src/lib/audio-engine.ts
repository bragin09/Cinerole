import type { EmotionalState, DirectorStyle } from "@shared/schema";

export interface AudioProfile {
  id: string;
  name: string;
  voiceStyle: string;
  musicTheme: string;
  ambientSounds: string[];
  emotionalCues: {
    [emotion: string]: {
      music: string;
      effects: string[];
      intensity: number;
    };
  };
}

export interface VoiceActingConfig {
  character: string;
  voiceId: string;
  pitch: number;
  speed: number;
  emotion: string;
  text: string;
}

export interface AudioScene {
  dialogue: VoiceActingConfig[];
  ambientTrack: string;
  musicTrack: string;
  soundEffects: string[];
  emotionalIntensity: number;
}

// Director-specific audio profiles
export const directorAudioProfiles: Record<string, AudioProfile> = {
  nolan: {
    id: "nolan",
    name: "Christopher Nolan",
    voiceStyle: "deep-contemplative",
    musicTheme: "orchestral-tension",
    ambientSounds: ["city-hum", "clock-ticking", "distant-traffic"],
    emotionalCues: {
      suspicion: {
        music: "dark-strings-building",
        effects: ["heartbeat", "distant-thunder"],
        intensity: 0.8
      },
      trust: {
        music: "warm-brass-hopeful",
        effects: ["gentle-wind", "soft-chimes"],
        intensity: 0.6
      },
      determination: {
        music: "driving-percussion",
        effects: ["footsteps", "door-close"],
        intensity: 0.9
      },
      fear: {
        music: "dissonant-crescendo",
        effects: ["glass-break", "echo-whispers"],
        intensity: 1.0
      }
    }
  },
  tarantino: {
    id: "tarantino",
    name: "Quentin Tarantino",
    voiceStyle: "sharp-confident",
    musicTheme: "vintage-eclectic",
    ambientSounds: ["vinyl-crackle", "bar-chatter", "car-engine"],
    emotionalCues: {
      suspicion: {
        music: "surf-guitar-tension",
        effects: ["leather-creak", "gunshot-distant"],
        intensity: 0.7
      },
      trust: {
        music: "soul-groove-warm",
        effects: ["laughter", "glasses-clink"],
        intensity: 0.5
      },
      determination: {
        music: "rock-anthem-build",
        effects: ["car-door-slam", "boots-walk"],
        intensity: 0.8
      },
      fear: {
        music: "spaghetti-western-dread",
        effects: ["wind-howl", "church-bell"],
        intensity: 0.9
      }
    }
  },
  malick: {
    id: "malick",
    name: "Terrence Malick",
    voiceStyle: "whispered-poetic",
    musicTheme: "ethereal-orchestral",
    ambientSounds: ["nature-symphony", "wind-through-trees", "water-flow"],
    emotionalCues: {
      suspicion: {
        music: "haunting-strings",
        effects: ["crow-caw", "leaves-rustle"],
        intensity: 0.6
      },
      trust: {
        music: "angelic-choir",
        effects: ["bird-song", "gentle-breeze"],
        intensity: 0.4
      },
      determination: {
        music: "majestic-brass",
        effects: ["thunder-roll", "rain-begin"],
        intensity: 0.7
      },
      fear: {
        music: "discordant-nature",
        effects: ["storm-approach", "silence-break"],
        intensity: 0.8
      }
    }
  },
  kubrick: {
    id: "kubrick",
    name: "Stanley Kubrick",
    voiceStyle: "calculated-precise",
    musicTheme: "classical-reimagined",
    ambientSounds: ["mechanical-hum", "echo-chambers", "sterile-silence"],
    emotionalCues: {
      suspicion: {
        music: "baroque-distorted",
        effects: ["machinery-whir", "electronic-pulse"],
        intensity: 0.9
      },
      trust: {
        music: "waltz-elegant",
        effects: ["crystal-chimes", "soft-harp"],
        intensity: 0.5
      },
      determination: {
        music: "military-march",
        effects: ["boots-march", "flag-flutter"],
        intensity: 0.8
      },
      fear: {
        music: "choir-nightmare",
        effects: ["screech-metal", "void-echo"],
        intensity: 1.0
      }
    }
  },
  scorsese: {
    id: "scorsese",
    name: "Martin Scorsese",
    voiceStyle: "intense-emotional",
    musicTheme: "rock-opera",
    ambientSounds: ["city-energy", "restaurant-buzz", "phone-ring"],
    emotionalCues: {
      suspicion: {
        music: "jazz-noir-build",
        effects: ["footsteps-alley", "door-creak"],
        intensity: 0.8
      },
      trust: {
        music: "italian-warmth",
        effects: ["family-dinner", "wine-pour"],
        intensity: 0.6
      },
      determination: {
        music: "rock-driving-beat",
        effects: ["car-screech", "phone-slam"],
        intensity: 0.9
      },
      fear: {
        music: "operatic-chaos",
        effects: ["glass-shatter", "siren-wail"],
        intensity: 1.0
      }
    }
  },
  wright: {
    id: "wright",
    name: "Edgar Wright",
    voiceStyle: "rhythmic-dynamic",
    musicTheme: "electronic-fusion",
    ambientSounds: ["urban-pulse", "neon-buzz", "coffee-shop"],
    emotionalCues: {
      suspicion: {
        music: "synth-mystery",
        effects: ["keyboard-type", "phone-buzz"],
        intensity: 0.7
      },
      trust: {
        music: "indie-pop-bright",
        effects: ["laughter-friends", "record-spin"],
        intensity: 0.5
      },
      determination: {
        music: "electronic-anthem",
        effects: ["camera-click", "bass-drop"],
        intensity: 0.8
      },
      fear: {
        music: "digital-distortion",
        effects: ["glitch-sound", "error-beep"],
        intensity: 0.9
      }
    }
  }
};

export class CinematicAudioEngine {
  private audioContext: AudioContext | null = null;
  private currentTracks: Map<string, OscillatorNode> = new Map();
  private masterVolume: GainNode | null = null;
  private musicVolume: GainNode | null = null;
  private ambientVolume: GainNode | null = null;
  private effectsVolume: GainNode | null = null;
  private currentProfile: AudioProfile | null = null;

  constructor() {
    this.initializeAudioContext();
  }

  private initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.setupAudioNodes();
    } catch (error) {
      console.warn("Audio context initialization failed:", error);
    }
  }

  private setupAudioNodes() {
    if (!this.audioContext) return;

    this.masterVolume = this.audioContext.createGain();
    this.musicVolume = this.audioContext.createGain();
    this.ambientVolume = this.audioContext.createGain();
    this.effectsVolume = this.audioContext.createGain();

    this.masterVolume.connect(this.audioContext.destination);
    this.musicVolume.connect(this.masterVolume);
    this.ambientVolume.connect(this.masterVolume);
    this.effectsVolume.connect(this.masterVolume);

    // Set default volumes
    this.masterVolume.gain.value = 0.7;
    this.musicVolume.gain.value = 0.6;
    this.ambientVolume.gain.value = 0.4;
    this.effectsVolume.gain.value = 0.8;
  }

  setDirectorProfile(directorId: string) {
    this.currentProfile = directorAudioProfiles[directorId] || directorAudioProfiles.nolan;
  }

  async playDialogue(config: VoiceActingConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(`Playing dialogue: "${config.text}" with voice ${config.voiceId}`);
      
      if (!('speechSynthesis' in window)) {
        console.warn('Speech synthesis not supported');
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Wait for voices to load if not already loaded
      const playWithVoices = () => {
        const voices = speechSynthesis.getVoices();
        console.log('Available voices:', voices.length);
        
        const utterance = new SpeechSynthesisUtterance(config.text);
        utterance.pitch = Math.max(0.1, Math.min(2, config.pitch));
        utterance.rate = Math.max(0.1, Math.min(10, config.speed));
        utterance.volume = 0.9;
        
        // Find best voice match
        let selectedVoice = voices.find(voice => 
          voice.lang.includes('en') && voice.localService
        );
        
        if (!selectedVoice) {
          selectedVoice = voices.find(voice => voice.lang.includes('en'));
        }
        
        if (!selectedVoice && voices.length > 0) {
          selectedVoice = voices[0];
        }
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          console.log('Using voice:', selectedVoice.name);
        } else {
          console.warn('No voices available');
        }
        
        utterance.onstart = () => {
          console.log('Speech started');
        };
        
        utterance.onend = () => {
          console.log('Speech ended');
          resolve();
        };
        
        utterance.onerror = (event) => {
          console.error('Speech error:', event.error);
          reject(new Error(`Speech synthesis error: ${event.error}`));
        };
        
        // Cancel any existing speech
        speechSynthesis.cancel();
        
        // Small delay to ensure cancellation is processed
        setTimeout(() => {
          speechSynthesis.speak(utterance);
        }, 100);
      };

      // Check if voices are already loaded
      const voices = speechSynthesis.getVoices();
      if (voices.length > 0) {
        playWithVoices();
      } else {
        // Wait for voices to load
        const voicesLoadedHandler = () => {
          speechSynthesis.removeEventListener('voiceschanged', voicesLoadedHandler);
          playWithVoices();
        };
        speechSynthesis.addEventListener('voiceschanged', voicesLoadedHandler);
        
        // Fallback timeout in case voiceschanged doesn't fire
        setTimeout(() => {
          speechSynthesis.removeEventListener('voiceschanged', voicesLoadedHandler);
          playWithVoices();
        }, 1000);
      }
    });
  }

  playAmbientSoundscape(emotionalState: EmotionalState) {
    if (!this.currentProfile || !this.audioContext) return;

    const dominantEmotion = this.getDominantEmotion(emotionalState);
    const audioConfig = this.currentProfile.emotionalCues[dominantEmotion];
    
    if (audioConfig) {
      this.playAmbientTrack(audioConfig.music, audioConfig.intensity);
      audioConfig.effects.forEach(effect => this.playSoundEffect(effect));
    }
  }

  private playAmbientTrack(trackName: string, intensity: number) {
    // Generate synthetic ambient audio based on track name
    if (!this.audioContext || !this.ambientVolume) return;

    this.stopTrack("ambient");
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.ambientVolume);
    
    // Configure based on track type
    switch (trackName) {
      case "dark-strings-building":
        oscillator.frequency.setValueAtTime(80, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(120, this.audioContext.currentTime + 2);
        break;
      case "warm-brass-hopeful":
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        oscillator.type = "sawtooth";
        break;
      case "driving-percussion":
        oscillator.frequency.setValueAtTime(60, this.audioContext.currentTime);
        oscillator.type = "square";
        break;
      default:
        oscillator.frequency.setValueAtTime(110, this.audioContext.currentTime);
    }
    
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(intensity * 0.3, this.audioContext.currentTime + 0.5);
    
    oscillator.start();
    this.currentTracks.set("ambient", oscillator);
  }

  private playSoundEffect(effectName: string) {
    if (!this.audioContext || !this.effectsVolume) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.effectsVolume);
    
    // Configure effect based on name
    switch (effectName) {
      case "heartbeat":
        oscillator.frequency.setValueAtTime(40, this.audioContext.currentTime);
        oscillator.type = "sine";
        gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        break;
      case "footsteps":
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.type = "square";
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        break;
      case "wind-howl":
        oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(300, this.audioContext.currentTime + 1);
        oscillator.type = "sawtooth";
        break;
      default:
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
    }
    
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 1);
  }

  private stopTrack(trackId: string) {
    const track = this.currentTracks.get(trackId);
    if (track) {
      track.stop();
      this.currentTracks.delete(trackId);
    }
  }

  private getDominantEmotion(emotionalState: EmotionalState): string {
    const emotions = Object.entries(emotionalState);
    emotions.sort(([,a], [,b]) => b - a);
    return emotions[0][0];
  }

  setVolume(channel: "master" | "music" | "ambient" | "effects", volume: number) {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    
    switch (channel) {
      case "master":
        if (this.masterVolume) this.masterVolume.gain.value = clampedVolume;
        break;
      case "music":
        if (this.musicVolume) this.musicVolume.gain.value = clampedVolume;
        break;
      case "ambient":
        if (this.ambientVolume) this.ambientVolume.gain.value = clampedVolume;
        break;
      case "effects":
        if (this.effectsVolume) this.effectsVolume.gain.value = clampedVolume;
        break;
    }
  }

  stopAllAudio() {
    this.currentTracks.forEach((track, id) => {
      track.stop();
    });
    this.currentTracks.clear();
    
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
  }

  pause() {
    if (this.audioContext && this.audioContext.state === 'running') {
      this.audioContext.suspend();
    }
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  getAudioVisualization(): number[] {
    // Return normalized audio levels for visualization
    // In a real implementation, this would use AnalyserNode
    return Array.from({ length: 32 }, () => Math.random() * 0.8);
  }
}

export const cinematicAudioEngine = new CinematicAudioEngine();