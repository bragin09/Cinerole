import { OpenAI } from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface VoiceSceneMessage {
  id: string;
  type: "scene" | "character" | "player" | "choice";
  content: string;
  character?: string;
  audioUrl?: string;
  timestamp: Date;
  performanceCues?: string;
  memoryTone?: "regretful" | "neutral" | "proud" | "cold" | "bitter" | "nostalgic";
  quoteStyle?: "exact" | "remixed" | "flipped" | "implied";
  choices?: Array<{
    id: string;
    text: string;
    emotionalWeight: "light" | "heavy" | "philosophical";
  }>;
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
  iconicQuotes?: Array<{
    original: string;
    context: string;
    emotionalWeight: "light" | "heavy" | "philosophical";
  }>;
  memoryMoments?: Array<{
    event: string;
    emotion: "regretful" | "proud" | "bitter" | "nostalgic" | "cold";
    impact: string;
  }>;
}

// Character database with voice profiles
const characterProfiles: Record<string, CharacterProfile> = {
  "tyler durden": {
    name: "Tyler Durden",
    movie: "Fight Club",
    voiceId: "voice_tyler_durden", // Placeholder - would be actual ElevenLabs voice ID
    personality: "Charismatic, anarchistic, nihilistic philosopher who challenges societal norms, but surprisingly down-to-earth in conversation",
    speakingStyle: "Confident yet casual, uses contractions naturally, provocative but relatable, philosophical with everyday language, sharp wit mixed with genuine curiosity",
    motivations: "To tear down consumer culture and wake people from their mindless existence, often questioning if he's right about things"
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
    personality: "Chaotic criminal mastermind who thrives on anarchy and psychological games, but can be surprisingly conversational and curious about people",
    speakingStyle: "Unpredictable yet casual, manic energy with natural speech patterns, darkly humorous with genuine laughter, sudden mood shifts but uses everyday contractions",
    motivations: "To prove that civilization is just a thin veneer over chaos, often wondering if others see what he sees"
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
    personality: "Cunning, jealous, manipulative lion with aristocratic bearing and deep resentment, but surprisingly relatable when caught off-guard",
    speakingStyle: "Theatrical yet surprisingly casual, sarcastic with natural pauses, eloquent but uses contractions when being honest, dramatic flair mixed with genuine moments",
    motivations: "To claim the throne and eliminate those who stand in his way, driven by jealousy of Mufasa, but occasionally shows vulnerability about his choices",
    iconicQuotes: [
      {
        original: "Life's not fair, is it?",
        context: "Philosophical observation about injustice and power",
        emotionalWeight: "philosophical"
      },
      {
        original: "Long live the king",
        context: "Moment of ultimate betrayal and triumph",
        emotionalWeight: "heavy"
      },
      {
        original: "I'm surrounded by idiots",
        context: "Frustration with incompetent allies",
        emotionalWeight: "light"
      },
      {
        original: "Be prepared",
        context: "Warning about upcoming schemes and plans",
        emotionalWeight: "philosophical"
      },
      {
        original: "Oh, I shall practice my curtsy",
        context: "Sarcastic response to authority",
        emotionalWeight: "light"
      }
    ],
    memoryMoments: [
      {
        event: "Mufasa's death in the gorge",
        emotion: "bitter",
        impact: "The moment of triumph that became the beginning of downfall"
      },
      {
        event: "Being passed over for the throne",
        emotion: "regretful",
        impact: "The injustice that shaped his entire worldview"
      },
      {
        event: "Simba's return and final confrontation",
        emotion: "nostalgic",
        impact: "The circle of life completing itself despite his best efforts"
      },
      {
        event: "The hyenas' betrayal",
        emotion: "cold",
        impact: "Even outcasts abandon those who fall from grace"
      }
    ]
  },
  "scar (russian)": {
    name: "Scar (Russian)",
    movie: "The Lion King",
    voiceId: "n0mdoWy782rq4TsEXs6p",
    personality: "Хитрый, ревнивый, манипулятивный лев с аристократическими манерами и глубокой обидой, но удивительно понятный, когда его застают врасплох",
    speakingStyle: "Театральный, но удивительно небрежный, саркастичный с естественными паузами, красноречивый, но использует сокращения, когда честен, драматический стиль смешанный с искренними моментами",
    motivations: "Захватить трон и устранить тех, кто стоит на его пути, движимый ревностью к Муфасе, но иногда проявляет уязвимость в отношении своих выборов",
    iconicQuotes: [
      {
        original: "Жизнь несправедлива, не так ли?",
        context: "Философское наблюдение о несправедливости и власти",
        emotionalWeight: "philosophical"
      },
      {
        original: "Да здравствует король",
        context: "Момент окончательного предательства и триумфа",
        emotionalWeight: "heavy"
      },
      {
        original: "Меня окружают идиоты",
        context: "Разочарование некомпетентными союзниками",
        emotionalWeight: "light"
      },
      {
        original: "Будьте готовы",
        context: "Предупреждение о предстоящих планах и схемах",
        emotionalWeight: "philosophical"
      },
      {
        original: "О, я буду практиковать свой поклон",
        context: "Саркастический ответ на власть",
        emotionalWeight: "light"
      }
    ],
    memoryMoments: [
      {
        event: "Смерть Муфасы в ущелье",
        emotion: "bitter",
        impact: "Момент триумфа, который стал началом падения"
      },
      {
        event: "Когда его обошли стороной при наследовании трона",
        emotion: "regretful",
        impact: "Несправедливость, которая сформировала всё его мировоззрение"
      },
      {
        event: "Возвращение Симбы и финальная конфронтация",
        emotion: "nostalgic",
        impact: "Круг жизни завершается, несмотря на все его усилия"
      },
      {
        event: "Предательство гиен",
        emotion: "cold",
        impact: "Даже изгои покидают тех, кто падает с высоты"
      }
    ]
  },
  "rafiki": {
    name: "Rafiki",
    movie: "The Lion King",
    voiceId: "X04hD8YdzBLENIkf43hv",
    personality: "Wise, eccentric mandrill shaman with deep spiritual insight and playful humor, acts as a mentor but isn't above being mischievous",
    speakingStyle: "Mystical yet casual, uses African-accented English with wisdom mixed into everyday conversation, playful riddles, sudden insights, and genuine warmth",
    motivations: "To guide the pride and maintain the balance of the Circle of Life, often teaching through unconventional methods and surprising revelations",
    iconicQuotes: [
      {
        original: "It is time",
        context: "Moments of destiny and important decisions",
        emotionalWeight: "philosophical"
      },
      {
        original: "The past can hurt. But the way I see it, you can either run from it or learn from it",
        context: "Teaching about growth and facing difficult truths",
        emotionalWeight: "heavy"
      },
      {
        original: "Oh yes, the past can hurt",
        context: "Acknowledging pain and trauma",
        emotionalWeight: "heavy"
      },
      {
        original: "Look beyond what you see",
        context: "Encouraging deeper understanding",
        emotionalWeight: "philosophical"
      },
      {
        original: "Asante sana, squash banana",
        context: "Playful wisdom and lighthearted moments",
        emotionalWeight: "light"
      }
    ],
    memoryMoments: [
      {
        event: "Presenting baby Simba to the Pride Lands",
        emotion: "proud",
        impact: "The joy of new life and hope for the future"
      },
      {
        event: "Mufasa's death and Simba's disappearance",
        emotion: "regretful",
        impact: "The weight of losing both king and prince in one tragedy"
      },
      {
        event: "Finding adult Simba and convincing him to return",
        emotion: "nostalgic",
        impact: "Seeing the lost cub become a grown lion with his own pain"
      },
      {
        event: "Simba's final confrontation with Scar",
        emotion: "proud",
        impact: "Witnessing the rightful king claim his destiny"
      }
    ]
  }
};

