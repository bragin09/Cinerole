import axios from 'axios';

export interface MubertGenerateResponse {
  status: 'success' | 'error';
  data?: {
    track_url: string;
    track_id: string;
    duration: number;
    bitrate: number;
    format: string;
  };
  error?: string;
  message?: string;
}

export interface MubertGenerateRequest {
  duration: number;
  tags?: string;
  mood?: string;
  intensity?: 'low' | 'medium' | 'high';
  bitrate?: 128 | 320;
  format?: 'mp3' | 'wav';
  mode?: 'track' | 'loop';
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

  async generate(request: MubertGenerateRequest): Promise<MubertGenerateResponse> {
    if (!this.isConfigured()) {
      throw new Error('Mubert API not configured. Missing MUBERT_CUSTOMER_ID or MUBERT_ACCESS_TOKEN');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/public/tracks`,
        {
          playlist_index: "1.0.0", // Default playlist
          duration: request.duration,
          bitrate: request.bitrate || 128,
          format: request.format || 'mp3',
          intensity: request.intensity || 'medium',
          mode: request.mode || 'track',
          tags: request.tags || '',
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

      if (response.data.status === 'success' && response.data.data) {
        return {
          status: 'success',
          data: {
            track_url: response.data.data.track_url,
            track_id: response.data.data.track_id || `mubert_${Date.now()}`,
            duration: response.data.data.duration || request.duration,
            bitrate: response.data.data.bitrate || request.bitrate || 128,
            format: response.data.data.format || request.format || 'mp3'
          }
        };
      } else {
        throw new Error(response.data.error || 'Unknown Mubert API error');
      }
    } catch (error: any) {
      console.error('Mubert generate error:', error.message);
      return {
        status: 'error',
        error: `Failed to generate soundtrack: ${error.message}`
      };
    }
  }

  async getStreamLink(mood: string = 'medium'): Promise<{ status: string; data?: { link: string } }> {
    if (!this.isConfigured()) {
      throw new Error('Mubert API not configured');
    }

    try {
      const response = await axios.get(
        `${this.baseUrl}/public/streaming/get-link`,
        {
          params: {
            playlist_index: "1.0.0",
            bitrate: 320,
            intensity: mood,
            type: 'http'
          },
          headers: {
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