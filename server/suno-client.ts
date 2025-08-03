import axios from 'axios';

export interface SunoGenerateResponse {
  id: string;
  title: string;
  image_url: string;
  lyric: string;
  audio_url: string;
  video_url: string;
  created_at: string;
  model_name: string;
  status: 'submitted' | 'queued' | 'streaming' | 'complete' | 'error';
  gpt_description_prompt: string;
  prompt: string;
  type: string;
  tags: string;
}

export interface SunoGenerateRequest {
  prompt: string;
  make_instrumental?: boolean;
  wait_audio?: boolean;
  model?: string;
  tags?: string;
}

class SunoClient {
  private baseUrl: string;
  private cookie: string;

  constructor() {
    this.baseUrl = process.env.SUNO_API_BASE_URL || 'https://suno-api.vercel.app';
    this.cookie = process.env.SUNO_COOKIE || '';
  }

  async generate(request: SunoGenerateRequest): Promise<SunoGenerateResponse[]> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/generate`,
        {
          prompt: request.prompt,
          make_instrumental: request.make_instrumental ?? false,
          wait_audio: request.wait_audio ?? false,
          model: request.model || 'chirp-v3-5',
          tags: request.tags || ''
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Cookie': this.cookie
          },
          timeout: 30000
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Suno generate error:', error.message);
      throw new Error(`Failed to generate soundtrack: ${error.message}`);
    }
  }

  async poll(ids: string): Promise<SunoGenerateResponse[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/api/get`,
        {
          params: { ids },
          headers: {
            'Cookie': this.cookie
          },
          timeout: 10000
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Suno poll error:', error.message);
      throw new Error(`Failed to poll soundtrack status: ${error.message}`);
    }
  }

  async waitForCompletion(id: string, maxWaitTime: number = 180): Promise<SunoGenerateResponse | null> {
    const startTime = Date.now();
    const pollInterval = 5000; // 5 seconds

    while (Date.now() - startTime < maxWaitTime * 1000) {
      try {
        const [result] = await this.poll(id);
        
        if (result.status === 'complete' && result.audio_url) {
          return result;
        }
        
        if (result.status === 'error') {
          throw new Error('Soundtrack generation failed');
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      } catch (error) {
        console.error('Error polling Suno API:', error);
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      }
    }

    return null; // Timeout
  }

  isConfigured(): boolean {
    return !!(this.baseUrl && this.cookie);
  }
}

export const sunoClient = new SunoClient();