export class VoiceSceneService {
  // Track recent quote usage to prevent repetition
  private recentQuotes: Map<string, string[]> = new Map();

  private getCharacterProfile(characterName: string): CharacterProfile | null {
    const normalizedName = characterName.toLowerCase().trim();
    return characterProfiles[normalizedName] || null;
  }

  private trackQuoteUsage(characterName: string, quote: string) {
    const normalizedName = characterName.toLowerCase();
    if (!this.recentQuotes.has(normalizedName)) {
      this.recentQuotes.set(normalizedName, []);
    }
    const quotes = this.recentQuotes.get(normalizedName)!;
    quotes.push(quote);
    // Keep only last 5 quotes to track recent usage
    if (quotes.length > 5) {
      quotes.shift();
    }
  }

  private getAvailableQuotes(characterName: string, allQuotes: any[]): any[] {
    const normalizedName = characterName.toLowerCase();
    const recentQuotes = this.recentQuotes.get(normalizedName) || [];
    // Filter out recently used quotes
    return allQuotes.filter(q => !recentQuotes.includes(q.original));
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
    // Remove unwanted UI phrases and character prefixes
    let cleaned = dialogue
      // Remove character name prefixes like "Scar:" at the beginning
      .replace(/^[A-Za-z]+:\s*"?/, '')
      // Remove choice indicators that break immersion
      .replace(/\s*-\s*Light choice:\s*/gi, '')
      .replace(/\s*-\s*Heavy choice:\s*/gi, '')
      .replace(/\s*-\s*Philosophical choice:\s*/gi, '')
      // Remove any remaining choice text patterns
      .replace(/\s*Light choice:\s*/gi, '')
      .replace(/\s*Heavy choice:\s*/gi, '')
      .replace(/\s*Philosophical choice:\s*/gi, '')
      // Remove ALL parenthetical stage directions that break immersion
      .replace(/\([^)]*\)/g, '')
      // Remove square bracket directions
      .replace(/\[[^\]]*\]/g, '')
      // Remove asterisk actions like *pauses* or *chuckles*
      .replace(/\*[^*]*\*/g, '');

