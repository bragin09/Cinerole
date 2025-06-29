import { OpenAI } from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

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

interface CharacterProfile {
  name: string;
  movie: string;
  voiceId?: string; // ElevenLabs voice ID
  personality: string;
  speakingStyle: string;
  motivations: string;
}

// Character database with voice profiles
const characterProfiles: Record<string, CharacterProfile> = {
  "tyler durden": {
    name: "Tyler Durden",
    movie: "Fight Club",
    voiceId: "voice_tyler_durden", // Placeholder - would be actual ElevenLabs voice ID
    personality: "Charismatic, anarchistic, nihilistic philosopher who challenges societal norms",
    speakingStyle: "Confident, provocative, philosophical with dark humor and sharp wit",
    motivations: "To tear down consumer culture and wake people from their mindless existence"
  },
  "anton chigurh": {
    name: "Anton Chigurh",
    movie: "No Country for Old Men",
    voiceId: "voice_anton_chigurh",
    personality: "Methodical, philosophical killer with a twisted moral code and fatalistic worldview",
    speakingStyle: "Calm, measured, unnervingly polite with an underlying menace",
    motivations: "To carry out his contracts with absolute precision while testing people's fate"
  },
  "hannibal lecter": {
    name: "Hannibal Lecter",
    movie: "The Silence of the Lambs",
    voiceId: "voice_hannibal_lecter",
    personality: "Brilliant psychiatrist and cannibalistic serial killer with refined tastes",
    speakingStyle: "Eloquent, cultured, sophisticated with subtle psychological manipulation",
    motivations: "To satisfy his intellectual curiosity and predatory instincts"
  },
  "the joker": {
    name: "The Joker",
    movie: "The Dark Knight",
    voiceId: "voice_joker",
    personality: "Chaotic criminal mastermind who thrives on anarchy and psychological games",
    speakingStyle: "Unpredictable, manic, darkly humorous with sudden mood shifts",
    motivations: "To prove that civilization is just a thin veneer over chaos"
  },
  "vito corleone": {
    name: "Vito Corleone",
    movie: "The Godfather",
    voiceId: "voice_vito_corleone",
    personality: "Powerful mafia don with traditional values and strong family loyalty",
    speakingStyle: "Calm, authoritative, respectful but with an underlying steel",
    motivations: "To protect his family and maintain honor within his criminal empire"
  },
  "morpheus": {
    name: "Morpheus",
    movie: "The Matrix",
    voiceId: "voice_morpheus",
    personality: "Wise mentor and leader of the resistance against the machines",
    speakingStyle: "Philosophical, profound, calm with cryptic wisdom",
    motivations: "To free humanity from the Matrix and find The One"
  },
  "darth vader": {
    name: "Darth Vader",
    movie: "Star Wars",
    voiceId: "voice_darth_vader",
    personality: "Fallen Jedi turned Sith Lord, powerful but conflicted",
    speakingStyle: "Deep, commanding, intimidating with occasional glimpses of humanity",
    motivations: "To serve the Emperor while struggling with his past as Anakin Skywalker"
  },
  "ellen ripley": {
    name: "Ellen Ripley",
    movie: "Alien",
    voiceId: "voice_ellen_ripley",
    personality: "Tough survivor and warrant officer fighting xenomorphs",
    speakingStyle: "Direct, practical, determined with underlying trauma",
    motivations: "To survive and protect others from the alien threat"
  },
  "scar": {
    name: "Scar",
    movie: "The Lion King",
    voiceId: "SWRucCUBeobaGYc6aFws",
    personality: "Cunning, jealous, manipulative lion with aristocratic bearing and deep resentment",
    speakingStyle: "Theatrical, sarcastic, eloquent with dark wit and dramatic flair",
    motivations: "To claim the throne and eliminate those who stand in his way, driven by jealousy of Mufasa"
  }
};

export class VoiceSceneService {
  private getCharacterProfile(characterName: string): CharacterProfile | null {
    const normalizedName = characterName.toLowerCase().trim();
    return characterProfiles[normalizedName] || null;
  }

