// Contextual Ambient Audio System for VoiceScene Conversations
export interface AmbientAudioConfig {
  id: string;
  name: string;
  url: string;
  volume: number;
  loop: boolean;
  fadeInDuration: number;
  fadeOutDuration: number;
}

export interface SceneAudioProfile {
  character: string;
  location: string;
  ambientSounds: AmbientAudioConfig[];
  emotionalCues: {
    [emotion: string]: AmbientAudioConfig[];
  };
  actionCues: {
    [action: string]: AmbientAudioConfig;
  };
}

class AmbientAudioManager {
  private audioContext: AudioContext | null = null;
  private activeAudio: Map<string, {
    audioBuffer: AudioBuffer;
    gainNode: GainNode;
    sourceNode: AudioBufferSourceNode | null;
  }> = new Map();
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Resume audio context if it's suspended (required by browser policies)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
        console.log('[AMBIENT_AUDIO] Audio context resumed from suspended state');
      }
      
      this.isInitialized = true;
      console.log(`[AMBIENT_AUDIO] Audio context initialized - State: ${this.audioContext.state}, Sample Rate: ${this.audioContext.sampleRate}`);
    } catch (error) {
      console.error('[AMBIENT_AUDIO] Failed to initialize audio context:', error);
    }
  }

  private async createSynthesizedAmbient(config: AmbientAudioConfig): Promise<AudioBuffer> {
    if (!this.audioContext) throw new Error('Audio context not initialized');

    const duration = config.loop ? 10 : 5; // Loop duration for ambient sounds
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);

    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      
      // Generate contextual ambient sounds based on config ID
      switch (config.id) {
        case 'prison_echo':
          this.generatePrisonEcho(channelData, sampleRate);
          break;
        case 'forest_wind':
          this.generateForestWind(channelData, sampleRate);
          break;
        case 'graveyard_wind':
          this.generateGraveyardWind(channelData, sampleRate);
          break;
        case 'castle_echo':
          this.generateCastleEcho(channelData, sampleRate);
          break;
        case 'battlefield_distant':
          this.generateBattlefieldSounds(channelData, sampleRate);
          break;
        case 'spaceship_hum':
          this.generateSpaceshipHum(channelData, sampleRate);
          break;
        case 'gotham_night':
          this.generateGothamNight(channelData, sampleRate);
          break;
        case 'restaurant_ambience':
          this.generateRestaurantAmbience(channelData, sampleRate);
          break;
        case 'tension_rise':
          this.generateTensionRise(channelData, sampleRate);
          break;
        case 'memory_echo':
          this.generateMemoryEcho(channelData, sampleRate);
          break;
        case 'dramatic_silence':
          this.generateDramaticSilence(channelData, sampleRate);
          break;
        case 'heartbeat':
          this.generateHeartbeat(channelData, sampleRate);
          break;
        case 'test_sound':
          // Simple test tone for audio verification
          for (let i = 0; i < channelData.length; i++) {
            const time = i / sampleRate;
            channelData[i] = Math.sin(time * 440 * 2 * Math.PI) * 0.8;
          }
          break;
        default:
          // Default gentle ambient
          this.generateGenericAmbient(channelData, sampleRate);
      }
    }

    return buffer;
  }

  private generatePrisonEcho(data: Float32Array, sampleRate: number) {
    // Prison cell reverb with dripping sounds
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Dripping sound every 3-5 seconds
      if (Math.floor(time) % 4 === 0 && (time % 1) < 0.1) {
        sample += Math.exp(-((time % 1) * 50)) * 0.3;
      }
      
      // Reverb simulation
      sample += (Math.random() - 0.5) * 0.05 * Math.sin(time * 0.5);
      data[i] = sample;
    }
  }

  private generateForestWind(data: Float32Array, sampleRate: number) {
    // Wind through trees with occasional bird sounds
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Wind noise
      sample += (Math.random() - 0.5) * 0.4 * Math.sin(time * 0.3) * Math.sin(time * 0.7);
      
      // Leaves rustling
      sample += (Math.random() - 0.5) * 0.2 * Math.sin(time * 2) * Math.cos(time * 3);
      
      // Occasional bird chirp
      if (Math.random() < 0.0002) {
        sample += Math.sin(time * sampleRate * 0.01) * 0.1 * Math.exp(-(time % 1) * 10);
      }
      
      data[i] = sample * 0.6;
    }
  }

  private generateGraveyardWind(data: Float32Array, sampleRate: number) {
    // Subtle, realistic wind sound - much quieter and more atmospheric
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Very gentle white noise base - much softer
      let noise = (Math.random() - 0.5) * 0.3;
      
      // Soft low-frequency rumble for distant wind
      sample += Math.sin(time * 2 * Math.PI * 30) * 0.1;
      sample += Math.sin(time * 2 * Math.PI * 45) * 0.08;
      
      // Gentle noise modulation for wind texture
      sample += noise * 0.15 * (0.8 + 0.2 * Math.sin(time * 0.2));
      
      // Very subtle gusting - barely noticeable
      const gustStrength = 0.9 + 0.1 * Math.sin(time * 0.1);
      sample *= gustStrength;
      
      // Occasional very soft whistle
      if (Math.random() < 0.0005) {
        sample += Math.sin(time * 2 * Math.PI * 400) * 0.05 * Math.exp(-((time % 2) * 3));
      }
      
      data[i] = sample * 0.15; // Much quieter overall
    }
  }

  private generateCastleEcho(data: Float32Array, sampleRate: number) {
    // Medieval castle reverb
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Stone echo
      sample += (Math.random() - 0.5) * 0.1 * Math.sin(time * 0.2);
      
      // Distant footsteps
      if (Math.floor(time * 2) % 5 === 0 && (time * 2) % 1 < 0.1) {
        sample += Math.exp(-((time * 2) % 1) * 20) * 0.2;
      }
      
      data[i] = sample * 0.4;
    }
  }

  private generateBattlefieldSounds(data: Float32Array, sampleRate: number) {
    // Distant battle sounds
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Distant drums
      sample += Math.sin(time * 2) * 0.2 * Math.sin(time * 0.5);
      
      // Metal clashing
      if (Math.random() < 0.0005) {
        sample += (Math.random() - 0.5) * 0.3 * Math.exp(-((time % 1) * 15));
      }
      
      data[i] = sample * 0.6;
    }
  }

  private generateSpaceshipHum(data: Float32Array, sampleRate: number) {
    // Futuristic spaceship ambience
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Engine hum
      sample += Math.sin(time * 60) * 0.3;
      sample += Math.sin(time * 45) * 0.2;
      
      // Electronic beeps
      if (Math.random() < 0.0003) {
        sample += Math.sin(time * sampleRate * 0.02) * 0.1;
      }
      
      data[i] = sample * 0.5;
    }
  }

  private generateGothamNight(data: Float32Array, sampleRate: number) {
    // Dark city atmosphere
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // City hum
      sample += Math.sin(time * 30) * 0.2;
      
      // Distant sirens
      if (Math.random() < 0.0001) {
        sample += Math.sin(time * sampleRate * 0.03) * 0.15 * Math.sin(time * 2);
      }
      
      data[i] = sample * 0.4;
    }
  }

  private generateRestaurantAmbience(data: Float32Array, sampleRate: number) {
    // Upscale restaurant atmosphere
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Gentle murmur
      sample += (Math.random() - 0.5) * 0.3 * Math.sin(time * 0.8);
      
      // Occasional clink
      if (Math.random() < 0.0002) {
        sample += Math.exp(-((time % 1) * 20)) * 0.1;
      }
      
      data[i] = sample * 0.3;
    }
  }

  private generateTensionRise(data: Float32Array, sampleRate: number) {
    // Building tension sound
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      const progress = time / (data.length / sampleRate);
      let sample = 0;
      
      // Rising frequency
      sample += Math.sin(time * (20 + progress * 40)) * (0.1 + progress * 0.3);
      
      data[i] = sample;
    }
  }

  private generateMemoryEcho(data: Float32Array, sampleRate: number) {
    // Nostalgic echo effect
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Soft reverb
      sample += (Math.random() - 0.5) * 0.2 * Math.sin(time * 0.3);
      sample += Math.sin(time * 0.5) * 0.1;
      
      data[i] = sample * 0.3;
    }
  }

  private generateDramaticSilence(data: Float32Array, sampleRate: number) {
    // Near silence with subtle tension
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Very subtle low frequency
      sample += Math.sin(time * 10) * 0.05;
      
      data[i] = sample;
    }
  }

  private generateHeartbeat(data: Float32Array, sampleRate: number) {
    // Heartbeat rhythm
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      // Heartbeat every 1.2 seconds
      const beatTime = (time % 1.2) / 1.2;
      if (beatTime < 0.1) {
        sample += Math.exp(-(beatTime * 30)) * 0.4;
      } else if (beatTime > 0.15 && beatTime < 0.25) {
        sample += Math.exp(-((beatTime - 0.15) * 50)) * 0.2;
      }
      
      data[i] = sample;
    }
  }

  private generateGenericAmbient(data: Float32Array, sampleRate: number) {
    // Gentle ambient background
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;
      
      sample += Math.sin(time * 0.5) * 0.1;
      sample += (Math.random() - 0.5) * 0.05;
      
      data[i] = sample;
    }
  }

  async playAmbient(config: AmbientAudioConfig): Promise<void> {
    try {
      // Stop existing audio with same ID
      await this.stopAmbient(config.id);

      console.log(`[AMBIENT_AUDIO] Playing real audio file for: ${config.name}`);
      
      // Use HTML5 Audio for real ambient sounds
      const audio = new Audio();
      
      // Set audio source based on config ID - try multiple sources
      switch (config.id) {
        case 'graveyard_wind':
          // Try multiple authentic ambient sources with fallbacks
          const windSources = [
            'https://archive.org/download/DarkWindsAndChillsAtmosphere/DarkWind_Atmosphere.mp3',
            'https://archive.org/download/WindNightAtmosphere/WindNight_Loop.mp3',
            'https://sampleswap.org/samples-ghost/DRUMS%20(FULL%20KITS)/EFFECTS%20and%20NOISES/atmosphere/205[kb]eerie-wind.aif.mp3'
          ];
          // Use first available source
          audio.src = windSources[0];
          
          // Add error fallback to try next sources
          let currentIndex = 0;
          const tryNextSource = () => {
            currentIndex++;
            if (currentIndex < windSources.length) {
              console.log(`[AMBIENT_AUDIO] Trying backup source ${currentIndex + 1}/${windSources.length}`);
              audio.src = windSources[currentIndex];
              audio.load();
            } else {
              console.log('[AMBIENT_AUDIO] All sources failed, using synthesized');
              this.playSynthesizedAmbient(config);
            }
          };
          
          audio.onerror = tryNextSource;
          break;
        case 'test_sound':
          // Keep synthesized test tone
          return this.playSynthesizedAmbient(config);
        default:
          // Fallback to synthesized for other sounds
          return this.playSynthesizedAmbient(config);
      }
      
      audio.volume = config.volume;
      audio.loop = config.loop;
      
      // Store reference for stopping later
      this.activeAudio.set(config.id, {
        audioBuffer: null as any,
        gainNode: null as any,
        sourceNode: audio as any
      });
      
      audio.onloadstart = () => console.log(`[AMBIENT_AUDIO] Loading ${config.name}...`);
      audio.oncanplay = () => console.log(`[AMBIENT_AUDIO] Ready to play ${config.name}`);
      audio.onerror = (e) => {
        console.error(`[AMBIENT_AUDIO] Failed to load ${config.name}, falling back to synthesized`);
        this.playSynthesizedAmbient(config);
      };
      
      await audio.play();
      console.log(`[AMBIENT_AUDIO] ✓ Now playing real audio: ${config.name}`);
      
    } catch (error) {
      console.error(`[AMBIENT_AUDIO] Failed to play real audio, falling back to synthesized:`, error);
      return this.playSynthesizedAmbient(config);
    }
  }

  private async playSynthesizedAmbient(config: AmbientAudioConfig): Promise<void> {
    if (!this.audioContext) {
      await this.initialize();
      if (!this.audioContext) {
        console.error('[AMBIENT_AUDIO] Audio context initialization failed');
        return;
      }
    }

    // Ensure audio context is running
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('[AMBIENT_AUDIO] Audio context resumed during playback');
      } catch (error) {
        console.error('[AMBIENT_AUDIO] Failed to resume audio context:', error);
        return;
      }
    }

    try {
      // Stop existing audio with same ID
      await this.stopAmbient(config.id);

      console.log(`[AMBIENT_AUDIO] Creating synthesized audio buffer for: ${config.name}`);
      
      // Create audio buffer
      const audioBuffer = await this.createSynthesizedAmbient(config);
      console.log(`[AMBIENT_AUDIO] Audio buffer created - Duration: ${audioBuffer.duration}s, Channels: ${audioBuffer.numberOfChannels}`);

      // Create gain node for volume control
      const gainNode = this.audioContext.createGain();
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(
        config.volume,
        this.audioContext.currentTime + config.fadeInDuration
      );
      gainNode.connect(this.audioContext.destination);

      // Create and start source
      const sourceNode = this.audioContext.createBufferSource();
      sourceNode.buffer = audioBuffer;
      sourceNode.loop = config.loop;
      sourceNode.connect(gainNode);
      sourceNode.start();

      console.log(`[AMBIENT_AUDIO] Synthesized audio source started - Volume: ${config.volume}, Loop: ${config.loop}`);

      this.activeAudio.set(config.id, {
        audioBuffer,
        gainNode,
        sourceNode
      });

      console.log(`[AMBIENT_AUDIO] ✓ Now playing synthesized: ${config.name}`);
    } catch (error) {
      console.error(`[AMBIENT_AUDIO] Failed to play synthesized ${config.name}:`, error);
    }
  }

  async stopAmbient(audioId: string): Promise<void> {
    const audio = this.activeAudio.get(audioId);
    if (!audio) return;

    try {
      // Check if it's an HTML5 Audio element
      if (audio.sourceNode instanceof HTMLAudioElement) {
        audio.sourceNode.pause();
        audio.sourceNode.currentTime = 0;
        console.log(`[AMBIENT_AUDIO] Stopped HTML5 audio: ${audioId}`);
      } else if (audio.sourceNode && this.audioContext) {
        // Web Audio API source
        if (audio.gainNode) {
          audio.gainNode.gain.linearRampToValueAtTime(
            0,
            this.audioContext.currentTime + 0.5
          );
        }

        // Stop after fade
        setTimeout(() => {
          if (audio.sourceNode && 'stop' in audio.sourceNode) {
            audio.sourceNode.stop();
          }
        }, 500);
        
        console.log(`[AMBIENT_AUDIO] Stopped Web Audio: ${audioId}`);
      }

      this.activeAudio.delete(audioId);
    } catch (error) {
      console.error(`[AMBIENT_AUDIO] Error stopping ${audioId}:`, error);
      this.activeAudio.delete(audioId);
    }
  }

  async stopAllAmbient(): Promise<void> {
    const promises = Array.from(this.activeAudio.keys()).map(id => this.stopAmbient(id));
    await Promise.all(promises);
  }

  setVolume(audioId: string, volume: number): void {
    const audio = this.activeAudio.get(audioId);
    if (audio && this.audioContext) {
      audio.gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    }
  }
}

