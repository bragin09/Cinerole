import MubertClient from './mubert-client';
import { storage } from './storage';
import type { InsertSoundtrack, Soundtrack } from '@shared/schema';

export interface SoundtrackGenerationData {
  sceneId: string;
  storyId: number;
  mood: string;
  narrative: string;
  character: string;
  setting: string;
  tension: string;
}

class SoundtrackService {
  private mubertClient: MubertClient;

  constructor() {
    this.mubertClient = new MubertClient();
  }
  async generateSceneSoundtrack(
    playerId: number,
    data: SoundtrackGenerationData
  ): Promise<Soundtrack> {
    // Check if soundtrack already exists for this scene
    const existing = await storage.getSoundtrackByScene(playerId, data.sceneId);
    if (existing && existing.status === 'completed' && existing.audioUrl) {
      console.log(`Using existing soundtrack for scene ${data.sceneId}`);
      return existing;
    }

    // Check player credits
    const player = await storage.getPlayer(playerId);
    if (!player || (player.credits || 0) < 1) {
      throw new Error('Insufficient credits for soundtrack generation');
    }

    // Create narrative-driven prompt
    const prompt = this.createSoundtrackPrompt(data);
    
    // Generate title
    const title = `${data.character} - ${data.setting}`;

    // Deduct credit first
    await storage.updatePlayerCredits(playerId, -1);
    
    // Record credit transaction
    await storage.createCreditTransaction({
      playerId,
      amount: -1,
      type: 'soundtrack_generation',
      description: `Generated soundtrack for scene: ${data.sceneId}`,
    });

    try {
      // Check if Mubert is configured
      const mubertConfigured = process.env.MUBERT_CUSTOMER_ID && process.env.MUBERT_ACCESS_TOKEN;
      if (!mubertConfigured) {
        console.log('Mubert not configured, creating demo soundtrack');
        return this.createDemoSoundtrack(playerId, data, title, prompt);
      }

      // Generate with Mubert
      const mubertResponse = await this.mubertClient.generate({
        playlist_index: "1.0.0", // Default cinematic playlist
        duration: 120, // 2 minutes
        intensity: data.tension === 'high' ? 'high' : data.tension === 'low' ? 'low' : 'medium',
        bitrate: 128,
        format: 'mp3',
        mode: 'track'
      });

      // Check if generation was successful and has a download URL
      const generation = mubertResponse.data.generations[0];
      const audioUrl = generation?.url;
      const trackStatus = generation?.status === 'done' ? 'completed' : 'generating';

      // Create soundtrack record
      const soundtrack = await storage.createSoundtrack({
        playerId,
        sceneId: data.sceneId,
        storyId: data.storyId,
        sunoId: mubertResponse.data.id, // Using sunoId field for Mubert track_id
        title,
        prompt,
        audioUrl,
        status: trackStatus,
        duration: mubertResponse.data.duration,
        tags: {
          mood: data.mood,
          narrative: data.narrative,
          character: data.character,
          setting: data.setting,
          tension: data.tension,
          mubertSessionId: mubertResponse.data.session_id,
          mubertIntensity: mubertResponse.data.intensity,
          mubertMode: mubertResponse.data.mode
        },
        creditsUsed: 1
      });

      // If track is still generating, start polling for completion
      if (trackStatus === 'generating') {
        this.pollMubertTrack(soundtrack.id, mubertResponse.data.id);
      }

      return soundtrack;
    } catch (error) {
      console.error('Soundtrack generation failed:', error);
      
      // Refund credit on failure
      await storage.updatePlayerCredits(playerId, 1);
      await storage.createCreditTransaction({
        playerId,
        amount: 1,
        type: 'soundtrack_refund',
        description: `Refund for failed soundtrack generation: ${data.sceneId}`,
      });

      throw error;
    }
  }

