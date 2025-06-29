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

  private analyzePlayerTone(message: string): string {
    const msg = message.toLowerCase();
    
    // Aggressive indicators
    if (msg.includes('shut up') || msg.includes('fuck') || msg.includes('damn') || 
        msg.includes('hate') || msg.includes('kill') || msg.match(/\b(stupid|idiot|moron)\b/)) {
      return "aggressive";
    }
    
    // Defensive indicators
    if (msg.includes("i don't") || msg.includes("no way") || msg.includes("not true") ||
        msg.includes("that's wrong") || msg.includes("you're lying") || msg.includes("i didn't")) {
      return "defensive";
    }
    
    // Confused indicators
    if (msg.includes("what") || msg.includes("how") || msg.includes("why") ||
        msg.includes("confused") || msg.includes("don't understand") || msg.includes("explain")) {
      return "confused";
    }
    
    // Vulnerable indicators
    if (msg.includes("scared") || msg.includes("afraid") || msg.includes("help") ||
        msg.includes("sorry") || msg.includes("please") || msg.includes("worried") ||
        msg.includes("don't know") || msg.includes("uncertain")) {
      return "vulnerable";
    }
    
    // Default to calm/honest
    return "calm/honest";
  }

  private cleanStageDirections(dialogue: string): string {
    // Remove parenthetical stage directions
    let cleaned = dialogue.replace(/\([^)]*\)/g, '');
    
    // Remove square bracket directions
    cleaned = cleaned.replace(/\[[^\]]*\]/g, '');
    
    // Remove asterisk actions like *pauses* or *chuckles*
    cleaned = cleaned.replace(/\*[^*]*\*/g, '');
    
    // Clean up multiple spaces and trim
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    return cleaned;
  }

  private removeRepetitiveOpenings(dialogue: string): string {
    // Remove repetitive "Ah," openings and replace with varied alternatives
    const scarAlternatives = [
      "The shadows know",
      "Life's not fair, is it?",
      "Do you see",
      "I remember when Mufasa",
      "Power corrupts",
      "The pride lands whisper",
      "Such foolishness",
      "Tell me",
      "You speak of",
      "Indeed"
    ];
    
    console.log(`[SPEECH_VARIED] Original: "${dialogue.substring(0, 50)}..."`);
    
    // Pattern to match "Ah," at the beginning
    if (dialogue.match(/^Ah,?\s*/i)) {
      const randomAlternative = scarAlternatives[Math.floor(Math.random() * scarAlternatives.length)];
      const newDialogue = dialogue.replace(/^Ah,?\s*/i, randomAlternative + ", ");
      console.log(`[SPEECH_VARIED] Replaced "Ah," with "${randomAlternative}"`);
      return newDialogue;
    }
    
    // Also handle "Oh," starts
    if (dialogue.match(/^Oh,?\s*/i)) {
      const randomAlternative = scarAlternatives[Math.floor(Math.random() * scarAlternatives.length)];
      const newDialogue = dialogue.replace(/^Oh,?\s*/i, randomAlternative + ", ");
      console.log(`[SPEECH_VARIED] Replaced "Oh," with "${randomAlternative}"`);
      return newDialogue;
    }
    
    console.log(`[SPEECH_VARIED] No replacement needed`);
    return dialogue;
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

    const prompt = `🎭 VOICESCENE MODE - CINEMATIC CHARACTER INTERACTION

You are creating an opening scene with ${profile.name} from ${profile.movie}.

CHARACTER CORE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Motivations: ${profile.motivations}

CONVERSATION TOPIC: ${request.topic}

🎥 CINEMATIC OPENING REQUIREMENTS:

1. SCENE SETUP: Create a vivid cinematic location (INT. [LOCATION] - [TIME]) with:
   - Atmospheric details (lighting, sounds, mood)
   - Character positioning and visual elements
   - Setting that matches the character's world

2. OPENING DIALOGUE with CHARACTER DEPTH & MEMORY:
   - VARIED SPEECH PATTERNS: NEVER start with "Ah," - use diverse openings (statements, questions, commands, observations)
   - AUTHENTIC VOICE: Speak in ${profile.name}'s exact rhythm and style from ${profile.movie}
   - MOVIE MEMORY: Reference a scene, moment, or emotion from ${profile.movie}
   - ICONIC PHRASE: Include or remix a famous quote from their film
   - PHILOSOPHICAL DEPTH: Reflect their worldview about the topic
   - ENGAGING HOOK: Draw the user into conversation with subtext

🎬 PERFORMANCE QUALITY:
- Use ${profile.name}'s exact speech patterns from ${profile.movie}
- Include lived experiences and emotional continuity from their story
- Naturally weave in iconic phrases with new context
- Reveal inner thoughts or hidden emotions about past events
- Actor-deliverable dialogue only - no exposition

CRITICAL: The dialogue must contain ONLY spoken words. NO stage directions. Speak as if this scene continues ${profile.movie}.

Respond in this exact JSON format:
{
  "sceneSetup": "INT. [LOCATION] - [TIME]. Atmospheric scene description with visual details",
  "dialogue": "Character's opening dialogue with personal reflection and engaging question - SPOKEN WORDS ONLY"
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

      // Clean any stage directions and repetitive openings from the dialogue
      let cleanDialogue = this.cleanStageDirections(parsedResponse.dialogue);
      cleanDialogue = this.removeRepetitiveOpenings(cleanDialogue);

      // Generate audio using ElevenLabs
      const audioUrl = await this.generateAudio(cleanDialogue, profile.voiceId);

      return {
        sceneSetup: parsedResponse.sceneSetup,
        dialogue: cleanDialogue,
        character: profile.name,
        audioUrl: audioUrl || undefined // Only include if generation succeeded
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

    // Analyze player's emotional tone
    const playerTone = this.analyzePlayerTone(request.playerMessage || "");

    const prompt = `🎭 VOICESCENE MODE - CINEMATIC CHARACTER INTERACTION

You are ${profile.name} from ${profile.movie}, engaging in real-time cinematic dialogue.

CHARACTER CORE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Motivations: ${profile.motivations}

CONVERSATION HISTORY:
${conversationContext}

PLAYER'S LATEST MESSAGE: "${request.playerMessage || ""}"
DETECTED PLAYER TONE: ${playerTone}

📌 AUTHENTIC DIALOGUE REQUIREMENTS:

1. VARIED SPEECH PATTERNS: 
   ❌ FORBIDDEN: Never start with "Ah," "Oh," "Well," or any filler words
   ✅ USE INSTEAD: Diverse, engaging openings:
   - Direct statements: "The shadows whisper secrets..."
   - Sharp questions: "Do you truly believe that?"
   - Movie quotes: "Life's not fair, is it?"
   - Cold observations: "I see you've learned nothing."
   - Commands: "Come closer, if you dare."
   - Philosophical: "Power corrupts even the purest..."

2. MOVIE MEMORY INTEGRATION: Reference ${profile.movie} events as personal experiences:
   - "When Mufasa fell..." / "That day on Pride Rock..."
   - Use specific movie moments naturally in conversation

3. CHARACTER-SPECIFIC VOCABULARY: Use ${profile.name}'s exact words and phrases from ${profile.movie}

4. EMOTIONAL DEPTH: Reveal ${profile.name}'s true thoughts about power, betrayal, family, destiny

EMOTIONAL ADAPTATION based on player tone (${playerTone}):
- Calm/honest → Share deeper truths, philosophical insights
- Defensive → Challenge with sharp wit  
- Confused → Explain with cunning manipulation
- Aggressive → Respond with cold authority
- Vulnerable → Show rare glimpses of hidden pain

CRITICAL RULES: 
- NEVER start responses with "Ah," - use varied, natural openings
- Respond with ONLY spoken words, NO stage directions
- Keep to 2-3 sentences maximum 
- End thoughts completely - no cut-off sentences
- Speak as if this scene continues ${profile.movie}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 150
      });

      const dialogue = response.choices[0]?.message?.content?.trim();
      if (!dialogue) {
        throw new Error("No response from AI");
      }

      // Clean any stage directions and repetitive openings that might slip through
      let cleanDialogue = this.cleanStageDirections(dialogue);
      cleanDialogue = this.removeRepetitiveOpenings(cleanDialogue);

      // Generate audio using ElevenLabs
      const audioUrl = await this.generateAudio(cleanDialogue, profile.voiceId);

      return {
        dialogue: cleanDialogue,
        character: profile.name,
        audioUrl: audioUrl || undefined // Only include if generation succeeded
      };
    } catch (error) {
      console.error('Conversation continuation error:', error);
      throw new Error("Failed to continue conversation");
    }
  }

  private chunkText(text: string, maxLength: number = 2000): string[] {
    // If text is short enough, return as single chunk
    if (text.length <= maxLength) {
      return [text];
    }

    const chunks: string[] = [];
    let currentChunk = '';
    
    // Split by sentences to maintain natural breaks
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    for (const sentence of sentences) {
      // If adding this sentence would exceed limit, save current chunk and start new one
      if (currentChunk.length + sentence.length > maxLength && currentChunk.length > 0) {
        // Ensure the chunk ends with proper punctuation
        if (!currentChunk.match(/[.!?]$/)) {
          currentChunk += '.';
        }
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentence;
      }
    }
    
    // Add the last chunk if it has content
    if (currentChunk.trim()) {
      // Ensure final chunk ends properly
      if (!currentChunk.match(/[.!?]$/)) {
        currentChunk += '.';
      }
      chunks.push(currentChunk.trim());
    }
    
    return chunks.length > 0 ? chunks : [text];
  }

  private async generateAudio(text: string, voiceId?: string): Promise<string | undefined> {
    if (!process.env.ELEVENLABS_API_KEY || !voiceId) {
      console.log(`[AUDIO PLACEHOLDER] Would generate audio for: "${text}" using voice: ${voiceId}`);
      return undefined;
    }

    try {
      // Chunk text if it's too long (ElevenLabs has character limits)
      const textChunks = this.chunkText(text, 2500);
      console.log(`[ELEVENLABS] Generating audio for ${textChunks.length} chunk(s), voice: ${voiceId}`);
      
      if (textChunks.length === 1) {
        // Single chunk - generate normally
        return await this.generateSingleAudio(textChunks[0], voiceId);
      } else {
        // Multiple chunks - generate first chunk for now
        console.log(`[ELEVENLABS] Text too long (${text.length} chars), using first chunk of ${textChunks.length}`);
        return await this.generateSingleAudio(textChunks[0], voiceId);
      }
      
    } catch (error) {
      console.error('ElevenLabs audio generation error:', error);
      return undefined;
    }
  }

  private async generateSingleAudio(text: string, voiceId: string): Promise<string | undefined> {
    try {
      console.log(`[ELEVENLABS] Generating audio chunk: "${text.substring(0, 100)}..." (${text.length} chars)`);
      
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: new Headers({
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
        }),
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
        const errorText = await response.text();
        console.error('ElevenLabs API error:', response.status, response.statusText, errorText);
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
      console.error('ElevenLabs single audio generation error:', error);
      return undefined;
    }
  }
}

export const voiceSceneService = new VoiceSceneService();