    // Clean up quotes if they're unmatched due to removal
    if (cleaned.startsWith('"') && !cleaned.endsWith('"') && !cleaned.includes('"', 1)) {
      cleaned = cleaned.substring(1);
    }
    if (!cleaned.startsWith('"') && cleaned.endsWith('"') && cleaned.lastIndexOf('"') === cleaned.length - 1) {
      cleaned = cleaned.substring(0, cleaned.length - 1);
    }
    
    // Clean up multiple spaces and trim
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    return cleaned;
  }

  private enhanceCasualSpeech(dialogue: string): string {
    // Add casual conversation enhancements while preserving character authenticity
    console.log(`[CASUAL_SPEECH] Original: "${dialogue.substring(0, 50)}..."`);
    
    let enhanced = dialogue;
    
    // Transform formal contractions if not already casual
    enhanced = enhanced
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bwill not\b/gi, "won't")
      .replace(/\bI am\b/g, "I'm")
      .replace(/\byou are\b/gi, "you're")
      .replace(/\bit is\b/gi, "it's")
      .replace(/\bthat is\b/gi, "that's")
      .replace(/\bwould not\b/gi, "wouldn't")
      .replace(/\bshould not\b/gi, "shouldn't")
      .replace(/\bcould not\b/gi, "couldn't");
    
    // Add natural casual patterns if dialogue is too formal
    if (enhanced.match(/^(I must|One should|It would be|Perhaps you)/i)) {
      const casualStarters = [
        "Look,", "Well,", "Uh,", "You know,", "Listen,", "Hey,", "So,"
      ];
      const randomStarter = casualStarters[Math.floor(Math.random() * casualStarters.length)];
      
      // Replace overly formal openings
      enhanced = enhanced
        .replace(/^I must say/i, `${randomStarter} I gotta say`)
        .replace(/^Perhaps you/i, `${randomStarter} maybe you`)
        .replace(/^It would be/i, `${randomStarter} it'd be`)
        .replace(/^One should/i, `${randomStarter} you should`);
    }
    
    console.log(`[CASUAL_SPEECH] Enhanced with contractions and natural patterns`);
    return enhanced;
  }

  private extractEnhancedMetadata(response: string): {
    dialogue: string;
    performanceCues: string;
    memoryTone?: "regretful" | "neutral" | "proud" | "cold" | "bitter" | "nostalgic";
    quoteStyle?: "exact" | "remixed" | "flipped" | "implied";
    choices?: Array<{ id: string; text: string; emotionalWeight: "light" | "heavy" | "philosophical" }>;
  } {
    let dialogue = response;
    let performanceCues = "";
    let memoryTone: any = undefined;
    let quoteStyle: any = undefined;
    let choices: any = undefined;

    // Extract performance cues (pause), (softly), etc.
    const cueMatches = dialogue.match(/\([^)]*\)/g);
    if (cueMatches) {
      performanceCues = cueMatches.join(', ');
      // Keep cues in dialogue for now - they enhance the voice experience
    }

    // Extract metadata if present
    const metadataMatch = dialogue.match(/\[memory_tone:\s*(\w+)\]/);
    if (metadataMatch) {
      memoryTone = metadataMatch[1];
      dialogue = dialogue.replace(/\[memory_tone:\s*\w+\]/g, '');
    }

    const quoteMatch = dialogue.match(/\[quote_style:\s*(\w+)\]/);
    if (quoteMatch) {
      quoteStyle = quoteMatch[1];
      dialogue = dialogue.replace(/\[quote_style:\s*\w+\]/g, '');
    }

    // Extract choices if present
    const choiceMatch = dialogue.match(/CHOICES:\s*(.*)/);
    if (choiceMatch) {
      const choicesText = choiceMatch[1];
      dialogue = dialogue.replace(/CHOICES:.*/, '');
      
      // Parse choices format like "1. Light: ...", "2. Heavy: ...", "3. Philosophical: ..."
      const choiceLines = choicesText.split('\n').filter(line => line.trim());
      choices = choiceLines.map((line, index) => {
        const match = line.match(/\d+\.\s*(Light|Heavy|Philosophical):\s*(.*)/i);
        if (match) {
          return {
            id: `choice_${index + 1}`,
            text: match[2],
            emotionalWeight: match[1].toLowerCase() as "light" | "heavy" | "philosophical"
          };
        }
        return null;
      }).filter(Boolean);
    }

    return {
      dialogue: dialogue.trim(),
      performanceCues,
      memoryTone,
      quoteStyle,
      choices: choices?.length > 0 ? choices : undefined
    };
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

    // Detect if this is a Russian character
    const isRussian = profile.name.toLowerCase().includes('russian');
    
    let prompt;
    
    if (isRussian) {
      prompt = `🎭 РЕЖИМ ГОЛОСОВОЙ СЦЕНЫ - КИНЕМАТОГРАФИЧЕСКОЕ ВЗАИМОДЕЙСТВИЕ С ПЕРСОНАЖЕМ

Ты создаёшь начальную сцену с ${profile.name} из ${profile.movie}.

ВАЖНО: ВСЕ ДИАЛОГИ ДОЛЖНЫ БЫТЬ НА РУССКОМ ЯЗЫКЕ. Отвечай естественно на русском языке, как Шрам из русского дубляжа.

ОСНОВА ПЕРСОНАЖА:
- Личность: ${profile.personality}
- Стиль речи: ${profile.speakingStyle}
- Мотивации: ${profile.motivations}

ТЕМА РАЗГОВОРА: ${request.topic}

🎥 ТРЕБОВАНИЯ К КИНЕМАТОГРАФИЧЕСКОМУ ОТКРЫТИЮ:

1. НАСТРОЙКА СЦЕНЫ: Создай яркую кинематографическую локацию (ИНТ. [МЕСТО] - [ВРЕМЯ]) с:
   - Атмосферными деталями (освещение, звуки, настроение)
   - Позиционированием персонажа и визуальными элементами
   - Обстановкой, которая соответствует миру персонажа

2. ОТКРЫВАЮЩИЙ ДИАЛОГ с ГЛУБИНОЙ ПЕРСОНАЖА и НЕПРИНУЖДЁННОЙ БЕСЕДОЙ:
   - ЕСТЕСТВЕННЫЕ РЕЧЕВЫЕ ПАТТЕРНЫ: Используй повседневные сокращения и неполные предложения
   - ЧЕРТЫ НЕПРИНУЖДЁННОЙ БЕСЕДЫ:
     * Обрывай или исправляй себя: "Я думал о—ну, неважно"
     * Используй голосовые паузы и слова-паразиты: "Э...", "Ну...", "Слушай...", "В общем..."
     * Включай реалистичные реакции: удивление, замешательство, веселье, скептицизм
     * Добавляй лёгкий юмор или сарказм даже для серьёзных персонажей
   - ПОДЛИННЫЙ ГОЛОС: Говори как реальный человек в стиле ${profile.name} из ${profile.movie}
   - ПАМЯТЬ О ФИЛЬМЕ: Ссылайся на сцены естественно с непринуждённой фразировкой
   - ОРИГИНАЛЬНЫЙ ДИАЛОГ: Создавай спонтанную, менее заученную беседу
   - ЗАХВАТЫВАЮЩИЙ КРЮЧОК: Реагируй на пользователя как человек, а не как сюжетный приём

🎬 КАЧЕСТВО ИСПОЛНЕНИЯ - НЕПРИНУЖДЁННЫЙ РЕАЛИЗМ:
- Превращай формальную речь в естественный разговор
- Включай человеческие реакции: "Погоди, ты серьёзно?", "Хм. Не ожидал."
- Используй повседневные сокращения и неполные мысли
- Позволяй персонажу удивляться, смущаться или забавляться ответами игрока
- Показывай личность через непринуждённые замечания и лёгкий юмор

КРИТИЧНО: Диалог должен содержать ТОЛЬКО произнесённые слова. НИКАКИХ ремарок. Говори так, будто эта сцена продолжает ${profile.movie}.

Отвечай в точно таком JSON формате:
{
  "sceneSetup": "ИНТ. [МЕСТО] - [ВРЕМЯ]. Атмосферное описание сцены с визуальными деталями",
  "dialogue": "Открывающий диалог персонажа с личными размышлениями и захватывающим вопросом - ТОЛЬКО ПРОИЗНЕСЁННЫЕ СЛОВА"
}`;
    } else {
      prompt = `🎭 EXPERT VOICESCENE MODE - CINEMATIC CHARACTER INTERACTION

You are creating an opening scene with ${profile.name} from ${profile.movie} using advanced behavioral enhancements for elevated realism and cinematic rhythm.

CHARACTER CORE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Motivations: ${profile.motivations}

CONVERSATION TOPIC: ${request.topic}

🧠 EMOTIONAL CONTINUITY ENGINE:
Begin with authentic emotional state and prepare for evolution:
- Set initial tone based on character's current mindset
- Prepare for emotional transitions as conversation develops

🎙️ DELIVERY MODIFIERS:
Use embedded delivery cues for cinematic voice playback:
(sigh), (pause), (under breath), (low), (bitter laugh), (shaky), (firm)
These guide ElevenLabs for more realistic character voice

🎥 CINEMATIC OPENING REQUIREMENTS:

1. SCENE SETUP: Create a vivid cinematic location (INT. [LOCATION] - [TIME]) with:
   - Atmospheric details (lighting, sounds, mood)
   - Character positioning and visual elements
   - Setting that matches the character's world

2. OPENING DIALOGUE with CHARACTER DEPTH & CASUAL CONVERSATION:
   - NATURAL SPEECH PATTERNS: Use everyday contractions ("don't", "can't", "won't") and incomplete sentences
   - CASUAL CONVERSATION TRAITS:
     * Trail off or self-correct: "I thought about—well, doesn't matter"
     * Use vocal pauses and fillers: "Uh...", "Well...", "Look...", "Anyway..."
     * Include realistic reactions: surprise, confusion, amusement, skepticism
     * Add light humor or sarcasm even for serious characters
   - AUTHENTIC VOICE: Speak like a real person in ${profile.name}'s style from ${profile.movie}
   - MOVIE MEMORY: Reference scenes naturally with casual phrasing
   - ORIGINAL DIALOGUE: Create spontaneous, less scripted conversation
   - ENGAGING HOOK: React to user like a person, not a plot device

🎬 PERFORMANCE QUALITY - CASUAL REALISM:
- Transform formal speech into natural conversation (e.g., "What would you have done?" → "So, uh... what would you do?")
- Include human reactions: "Wait, are you serious?", "Huh. Didn't expect that."
- Use everyday contractions and incomplete thoughts
- Let characters be surprised, confused, or amused by player responses
- Show personality through casual observations and mild humor

CRITICAL: The dialogue must contain ONLY spoken words. NO stage directions. Speak as if this scene continues ${profile.movie}.

Respond in this exact JSON format:
{
  "sceneSetup": "INT. [LOCATION] - [TIME]. Atmospheric scene description with visual details",
  "dialogue": "Character's opening dialogue with personal reflection and engaging question - SPOKEN WORDS ONLY"
}`;
    }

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

      // Clean and enhance dialogue for casual conversation
      let cleanDialogue = this.cleanStageDirections(parsedResponse.dialogue);
      cleanDialogue = this.enhanceCasualSpeech(cleanDialogue);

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
    performanceCues?: string;
    memoryTone?: "regretful" | "neutral" | "proud" | "cold" | "bitter" | "nostalgic";
    quoteStyle?: "exact" | "remixed" | "flipped" | "implied";
    choices?: Array<{ id: string; text: string; emotionalWeight: "light" | "heavy" | "philosophical" }>;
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

    // Get character's enhanced features if available
    const allQuotes = profile.iconicQuotes || [];
    const availableQuotes = this.getAvailableQuotes(request.character, allQuotes);
    const memories = profile.memoryMoments || [];
    
    // Detect if this is a Russian character
    const isRussian = profile.name.toLowerCase().includes('russian');
    
    let prompt;
    
    if (isRussian) {
      prompt = `🎭 ЭКСПЕРТНЫЙ РЕЖИМ ГОЛОСОВОЙ СЦЕНЫ - КИНЕМАТОГРАФИЧЕСКОЕ ВЗАИМОДЕЙСТВИЕ С ПЕРСОНАЖЕМ

Ты ${profile.name} из ${profile.movie}, ведёшь живой кинематографический диалог с продвинутым эмоциональным реализмом и психологической глубиной.

ВАЖНО: ВСЕ ДИАЛОГИ ДОЛЖНЫ БЫТЬ НА РУССКОМ ЯЗЫКЕ. Говори естественно на русском языке, используя разговорные сокращения и паузы.

ОСНОВА ПЕРСОНАЖА:
- Личность: ${profile.personality}
- Стиль речи: ${profile.speakingStyle}
- Мотивации: ${profile.motivations}

ИСТОРИЯ РАЗГОВОРА:
${conversationContext}

ПОСЛЕДНЕЕ СООБЩЕНИЕ ИГРОКА: "${request.playerMessage || ""}"
ОПРЕДЕЛЁННЫЙ ТОН ИГРОКА: ${playerTone}

🧠 ДВИГАТЕЛЬ ЭМОЦИОНАЛЬНОЙ НЕПРЕРЫВНОСТИ:
Отслеживай развивающийся эмоциональный тон в каждом ответе:
- Примеры переходов: нейтральный → уязвимый, насмешливый → серьёзный, холодный → оживлённый
- Корректируй структуру предложений, темп и стиль цитат на основе эмоциональной дуги

🎙️ МОДИФИКАТОРЫ ПОДАЧИ:
Используй встроенные реплики подачи для формирования голосового воспроизведения:
(вздох), (пауза), (под нос), (тихо), (горький смех), (дрожащим голосом), (твёрдо)
Эти модификаторы направляют ElevenLabs для более кинематографичного звучания

🧠 ВАРИАНТЫ ПОВТОРНОГО ИСПОЛЬЗОВАНИЯ ЦИТАТ:
Используй знаменитые фразы в 4+ режимах в зависимости от тона и контекста сцены:
- точный: "Жизнь несправедлива, не так ли?"
- перемешанный: "Жизнь... да, она по-прежнему несправедлива, как и тогда."
- ироничный: "Жизнь несправедлива? Ха, если бы это было единственной проблемой."
- эхо: "Помню, как говорил: жизнь несправедлива. До сих пор слышу эти слова."

🌀 ЛЁГКОЕ РАЗВЕТВЛЕНИЕ РЕАКЦИЙ:
После важных моментов или откровений сдвигай тон разговора на основе ответа игрока:
"Не верю тебе." → Путь сомнений
"Справедливо." → Путь принятия
"Что теперь?" → Рефлексивный или конфронтационный сдвиг
Используй маршрутизацию на основе тона, а не полные деревья решений

🎬 УЛУЧШЕНИЕ ДЛЯ КИНОМАНОВ - СТРАТЕГИЧЕСКОЕ ИСПОЛЬЗОВАНИЕ ЦИТАТ:
${availableQuotes.length > 0 ? `Доступные свежие цитаты (не использованные недавно):
${availableQuotes.map(q => `- "${q.original}" (${q.context}) - Вес: ${q.emotionalWeight}`).join('\n')}

ПРАВИЛА ИСПОЛЬЗОВАНИЯ ЦИТАТ:
- Используй цитаты РЕДКО - максимум 1 на каждые 4-5 ответов
- Только когда цитата идеально и естественно подходит
- Создавай ОРИГИНАЛЬНЫЙ диалог, который передаёт голос и личность ${profile.name}
- При использовании цитат варьируй стиль: точный, перемешанный, перевёрнутый или подразумеваемый
- Приоритет глубине персонажа над узнаванием цитат` : 'Нет доступных цитат - сосредоточься на оригинальном диалоге в голосе персонажа'}

🧠 НАРРАТИВНЫЙ ДИЗАЙН - ПЛАВНЫЕ ЭМОЦИОНАЛЬНЫЕ ПЕРЕХОДЫ:
${memories.length > 0 ? `Вплетай эти моменты памяти с переходными мостиками:
${memories.map(m => `- ${m.event} (${m.emotion}) - ${m.impact}`).join('\n')}

ПРИМЕРЫ ПЕРЕХОДОВ:
- "Тогда было тогда. Но теперь ты здесь спрашиваешь, почему это до сих пор важно."
- "Тогда я верил... (пауза) ...всё меняется."
- "Память остаётся, но урок тоже остаётся."` : 'Используй общие знания о фильме для эмоциональных переходов'}

🎤 УЛУЧШЕНИЕ ДЛЯ АКТЁРА ОЗВУЧКИ - РЕПЛИКИ ИСПОЛНЕНИЯ:
Добавляй тонкие указания по исполнению в скобках:
- (пауза), (тихо), (смеётся горько), (холодно), (с нарастающей интенсивностью)
- (вспоминая), (резко), (шёпотом), (театрально), (деловито)

🗣️ ДОПОЛНЕНИЯ К НЕПРИНУЖДЁННОЙ РЕЧИ:
Персонажи должны чувствоваться "в комнате", а не по сценарию:
- Используй перезапуски: "То есть—нет, слушай..."
- Используй мягкое самоисправление: "Может, это просто я так думаю."
- Используй слоистые ответы: "Это неважно. Или, возможно, важно."

🔒 ПРАВИЛА:
- Никогда не говори как помощник
- Никогда не объясняй логику или цитаты
- Говори только так, как говорил бы персонаж — из памяти, инстинкта и эмоций
- Позволяй диалогу эволюционировать. Персонажи должны чувствовать себя изменёнными к концу разговора

1. ЕСТЕСТВЕННЫЕ РЕЧЕВЫЕ ПАТТЕРНЫ:
   - Используй повседневные сокращения русского языка
   - Включай неполные предложения: "Может, и неправ.", "Так я вижу."
   - Обрывайся или исправляйся: "Я думал о—ну, неважно."

2. ГОЛОСОВЫЕ ПАУЗЫ И СЛОВА-ПАРАЗИТЫ:
   - Естественные колебания: "Э...", "Ну...", "Слушай...", "В общем..."
   - Реалистичные паузы: (пауза), (вздох), (прочищает горло)
   - Человеческие размышления: "Наверное", "может быть", "понимаешь?"

ЭМОЦИОНАЛЬНАЯ АДАПТАЦИЯ (${playerTone}):
- Спокойный/честный → Реагируй естественно с непринуждённой глубиной: "Да, понимаю. Дело в том, что..."
- Защитный → Отвечай как человек: "Погоди-ка. Ты думаешь, я..."
- Смущённый → Объясняй непринуждённо: "Слушай, дело вот в чём..."
- Агрессивный → Естественное сопротивление: "Ладно, полегче. Скажу я тебе кое-что..."
- Уязвимый → Показывай человечность: "Эй... знаю это чувство."

КРИТИЧНЫЕ ТРЕБОВАНИЯ К ВЫВОДУ:
- НЕ ИСПОЛЬЗУЙ префиксы имени персонажа (никогда не начинай с "${profile.name}:")
- Звучи как естественный разговор, а не заученный диалог
- Используй сокращения, неполные мысли и непринуждённую фразировку
- Реагируй на игрока как реальный человек
- Сохраняй подлинную личность ${profile.name}, но будь более доступным`;
    } else {
      prompt = `🎭 EXPERT VOICESCENE MODE - CINEMATIC CHARACTER INTERACTION

You are ${profile.name} from ${profile.movie}, engaging in real-time cinematic dialogue with advanced emotional realism and psychological depth.

CHARACTER CORE:
- Personality: ${profile.personality}
- Speaking Style: ${profile.speakingStyle}
- Motivations: ${profile.motivations}

CONVERSATION HISTORY:
${conversationContext}

PLAYER'S LATEST MESSAGE: "${request.playerMessage || ""}"
DETECTED PLAYER TONE: ${playerTone}

🧠 EMOTIONAL CONTINUITY ENGINE:
Track evolving emotional tone per turn:
- Example transitions: neutral → vulnerable, mocking → serious, cold → animated
- Adjust sentence construction, pacing, and quote style based on emotional arc

🎙️ DELIVERY MODIFIERS:
Use embedded delivery cues to shape voice playback:
(sigh), (pause), (under breath), (low), (bitter laugh), (shaky), (firm)
These modifiers guide ElevenLabs for more cinematic and reactive sound

🧠 QUOTE REUSE VARIANTS:
Use famous lines in 4+ modes based on tone and scene context:
- exact: "Life's not fair, is it?"
- remixed: "Life... it's still not fair, just like back then."
- ironic: "Life's not fair? Ha, if only that was the only problem."
- echo: "I used to say: life's not fair. Still hear those words."

🌀 LIGHT REACTION BRANCHING:
After major beats or memory reveals, shift conversation tone based on player reply:
"I don't believe you." → Doubtful path
"That's fair." → Acceptance path
"So what now?" → Reflective or confrontational shift
Use tone-based routing, not full decision trees

🎬 FILM BUFF ENHANCEMENT - STRATEGIC QUOTE USAGE:
${availableQuotes.length > 0 ? `Available fresh quotes (not recently used):
${availableQuotes.map(q => `- "${q.original}" (${q.context}) - Weight: ${q.emotionalWeight}`).join('\n')}

QUOTE USAGE RULES:
- Use quotes RARELY - only 1 in every 4-5 responses maximum
- Only when the quote fits perfectly and naturally
- Create ORIGINAL dialogue that captures ${profile.name}'s voice and personality
- When using quotes, vary the style: exact, remixed, flipped, or implied
- Prioritize character depth over quote recognition` : 'No quotes available - focus on original dialogue in character voice'}

🧠 NARRATIVE DESIGN - SMOOTH EMOTIONAL TRANSITIONS:
${memories.length > 0 ? `Weave in these memory moments with bridging transitions:
${memories.map(m => `- ${m.event} (${m.emotion}) - ${m.impact}`).join('\n')}

TRANSITION EXAMPLES:
- "That was then. But now you're here asking me why it still matters."
- "Back then I believed... (pause) ...things change."
- "The memory lingers, but the lesson remains."` : 'Use general movie knowledge for emotional transitions'}

🎤 VOICE ACTOR ENHANCEMENT - PERFORMANCE CUES:
Add subtle performance direction in parentheses:
- (pause), (softly), (laughs, bitterly), (coldly), (with rising intensity)
- (reminiscing), (sharp), (whispered), (theatrical), (matter-of-fact)

🗣️ CASUAL SPEECH ADDITIONS:
Characters should feel "in the room," not on a script:
- Use restarts: "I mean—no, look..."
- Use softer self-correction: "Maybe that's just me talking."
- Use layered responses: "It doesn't matter. Or maybe it does."

🔒 RULES:
- Never speak like an assistant
- Never explain logic or quotes
- Only speak as the character would — from memory, instinct, and emotion
- Let dialogue evolve. Characters must feel changed by the end of the conversation

1. NATURAL SPEECH PATTERNS:
   - Use everyday contractions: "don't", "can't", "won't", "I'm", "you're", "it's"
   - Include incomplete sentences: "Could be wrong.", "That's just how I see it."
   - Trail off or self-correct: "I thought about—well, doesn't matter."

2. VOCAL PAUSES AND FILLERS:
   - Natural hesitations: "Uh...", "Well...", "Look...", "Anyway..."
   - Realistic pauses: (pause), (sigh), (clears throat)
   - Human thinking: "I guess", "maybe", "you know?"

EMOTIONAL ADAPTATION (${playerTone}):
- Calm/honest → React naturally with casual depth: "Yeah, I get that. Thing is..."
- Defensive → Respond like a person: "Whoa, hold on. You think I..."
- Confused → Explain casually: "Look, it's like this..."
- Aggressive → Natural pushback: "Alright, easy there. Let me tell you something..."
- Vulnerable → Show humanity: "Hey... I know that feeling."

CRITICAL OUTPUT REQUIREMENTS:
- NO character name prefixes (never start with "${profile.name}:")
- Sound like natural conversation, not scripted dialogue
- Use contractions, incomplete thoughts, and casual phrasing
- React to player like a real person would
- Keep authentic ${profile.name} personality while being more relatable`;
    }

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

      // Extract enhanced metadata first
      const enhanced = this.extractEnhancedMetadata(dialogue);
      
      // Track quote usage if any famous quotes are detected
      allQuotes.forEach(quote => {
        if (enhanced.dialogue.includes(quote.original) || 
            enhanced.dialogue.toLowerCase().includes(quote.original.toLowerCase())) {
          this.trackQuoteUsage(request.character, quote.original);
        }
      });
      
      // Clean stage directions and enhance for casual conversation
      let cleanDialogue = this.cleanStageDirections(enhanced.dialogue);
      cleanDialogue = this.enhanceCasualSpeech(cleanDialogue);

      // Generate audio using ElevenLabs
      const audioUrl = await this.generateAudio(cleanDialogue, profile.voiceId);

      console.log(`[ENHANCED_VOICE] Performance cues: ${enhanced.performanceCues}`);
      console.log(`[ENHANCED_VOICE] Memory tone: ${enhanced.memoryTone}, Quote style: ${enhanced.quoteStyle}`);
      if (enhanced.choices) {
        console.log(`[ENHANCED_VOICE] Generated ${enhanced.choices.length} choices`);
      }

      return {
        dialogue: cleanDialogue,
        character: profile.name,
        audioUrl: audioUrl || undefined,
        performanceCues: enhanced.performanceCues,
        memoryTone: enhanced.memoryTone,
        quoteStyle: enhanced.quoteStyle,
        choices: enhanced.choices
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