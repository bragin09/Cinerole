import axios from 'axios';

export interface MubertTrackResponse {
  data: {
    id: string;
    session_id: string;
    parent_session_id?: string;
    playlist_index: string;
    prompt?: string;
    duration: number;
    intensity: string;
    mode: string;
    key?: string;
    bpm?: number;
    generations: Array<{
      session_id: string;
      format: string;
      bitrate: number;
      status: 'done' | 'generating' | 'failed';
      generated_at?: string;
      expired_at?: string;
      created_at: string;
      url?: string;
    }>;
  };
}

export interface MubertGenerateRequest {
  playlist_index?: string;
  duration: number;
  intensity?: 'low' | 'medium' | 'high';
  bitrate?: 32 | 96 | 128 | 192 | 256 | 320;
  format?: 'mp3' | 'wav';
  mode?: 'track' | 'jingle' | 'loop' | 'mix';
}

class MubertClient {
  private baseUrl: string;
  private customerId: string;
  private accessToken: string;

  constructor() {
    this.baseUrl = process.env.MUBERT_API_BASE_URL || 'https://music-api.mubert.com/api/v3';
    this.customerId = process.env.MUBERT_CUSTOMER_ID || '';
    this.accessToken = process.env.MUBERT_ACCESS_TOKEN || '';
  }

  private isConfigured(): boolean {
    return !!(this.customerId && this.accessToken);
  }

  async generate(request: MubertGenerateRequest): Promise<MubertTrackResponse> {
    if (!this.isConfigured()) {
      throw new Error('Mubert API not configured. Missing MUBERT_CUSTOMER_ID or MUBERT_ACCESS_TOKEN');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/public/tracks`,
        {
          playlist_index: request.playlist_index || "1.0.0",
          duration: request.duration,
          bitrate: request.bitrate || 128,
          format: request.format || 'mp3',
          intensity: request.intensity || 'medium',
          mode: request.mode || 'track'
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'customer-id': this.customerId,
            'access-token': this.accessToken
          },
          timeout: 60000 // Mubert can take longer to generate
        }
      );

      return response.data as MubertTrackResponse;
    } catch (error: any) {
      console.error('Mubert generate error:', error.message);
      throw new Error(`Failed to generate soundtrack: ${error.message}`);
    }
  }

  async getStreamLink(intensity: string = 'medium'): Promise<{ data: { link: string } }> {
    if (!this.isConfigured()) {
      throw new Error('Mubert API not configured');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/public/streaming/get-link`,
        {
          playlist_index: "1.0.0",
          bitrate: 320,
          intensity,
          type: 'http'
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'customer-id': this.customerId,
            'access-token': this.accessToken
          },
          timeout: 10000
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Mubert stream link error:', error.message);
      throw new Error(`Failed to get stream link: ${error.message}`);
    }
  }

  async getTrackById(trackId: string): Promise<MubertTrackResponse> {
    if (!this.isConfigured()) {
      throw new Error('Mubert API not configured');
    }

    try {
      const response = await axios.get(
        `${this.baseUrl}/public/tracks/${trackId}`,
        {
          headers: {
            'customer-id': this.customerId,
            'access-token': this.accessToken
          },
          timeout: 10000
        }
      );

      return response.data as MubertTrackResponse;
    } catch (error: any) {
      console.error('Mubert get track error:', error.message);
      throw new Error(`Failed to get track status: ${error.message}`);
    }
  }

  // Convert text prompt to Mubert-compatible tags
  static promptToTags(prompt: string): string {
    const moodMapping: Record<string, string> = {
      'epic': 'epic orchestral cinematic powerful',
      'mysterious': 'dark ambient mysterious atmospheric',
      'romantic': 'romantic gentle emotional piano',
      'action': 'action fast energetic driving',
      'peaceful': 'calm peaceful ambient nature',
      'tense': 'tense suspense thriller dark',
      'triumph': 'triumphant victory celebration',
      'melancholy': 'sad melancholy emotional piano'
    };

    // Extract mood from prompt
    const lowerPrompt = prompt.toLowerCase();
    for (const [mood, tags] of Object.entries(moodMapping)) {
      if (lowerPrompt.includes(mood)) {
        return tags;
      }
    }

    // Default fallback
    return 'cinematic atmospheric instrumental';
  }
}

export default MubertClient;