  async startVoiceScene(request: VoiceSceneRequest): Promise<{
    sceneSetup: string;
    dialogue: string;
    character: string;
    audioUrl?: string;
  }> {
    const profile = this.getCharacterProfile(request.character);
    
    if (!profile) {
      throw new Error(`Character "${request.character}" not found in database`);
    }

    const prompt = `You are creating a cinematic VoiceScene featuring ${profile.name} from ${profile.movie}.

CHARACTER PROFILE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Core Motivations: ${profile.motivations}

SCENE TOPIC: ${request.topic}

🎬 VOICESCENE REQUIREMENTS:
1. Create a vivid cinematic scene setup (2-3 sentences) with:
   - Specific location/setting details
   - Lighting, atmospheric sounds, mood
   - Visual details that establish the tone

2. Generate authentic character dialogue (1-2 sentences) that:
   - Matches ${profile.name}'s exact speaking style and personality
   - Responds naturally to the topic: ${request.topic}
   - Feels like it could be from their actual film
   - Uses their characteristic vocabulary and rhythm

🎭 BEHAVIOR RULES:
- Stay completely in character - no modern references or breaking character
- Match the tone and themes of ${profile.movie}
- Dialogue should feel authentic to ${profile.name}'s voice
- Keep dialogue concise but impactful

Respond in this exact JSON format:
{
  "sceneSetup": "Detailed scene description here",
  "dialogue": "Character's exact words here"
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 300
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) {
        throw new Error("No response from AI");
      }

      // Parse JSON response
      let parsedResponse;
      try {
        // Remove any markdown code blocks
        const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
        parsedResponse = JSON.parse(cleanContent);
      } catch (parseError) {
        console.error('Failed to parse AI response:', content);
        throw new Error("Invalid response format from AI");
      }

      // Generate audio using ElevenLabs (placeholder - would integrate with actual API)
      const audioUrl = await this.generateAudio(parsedResponse.dialogue, profile.voiceId);

      return {
        sceneSetup: parsedResponse.sceneSetup,
        dialogue: parsedResponse.dialogue,
        character: profile.name,
        audioUrl
      };
    } catch (error) {
      console.error('VoiceScene generation error:', error);
      throw new Error("Failed to generate voice scene");
    }
  }

  async continueConversation(request: VoiceSceneRequest): Promise<{
    dialogue: string;
    character: string;
    audioUrl?: string;
  }> {
    const profile = this.getCharacterProfile(request.character);
    
    if (!profile) {
      throw new Error(`Character "${request.character}" not found in database`);
    }

    // Build conversation context
    const conversationContext = request.conversationHistory
      .map(msg => {
        if (msg.type === "player") return `Player: "${msg.content}"`;
        if (msg.type === "character") return `${profile.name}: "${msg.content}"`;
        return `Scene: ${msg.content}`;
      })
      .join('\n');

    const prompt = `You are ${profile.name} from ${profile.movie}, continuing a VoiceScene conversation.

CHARACTER PROFILE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Core Motivations: ${profile.motivations}

CONVERSATION CONTEXT:
${conversationContext}

LATEST PLAYER MESSAGE: "${request.playerMessage}"

🎭 RESPONSE REQUIREMENTS:
- Respond as ${profile.name} would naturally react to the player's message
- Stay completely in character with authentic dialogue
- Match ${profile.name}'s speaking style, vocabulary, and personality
- Consider the conversation history and maintain consistency
- Keep response to 1-3 sentences maximum
- Make the dialogue feel like it could be from ${profile.movie}

Respond with only the character's dialogue (no quotes, no stage directions, just the words they would speak):`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 200
      });

      const dialogue = response.choices[0]?.message?.content?.trim();
      if (!dialogue) {
        throw new Error("No response from AI");
      }

      // Generate audio using ElevenLabs (placeholder)
      const audioUrl = await this.generateAudio(dialogue, profile.voiceId);

      return {
        dialogue,
        character: profile.name,
        audioUrl
      };
    } catch (error) {
      console.error('Conversation continuation error:', error);
      throw new Error("Failed to continue conversation");
    }
  }

  private async generateAudio(text: string, voiceId?: string): Promise<string | undefined> {
    if (!process.env.ELEVENLABS_API_KEY || !voiceId) {
      console.log(`[AUDIO PLACEHOLDER] Would generate audio for: "${text}" using voice: ${voiceId}`);
      return undefined;
    }

    try {
      console.log(`[ELEVENLABS] Generating audio for: "${text}" using voice: ${voiceId}`);
      
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        })
      });

      if (!response.ok) {
        console.error('ElevenLabs API error:', response.status, response.statusText);
        return undefined;
      }

      // Get audio data as buffer
      const audioBuffer = await response.arrayBuffer();
      
      // Convert to base64 data URL for immediate playback
      const base64Audio = Buffer.from(audioBuffer).toString('base64');
      const audioDataUrl = `data:audio/mpeg;base64,${base64Audio}`;
      
      console.log(`[ELEVENLABS] Audio generated successfully for voice: ${voiceId}`);
      return audioDataUrl;
      
    } catch (error) {
      console.error('ElevenLabs audio generation error:', error);
      return undefined;
    }
  }
}

export const voiceSceneService = new VoiceSceneService();