  private createSoundtrackPrompt(data: SoundtrackGenerationData): string {
    const prompts = {
      epic: `Compose a cinematic orchestral epic deeply inspired by Hans Zimmer and James Horner. Begin with soaring strings and powerful brass, building tension as ${data.character} faces destiny in ${data.setting}. Layer in thunderous percussion, ascending brass fanfares, and sweeping string sections that evoke courage, sacrifice, and legendary triumph. The piece should feel heroic, emotionally transcendent, and cinematically grand.`,
      
      mysterious: `Create atmospheric cinematic music inspired by Thomas Newman and Clint Mansell. Start with subtle, haunting ambient textures and mysterious piano motifs as ${data.character} explores the unknown in ${data.setting}. Gradually introduce dark strings, ethereal choir whispers, and unsettling percussion. The music should feel enigmatic, suspenseful, and emotionally complex.`,
      
      romantic: `Compose tender cinematic music in the style of John Williams' romantic themes. Begin with gentle solo piano expressing the heart of ${data.character} in ${data.setting}. Gradually layer in warm strings, soft woodwinds, and delicate harp arpeggios. The piece should evoke deep emotion, intimate connection, and timeless love.`,
      
      action: `Create intense action music inspired by Michael Giacchino and Brian Tyler. Drive forward with aggressive percussion, rapid string passages, and bold brass stabs as ${data.character} battles through ${data.setting}. Build with relentless energy, orchestral hits, and heroic themes. The music should feel urgent, powerful, and adrenaline-fueled.`,
      
      peaceful: `Compose serene cinematic music inspired by Ludovico Einaudi and Max Richter. Begin with gentle piano and soft string harmonies as ${data.character} finds tranquility in ${data.setting}. Add subtle nature textures, warm ambient pads, and delicate musical flourishes. The piece should feel calming, reflective, and spiritually uplifting.`,
      
      tense: `Create suspenseful cinematic music inspired by Hans Zimmer's psychological scores. Build tension with low, rumbling strings and subtle percussion as ${data.character} faces danger in ${data.setting}. Gradually add dissonant harmonies, anxious string tremolo, and ominous brass. The music should feel nerve-wracking, unpredictable, and psychologically intense.`,
      
      triumph: `Compose victorious cinematic music inspired by Alan Silvestri and John Williams. Burst forth with triumphant brass fanfares and soaring strings as ${data.character} achieves victory in ${data.setting}. Layer in powerful timpani, majestic choir, and heroic themes. The piece should feel celebratory, emotionally powerful, and cinematically triumphant.`,
      
      melancholy: `Create emotionally devastating cinematic music inspired by Thomas Newman and Dario Marianelli. Begin with a mournful solo instrument expressing the sorrow of ${data.character} in ${data.setting}. Gradually add weeping strings, haunting choir, and delicate piano. The piece should feel heartbreaking, beautifully tragic, and emotionally cathartic.`
    };

    const basePrompt = prompts[data.mood as keyof typeof prompts] || 
      `Compose cinematic instrumental music capturing the ${data.mood} atmosphere for ${data.character} in ${data.setting}. Create a rich orchestral soundscape that evokes deep emotion and narrative depth.`;

    // Add contextual narrative details for richer soundtrack generation
    const contextualDetails = data.narrative ? 
      ` Scene context: ${data.narrative}` : '';
    
    const tensionDetail = data.tension === 'high' ? 
      ' Build to an intense, climactic peak with dramatic orchestral swells.' :
      data.tension === 'low' ? 
      ' Maintain a gentle, contemplative pace with subtle musical layers.' :
      ' Develop with steady, building momentum and emotional depth.';

    return `${basePrompt}${contextualDetails}${tensionDetail} Instrumental only, no vocals, focus on orchestral and cinematic elements.`;
  }

  private async createDemoSoundtrack(
    playerId: number,
    data: SoundtrackGenerationData,
    title: string,
    prompt: string
  ): Promise<Soundtrack> {
    return storage.createSoundtrack({
      playerId,
      sceneId: data.sceneId,
      storyId: data.storyId,
      sunoId: `mubert_demo_${Date.now()}`,
      title,
      prompt,
      audioUrl: 'https://audio-previews.elements.envatousercontent.com/files/103682271/preview.mp3', // Demo cinematic audio
      status: 'completed',
      duration: 120,
      tags: {
        mood: data.mood,
        narrative: data.narrative,
        character: data.character,
        setting: data.setting,
        tension: data.tension,
        demo: true
      },
      creditsUsed: 1
    });
  }

  private async pollMubertTrack(soundtrackId: number, trackId: string) {
    const maxAttempts = 12; // 2 minutes max (12 * 10 seconds)
    let attempts = 0;

    const pollInterval = setInterval(async () => {
      attempts++;
      
      if (attempts > maxAttempts) {
        clearInterval(pollInterval);
        await storage.updateSoundtrack(soundtrackId, {
          status: 'failed'
        });
        console.log(`Mubert track ${trackId} generation timed out`);
        return;
      }

      try {
        // Get track status from Mubert
        const response = await this.mubertClient.getTrackById(trackId);
        const generation = response.data.generations[0];
        
        if (generation?.status === 'done' && generation.url) {
          clearInterval(pollInterval);
          await storage.updateSoundtrack(soundtrackId, {
            audioUrl: generation.url,
            status: 'completed',
            completedAt: new Date()
          });
          console.log(`Mubert track ${trackId} completed successfully`);
        } else if (generation?.status === 'failed') {
          clearInterval(pollInterval);
          await storage.updateSoundtrack(soundtrackId, {
            status: 'failed'
          });
          console.log(`Mubert track ${trackId} generation failed`);
        }
      } catch (error) {
        console.error(`Error polling Mubert track ${trackId}:`, error);
        // Continue polling unless max attempts reached
      }
    }, 10000); // Poll every 10 seconds
  }

  async getSoundtracksByPlayer(playerId: number): Promise<Soundtrack[]> {
    return storage.getSoundtracksByPlayer(playerId);
  }

  async getSoundtrackByScene(playerId: number, sceneId: string): Promise<Soundtrack | null> {
    return storage.getSoundtrackByScene(playerId, sceneId);
  }

  async createSoundtrackCollection(
    playerId: number,
    storyProgressId: number,
    soundtrackIds: number[]
  ): Promise<any> {
    // Check credits (3 credits for collection)
    const player = await storage.getPlayer(playerId);
    if (!player || (player.credits || 0) < 3) {
      throw new Error('Insufficient credits for soundtrack collection download');
    }

    // Deduct credits
    await storage.updatePlayerCredits(playerId, -3);
    await storage.createCreditTransaction({
      playerId,
      amount: -3,
      type: 'soundtrack_collection',
      description: `Created soundtrack collection for story progress ${storyProgressId}`,
    });

    // Create collection record
    const collection = await storage.createSoundtrackCollection({
      playerId,
      storyProgressId,
      title: `Story Soundtrack Collection - ${new Date().toLocaleDateString()}`,
      soundtrackIds: soundtrackIds,
      status: 'pending',
      creditsUsed: 3
    });

    // Generate ZIP URL (simplified for now)
    const zipUrl = `/api/soundtracks/collection/${collection.id}/download`;
    
    await storage.updateSoundtrackCollection(collection.id, {
      zipUrl,
      status: 'ready',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    return { ...collection, zipUrl };
  }
}

export const soundtrackService = new SoundtrackService();