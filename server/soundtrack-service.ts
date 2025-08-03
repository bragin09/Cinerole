import { sunoClient } from './suno-client';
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
      // Check if Suno is configured
      if (!sunoClient.isConfigured()) {
        console.log('Suno not configured, creating demo soundtrack');
        return this.createDemoSoundtrack(playerId, data, title, prompt);
      }

      // Generate with Suno
      const [sunoResponse] = await sunoClient.generate({
        prompt,
        make_instrumental: true,
        wait_audio: false,
        tags: `${data.mood}, cinematic, ${data.tension}, atmospheric`
      });

      // Create soundtrack record
      const soundtrack = await storage.createSoundtrack({
        playerId,
        sceneId: data.sceneId,
        storyId: data.storyId,
        sunoId: sunoResponse.id,
        title,
        prompt,
        status: 'generating',
        tags: {
          mood: data.mood,
          narrative: data.narrative,
          character: data.character,
          setting: data.setting,
          tension: data.tension
        },
        creditsUsed: 1
      });

      // Start background polling for completion
      this.pollForCompletion(soundtrack.id, sunoResponse.id);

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
      epic: `Orchestral epic music with soaring strings and brass, building tension for ${data.character} in ${data.setting}`,
      mysterious: `Dark ambient music with subtle percussion, creating mystery for ${data.character} exploring ${data.setting}`,
      romantic: `Gentle piano and strings, emotional and heartwarming for ${data.character} in ${data.setting}`,
      action: `Fast-paced orchestral action music with driving percussion for ${data.character} facing conflict in ${data.setting}`,
      peaceful: `Calm ambient music with nature sounds and soft instruments for ${data.character} in peaceful ${data.setting}`,
      tense: `Suspenseful music with low strings and percussion building anxiety for ${data.character} in dangerous ${data.setting}`,
      triumph: `Victorious orchestral music with brass and timpani celebrating ${data.character}'s success in ${data.setting}`,
      melancholy: `Sad piano music with strings expressing sorrow for ${data.character} in tragic ${data.setting}`
    };

    const basePrompt = prompts[data.mood as keyof typeof prompts] || 
      `Cinematic music capturing the ${data.mood} atmosphere for ${data.character} in ${data.setting}`;

    return `${basePrompt}. ${data.narrative}. Instrumental only, no vocals.`;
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
      sunoId: `demo_${Date.now()}`,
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

  private async pollForCompletion(soundtrackId: number, sunoId: string) {
    try {
      const result = await sunoClient.waitForCompletion(sunoId, 180); // 3 minutes max
      
      if (result && result.audio_url) {
        await storage.updateSoundtrack(soundtrackId, {
          audioUrl: result.audio_url,
          status: 'completed',
          duration: this.extractDuration(result),
          completedAt: new Date()
        });
        console.log(`Soundtrack ${soundtrackId} completed successfully`);
      } else {
        await storage.updateSoundtrack(soundtrackId, {
          status: 'failed'
        });
        console.log(`Soundtrack ${soundtrackId} generation timed out`);
      }
    } catch (error) {
      console.error(`Failed to complete soundtrack ${soundtrackId}:`, error);
      await storage.updateSoundtrack(soundtrackId, {
        status: 'failed'
      });
    }
  }

  private extractDuration(sunoResult: any): number | undefined {
    // Extract duration from Suno response if available
    // This would depend on Suno's actual response format
    return 120; // Default to 2 minutes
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