// Scene Audio Profiles for Each Character
export const sceneAudioProfiles: SceneAudioProfile[] = [
  {
    character: "Scar",
    location: "Elephant Graveyard",
    ambientSounds: [
      {
        id: "graveyard_wind",
        name: "Eerie Graveyard Wind",
        url: "", // Generated synthetically
        volume: 0.2,
        loop: true,
        fadeInDuration: 2,
        fadeOutDuration: 2
      }
    ],
    emotionalCues: {
      bitter: [
        {
          id: "tension_rise",
          name: "Rising Tension",
          url: "",
          volume: 0.6,
          loop: false,
          fadeInDuration: 1,
          fadeOutDuration: 1
        }
      ],
      nostalgic: [
        {
          id: "memory_echo",
          name: "Memory Echo",
          url: "",
          volume: 0.7,
          loop: true,
          fadeInDuration: 3,
          fadeOutDuration: 2
        }
      ],
      cold: [
        {
          id: "dramatic_silence",
          name: "Dramatic Silence",
          url: "",
          volume: 0.1,
          loop: true,
          fadeInDuration: 2,
          fadeOutDuration: 1
        }
      ]
    },
    actionCues: {
      revelation: {
        id: "heartbeat",
        name: "Heartbeat",
        url: "",
        volume: 0.2,
        loop: false,
        fadeInDuration: 0.5,
        fadeOutDuration: 2
      }
    }
  },
  {
    character: "Hannibal Lecter",
    location: "Prison Cell",
    ambientSounds: [
      {
        id: "prison_echo",
        name: "Prison Echo",
        url: "",
        volume: 0.25,
        loop: true,
        fadeInDuration: 2,
        fadeOutDuration: 2
      }
    ],
    emotionalCues: {
      menacing: [
        {
          id: "tension_rise",
          name: "Building Menace",
          url: "",
          volume: 0.15,
          loop: false,
          fadeInDuration: 2,
          fadeOutDuration: 1
        }
      ]
    },
    actionCues: {
      psychological: {
        id: "heartbeat",
        name: "Psychological Tension",
        url: "",
        volume: 0.15,
        loop: true,
        fadeInDuration: 1,
        fadeOutDuration: 2
      }
    }
  },
  {
    character: "Tyler Durden",
    location: "Fight Club",
    ambientSounds: [
      {
        id: "gotham_night",
        name: "Urban Night",
        url: "",
        volume: 0.2,
        loop: true,
        fadeInDuration: 2,
        fadeOutDuration: 2
      }
    ],
    emotionalCues: {},
    actionCues: {}
  },
  {
    character: "The Joker",
    location: "Gotham City",
    ambientSounds: [
      {
        id: "gotham_night",
        name: "Gotham Night",
        url: "",
        volume: 0.3,
        loop: true,
        fadeInDuration: 2,
        fadeOutDuration: 2
      }
    ],
    emotionalCues: {
      chaos: [
        {
          id: "tension_rise",
          name: "Chaotic Energy",
          url: "",
          volume: 0.25,
          loop: false,
          fadeInDuration: 1,
          fadeOutDuration: 1
        }
      ]
    },
    actionCues: {}
  },
  {
    character: "Darth Vader",
    location: "Star Destroyer",
    ambientSounds: [
      {
        id: "spaceship_hum",
        name: "Imperial Ship",
        url: "",
        volume: 0.3,
        loop: true,
        fadeInDuration: 2,
        fadeOutDuration: 2
      }
    ],
    emotionalCues: {},
    actionCues: {}
  }
];

export const ambientAudioManager = new AmbientAudioManager();