import OpenAI from 'openai';
import type { Scene, Choice, EmotionalState, PlayerStats } from '@shared/schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface StoryGenerationRequest {
  movieTitle: string;
  genre?: string;
  playerChoices?: string[];
  currentEmotionalState?: EmotionalState;
  playerStats?: PlayerStats;
  sceneContext?: string;
  directorStyle?: string;
  storyFormat?: string;
}

export interface NextSceneRequest {
  currentScene: Scene;
  chosenAction: Choice;
  emotionalState: EmotionalState;
  playerStats: PlayerStats;
  storyContext: string;
}

export class AIStoryService {
  async generateMoviePoster(title: string, genre: string, directorStyle: string, description: string) {
    const stylePrompts: Record<string, string> = {
      nolan: "dark, moody cinematography with cold blue tones, geometric composition, minimalist design, urban architecture, dramatic lighting contrasts",
      tarantino: "bold retro aesthetic, saturated colors, vintage film poster style, dynamic character poses, stylized typography, pulp fiction influence",
      malick: "ethereal natural lighting, golden hour warmth, organic compositions, pastoral landscapes, dreamy soft focus, romantic impressionism",
      kubrick: "symmetric geometric framing, stark lighting, clinical precision, bold primary colors, architectural perfection, psychological tension",
      scorsese: "gritty urban realism, warm amber tones, dynamic movement, character-focused composition, street photography influence, intense drama",
      wright: "vibrant pop colors, kinetic energy, comic book aesthetic, playful typography, dynamic angles, British visual wit"
    };

    const genreVisuals: Record<string, string> = {
      "Action": "explosive scenes, dynamic motion, heroic poses",
      "Drama": "emotional intensity, close character portraits, atmospheric mood",
      "Comedy": "bright cheerful colors, playful compositions, expressive characters",
      "Thriller": "dark shadows, suspenseful atmosphere, mysterious elements",
      "Sci-Fi": "futuristic elements, technological aesthetics, otherworldly atmosphere",
      "Historical": "period-appropriate costumes, authentic settings, epic scope",
      "Romance": "warm intimate lighting, soft romantic tones, elegant composition"
    };

    const prompt = `Create a cinematic-style movie poster for "${title}". The poster should follow iconic movie poster design patterns such as dramatic lighting, strong central composition, professional color grading (e.g., teal and orange, desaturated tones, or monochrome themes), and text placement mimicking real-world posters (title at bottom, tagline at top, credits in fine print). The character should be portrayed in a powerful pose, with atmospheric background (e.g., urban skyline, battlefield, abstract energy field — depending on genre). Include lens flares, film grain, or lighting effects typical of blockbuster posters. Style inspiration can include posters from films like Inception, John Wick, Dune, or The Dark Knight. No real people. Only fictional designs.

Visual Style: ${stylePrompts[directorStyle] || stylePrompts["nolan"]}
Genre: ${genre}
Director Style: ${directorStyle}
Description: ${description.substring(0, 100)}...`;

    try {
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        quality: "hd",
        style: "vivid"
      });

      if (response.data && response.data[0]?.url) {
        return response.data[0].url;
      }
      throw new Error("No image generated");
    } catch (error) {
      console.error("Failed to generate movie poster:", error);
      // Fallback to a reliable placeholder image
      return `https://picsum.photos/400/600?random=${Date.now()}`;
    }
  }

  async generateCustomMovie(title: string, directorStyle: string = "nolan", storyFormat: string = "original") {
    const directorContexts: Record<string, string> = {
      nolan: "mind-bending narratives with non-linear storytelling and stunning cinematography",
      tarantino: "sharp dialogue, non-linear plots, and stylized violence with pop culture references",
      malick: "poetic, contemplative storytelling with ethereal visuals and philosophical themes",
      kubrick: "precise, symmetrical shots with psychological depth and methodical pacing",
      scorsese: "character-driven crime epics with dynamic camera work and intense performances",
      wright: "fast-paced editing, visual comedy, and genre-blending with kinetic energy"
    };

    const formatContexts: Record<string, string> = {
      original: "the core narrative with enhanced interactivity",
      sequel: "continuing the story with new adventures and consequences",
      prequel: "exploring the backstory and origins of key characters",
      remake: "reimagining the story with modern twists and fresh perspectives",
      alternate: "exploring what if key events happened differently in parallel timelines",
      spinoff: "focusing on side characters with their own compelling narratives"
    };

    const prompt = `Create a movie entry for "${title}" in the style of ${directorContexts[directorStyle] || directorContexts["nolan"]} as a ${formatContexts[storyFormat] || formatContexts["original"]}.

This should be a realistic movie description with proper genre classification that reflects both the director's signature style and the story format approach.

Generate a JSON object with:
- title: The exact movie title (modified if needed for the format, e.g., "Title: Origins" for prequel)
- genre: A specific genre that fits the director's style
- description: A compelling 2-3 sentence description reflecting the director's approach and story format
- year: A realistic release year

Example format:
{
  "title": "Blade Runner 2049",
  "genre": "Sci-Fi/Thriller",
  "description": "In a dystopian future where replicants and humans coexist...",
  "year": 2017
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 500
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      // Clean the response - remove markdown code blocks if present
      let cleanContent = content;
      if (content.startsWith('```json')) {
        cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (content.startsWith('```')) {
        cleanContent = content.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const movieData = JSON.parse(cleanContent);
      console.log("Movie data parsed:", movieData);
      
      // Generate AI-powered movie poster
      const posterUrl = await this.generateMoviePoster(
        movieData.title,
        movieData.genre,
        directorStyle,
        movieData.description
      );
      movieData.image = posterUrl;
      console.log("Movie data with poster URL:", movieData);
      
      return movieData;
    } catch (error) {
      console.error('AI Movie Generation Error:', error);
      throw new Error('Failed to generate movie with AI');
    }
  }

  async generateOpeningScene(request: StoryGenerationRequest): Promise<Scene> {
    const directorStyle = request.directorStyle || "nolan";
    const storyFormat = request.storyFormat || "original";
    
    const styleNotes: Record<string, string> = {
      nolan: "Use complex, layered storytelling with time distortions and reality-bending elements",
      tarantino: "Include sharp, pop-culture-laden dialogue and stylized dramatic tension",
      malick: "Focus on poetic, philosophical narration with nature and existential themes",
      kubrick: "Create precise, methodical pacing with psychological undertones",
      scorsese: "Emphasize character-driven intensity with dynamic urban energy",
      wright: "Add rapid-fire visual storytelling with genre-blending elements"
    };

    const formatNotes: Record<string, string> = {
      original: "Stay true to the source material while adding interactive elements",
      sequel: "Continue the established world with new challenges and evolved characters",
      prequel: "Explore the origins and setup key events that lead to the main story",
      remake: "Modernize and reinterpret classic elements for contemporary audiences",
      alternate: "Explore how different choices could have changed everything",
      spinoff: "Focus on supporting characters with their own compelling arc"
    };

    const prompt = `You are crafting a complete interactive story for "${request.movieTitle}" that will provide 8-12 engaging scenes.

STORY STRUCTURE REQUIREMENTS:
- Create a full narrative arc with proper pacing
- Each scene should advance the plot meaningfully
- Include rising action, climax, and resolution
- Ensure 8-12 scenes minimum for a complete experience

OPENING SCENE FOCUS:
This is scene 1 of a longer story. Set up characters, conflict, and world while leaving plenty of narrative space for future development.

NARRATIVE LAYER ARCHITECTURE:

🧠 LIVE NOVEL MODE:
- Rich, grounded prose in second-person past tense
- Character detail, emotional interiority, sensory realism
- Style: literary adaptation of film in real time
- Intimate pacing, metaphor-free human psychology, natural dialogue

🎬 CINEMATIC SCENE MODE:
- Settings, atmosphere, tension
- Director tone: ${styleNotes[directorStyle] || styleNotes["nolan"]}
- Emotional cinematography: light, space, breath, stillness
- Performance notes through subtext ("she doesn't blink as she says it")

🎮 INTERACTIVE GAME LAYER:
- Branching decisions with deep character engagement
- Format approach: ${formatNotes[storyFormat] || formatNotes["original"]}
- Allow personal questions, scenario predictions
- Explore "what if" rewrites of canonical moments

CRITICAL: This is the OPENING scene that sets up a longer narrative. Do not resolve major conflicts - introduce them and create momentum for future scenes.

The scene should:

1. LAYERED STORYTELLING: Blend all three modes seamlessly
   - Novel layer: Second-person past tense with emotional interiority
   - Cinematic layer: Visual atmosphere, director-specific tone, performance subtext
   - Interactive layer: Deep character engagement, branching possibilities

2. CHARACTER IMMERSION: Four paths that invite exploration:
   - Analytical path (investigation, understanding, questioning)
   - Diplomatic path (connection, empathy, personal inquiry) 
   - Aggressive path (confrontation, challenge, direct action)
   - Sacrificial path (protection, selflessness, vulnerable honesty)

3. CINEMATIC PRESENCE: Director-specific visual language
   - Light quality, spatial relationships, breathing room
   - Performance notes through subtext and physical details
   - Atmospheric tension that serves emotional truth

4. INTERACTIVE DEPTH: Enable character exploration
   - Allow personal questions to characters
   - Predict how they'd act in new scenarios
   - Explore "what if" rewrites of canonical moments

Write naturally, with the authority of literature. Never mention generation, systems, or artificial elements.

Return a JSON object with layered storytelling:
{
  "id": 1,
  "title": "Evocative Scene Title",
  "location": "Specific, atmospheric location", 
  "narrative": "Second-person past tense prose (250-350 words) blending novel intimacy, cinematic atmosphere, and interactive depth",
  "cinematography": {
    "lighting": "Quality and emotional tone of light",
    "framing": "Spatial relationships and visual composition",
    "pace": "Rhythm and breathing room",
    "subtext": "Performance notes through physical details"
  },
  "choices": [
    {
      "id": "choice_analytical",
      "text": "Brief, authentic analytical action",
      "description": "Investigation path - seek understanding",
      "riskLevel": "low|medium|high", 
      "type": "analytical",
      "characterEngagement": "How this choice deepens character exploration",
      "emotionalImpact": {"suspicion": -5, "trust": 10, "determination": 5},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "light|heavy|legendary"
    },
    {
      "id": "choice_diplomatic",
      "text": "Brief, authentic diplomatic action",
      "description": "Connection path - build empathy",
      "riskLevel": "low|medium|high", 
      "type": "diplomatic",
      "characterEngagement": "How this choice builds relationships",
      "emotionalImpact": {"trust": 15, "influence": 8, "honor": 5},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "light|heavy|legendary"
    },
    {
      "id": "choice_aggressive",
      "text": "Brief, authentic aggressive action",
      "description": "Confrontation path - direct challenge",
      "riskLevel": "medium|high", 
      "type": "aggressive",
      "characterEngagement": "How this choice asserts dominance",
      "emotionalImpact": {"confidence": 12, "fear": -8, "reputation": 10},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "heavy|legendary"
    },
    {
      "id": "choice_sacrificial",
      "text": "Brief, authentic sacrificial action",
      "description": "Protection path - vulnerable honesty",
      "riskLevel": "high", 
      "type": "sacrificial",
      "characterEngagement": "How this choice shows character depth",
      "emotionalImpact": {"honor": 20, "trust": 12, "determination": 8},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "legendary"
    }
  ],
  "atmosphere": {
    "weather": "Specific conditions",
    "sounds": ["ambient", "character-specific"],
    "temperature": "Physical sensation and emotional temperature", 
    "lighting": "Quality, direction, and emotional tone of light",
    "mood": "Underlying emotional current"
  },
  "internalMonologue": "Inner thoughts that emerge from character experience",
  "cinematicCut": "Natural transition with directorial flair",
  "interactivePrompts": [
    "A personal question players can ask characters",
    "A 'what if' scenario they can explore",
    "A character prediction they can test"
  ]
}

Layer the three modes seamlessly. Write with literary authority, cinematic presence, and interactive depth.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      // Clean the response - remove markdown code blocks if present
      let cleanContent = content;
      if (content.startsWith('```json')) {
        cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (content.startsWith('```')) {
        cleanContent = content.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const scene = JSON.parse(cleanContent);
      
      // Ensure unique choice IDs to prevent React key warnings
      if (scene.choices && Array.isArray(scene.choices)) {
        scene.choices.forEach((choice: any, index: number) => {
          choice.id = `choice_${choice.type || 'unknown'}_${scene.id || 1}_${index}`;
        });
      }
      
      return scene;
    } catch (error) {
      console.error('AI Scene Generation Error:', error);
      throw new Error('Failed to generate scene with AI');
    }
  }

  async generateNextScene(request: NextSceneRequest): Promise<Scene> {
    const { currentScene, chosenAction, emotionalState, playerStats, storyContext } = request;

    console.log('Generating next scene for choice:', chosenAction.text);

    const prompt = `Continue this story. Previous scene: "${currentScene.title}" - Player chose: "${chosenAction.text}". Create scene ${currentScene.id + 1}.

Requirements:
- Brief 2-sentence narrative showing consequences  
- 4 distinct choices with different approaches
- Don't end the story yet - build toward climax
- Second-person perspective

Return JSON with this exact structure and FOUR choices:
{
  "id": ${currentScene.id + 1},
  "title": "Evocative Scene Title",
  "location": "Specific, atmospheric location", 
  "narrative": "Second-person past tense prose (250-350 words) blending novel intimacy, cinematic atmosphere, and interactive depth",
  "cinematography": {
    "lighting": "Quality and emotional tone of light",
    "framing": "Spatial relationships and visual composition",
    "pace": "Rhythm and breathing room",
    "subtext": "Performance notes through physical details"
  },
  "choices": [
    {
      "id": "choice_analytical",
      "text": "Brief, authentic analytical action",
      "description": "Investigation path - seek understanding",
      "riskLevel": "low|medium|high", 
      "type": "analytical",
      "characterEngagement": "How this choice deepens character exploration",
      "emotionalImpact": {"suspicion": -5, "trust": 10, "determination": 5},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "light|heavy|legendary"
    },
    {
      "id": "choice_diplomatic",
      "text": "Brief, authentic diplomatic action",
      "description": "Connection path - build empathy",
      "riskLevel": "low|medium|high", 
      "type": "diplomatic",
      "characterEngagement": "How this choice builds relationships",
      "emotionalImpact": {"trust": 15, "influence": 8, "honor": 5},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "light|heavy|legendary"
    },
    {
      "id": "choice_aggressive",
      "text": "Brief, authentic aggressive action",
      "description": "Confrontation path - direct challenge",
      "riskLevel": "medium|high", 
      "type": "aggressive",
      "characterEngagement": "How this choice asserts dominance",
      "emotionalImpact": {"confidence": 12, "fear": -8, "reputation": 10},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "heavy|legendary"
    },
    {
      "id": "choice_sacrificial",
      "text": "Brief, authentic sacrificial action",
      "description": "Protection path - vulnerable honesty",
      "riskLevel": "high", 
      "type": "sacrificial",
      "characterEngagement": "How this choice shows character depth",
      "emotionalImpact": {"honor": 20, "trust": 12, "determination": 8},
      "butterflyEffect": {
        "shortTerm": "Immediate consequence",
        "longTerm": "Future narrative threads", 
        "generationalEcho": "Legacy implications"
      },
      "moralWeight": "legendary"
    }
  ],
  "atmosphere": {
    "weather": "Specific conditions",
    "sounds": ["ambient", "character-specific"],
    "temperature": "Physical sensation and emotional temperature", 
    "lighting": "Quality, direction, and emotional tone of light",
    "mood": "Underlying emotional current"
  },
  "internalMonologue": "Inner thoughts that emerge from character experience",
  "cinematicCut": "Natural transition with directorial flair",
  "interactivePrompts": [
    "A personal question players can ask characters",
    "A 'what if' scenario they can explore",
    "A character prediction they can test"
  ]
}`;

    try {
      console.log('Starting OpenAI API call for next scene...');
      
      const response = await Promise.race([
        openai.chat.completions.create({
          model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 800
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('AI request timeout after 30 seconds')), 30000)
        )
      ]) as any;

      console.log('OpenAI API call completed successfully');
      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      console.log('Processing AI response...');
      
      // Clean the response - remove markdown code blocks if present
      let cleanContent = content;
      if (content.startsWith('```json')) {
        cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (content.startsWith('```')) {
        cleanContent = content.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      // More aggressive JSON cleaning to handle AI response issues
      cleanContent = cleanContent
        .replace(/\n/g, ' ') // Replace newlines with spaces instead of escaping
        .replace(/\r/g, ' ') // Replace carriage returns with spaces  
        .replace(/\t/g, ' ') // Replace tabs with spaces
        .replace(/"/g, '"')  // Normalize smart quotes
        .replace(/"/g, '"')  // Normalize smart quotes
        .replace(/'/g, "'")  // Normalize smart apostrophes
        .replace(/'/g, "'")  // Normalize smart apostrophes
        .replace(/\s+/g, ' ') // Collapse multiple spaces
        .trim();

      // Try to find and extract valid JSON if it's embedded in other text
      const jsonMatch = cleanContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanContent = jsonMatch[0];
      }
      
      // Handle common JSON syntax issues
      cleanContent = cleanContent
        .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
        .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
        .replace(/:\s*'([^']*)'/g, ': "$1"') // Replace single quotes with double quotes

      console.log('Attempting to parse JSON...');
      console.log('Final cleaned content length:', cleanContent.length);
      console.log('First 200 chars:', cleanContent.substring(0, 200));
      const scene = JSON.parse(cleanContent);
      scene.id = currentScene.id + 1;
      
      // Ensure unique choice IDs to prevent React key warnings
      if (scene.choices && Array.isArray(scene.choices)) {
        scene.choices.forEach((choice: any, index: number) => {
          choice.id = `choice_${choice.type || 'unknown'}_${scene.id}_${index}`;
        });
      }
      
      console.log(`Generated scene: ${scene.title}`);
      return scene;
    } catch (error) {
      console.error('AI Next Scene Generation Error:', error);
      // Return a fallback scene to prevent complete failure
      return {
        id: currentScene.id + 1,
        title: "Continuing Your Journey",
        location: currentScene.location || "Unknown Location",
        narrative: "The story continues as you reflect on your recent choice. The path ahead remains uncertain, but your determination guides you forward.",
        choices: [
          {
            id: "fallback_analytical",
            text: "Continue exploring",
            description: "Move forward with curiosity",
            riskLevel: "low" as const,
            type: "analytical" as const,
            emotionalImpact: { determination: 5, confidence: 3 }
          },
          {
            id: "fallback_diplomatic", 
            text: "Take a moment to think",
            description: "Pause and consider your options",
            riskLevel: "low" as const,
            type: "diplomatic" as const,
            emotionalImpact: { trust: 3, honor: 2 }
          },
          {
            id: "fallback_aggressive",
            text: "Push forward boldly",
            description: "Take decisive action",
            riskLevel: "medium" as const,
            type: "aggressive" as const,
            emotionalImpact: { confidence: 8, determination: 5 }
          },
          {
            id: "fallback_sacrificial",
            text: "Proceed with caution",
            description: "Consider others before yourself",
            riskLevel: "medium" as const,
            type: "sacrificial" as const,
            emotionalImpact: { honor: 6, trust: 4 }
          }
        ],
        atmosphere: {
          weather: "Calm",
          sounds: ["distant murmurs", "gentle breeze"],
          temperature: "Comfortable",
          lighting: "Soft natural light",
          mood: "Contemplative"
        }
      };
    }
  }

  async enhanceCustomChoice(customText: string, sceneContext: string): Promise<Choice> {
    const prompt = `A player has written their own path: "${customText}"

Scene context: ${sceneContext}

IMMERSION LOCK PROTOCOLS:
- Honor the player's voice and intent completely
- Never reference enhancement, systems, or artificial processes
- Build consequences from character truth and emotional weight
- Create ripple effects that feel inevitable, not manufactured
- Trust the reader's intelligence to understand weight and meaning

Transform this into a choice that:
1. Preserves their authentic voice and intention
2. Reveals the emotional landscape this path creates
3. Shows natural consequences through character experience
4. Assigns weight based on moral and emotional truth
5. Creates echoes that feel like destiny, not mechanics

Return JSON:
{
  "id": "player_path",
  "text": "${customText}",
  "description": "What this path means and requires",
  "riskLevel": "low|medium|high",
  "type": "analytical|diplomatic|aggressive|sacrificial|mythic",
  "emotionalImpact": {"emotion": number},
  "butterflyEffect": {
    "shortTerm": "What happens next",
    "longTerm": "How this choice lives forward",
    "generationalEcho": "The legend this creates"
  },
  "moralWeight": "light|heavy|legendary"
}

Write with literary authority. Trust silence and subtext.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 800
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      return JSON.parse(content);
    } catch (error) {
      console.error('AI Choice Enhancement Error:', error);
      throw new Error('Failed to enhance custom choice with AI');
    }
  }

  async generateDialogue(character: string, context: string, emotionalState: EmotionalState): Promise<string> {
    const prompt = `You are crafting dialogue for ${character} in this moment: ${context}

IMMERSION LOCK PROTOCOLS:
- Write dialogue that feels authentic and lived-in
- Never reference generation, systems, or artificial processes
- Build character voice from emotional truth and experience
- Trust subtext and what remains unsaid
- Create words that carry weight and memory

Character's inner landscape:
- Trust flows at ${emotionalState.trust || 0}/100
- Determination burns at ${emotionalState.determination || 0}/100
- Fear whispers at ${emotionalState.fear || 0}/100
- Confidence stands at ${emotionalState.confidence || 0}/100
- Honor weighs at ${emotionalState.honor || 0}/100
- Influence reaches ${emotionalState.influence || 0}/100
- Reputation carries ${emotionalState.reputation || 0}/100

Write dialogue that springs from this emotional landscape naturally. Create words that carry weight and memory, trusting subtext and what remains unsaid. Return only the spoken words.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 300
      });

      return response.choices[0]?.message?.content?.trim() || "The character remains silent, lost in thought.";
    } catch (error) {
      console.error('AI Dialogue Generation Error:', error);
      return "The weight of the moment hangs heavy in the air.";
    }
  }

  async adaptStoryDirection(
    playerChoiceHistory: Choice[], 
    currentEmotionalState: EmotionalState, 
    playerStats: PlayerStats
  ): Promise<string> {
    const prompt = `You are analyzing a character's journey through their choices and emotional evolution.

IMMERSION LOCK PROTOCOLS:
- Write analysis that feels like literary criticism, not system feedback
- Never reference generation, artificial processes, or mechanical elements
- Focus on character arc, emotional truth, and narrative weight
- Trust the intelligence of the reader
- Create insights that feel earned through observation

Journey so far:
- Recent choices: ${playerChoiceHistory.slice(-3).map(c => c.text).join(', ')}
- Current emotional landscape: trust ${currentEmotionalState.trust || 0}, determination ${currentEmotionalState.determination || 0}, fear ${currentEmotionalState.fear || 0}
- Living legend: ${playerStats.decisions || 0} decisions, ${playerStats.discoveries || 0} discoveries, ${playerStats.legendaryActs || 0} legendary acts

Analyze this character's emerging archetype and suggest where their story naturally wants to go. Write as if observing a literary character's development.

Return only your analysis, no formatting or system references.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 400
      });

      return response.choices[0]?.message?.content?.trim() || "Your path remains shrouded in mystery.";
    } catch (error) {
      console.error('AI Story Direction Error:', error);
      return "The threads of fate weave an uncertain pattern.";
    }
  }

  async generateCharacterIdentityChoices(movieTitle: string, previousChoices: any[] = [], playerStats: any = {}, directorStyle?: string, storyFormat?: string): Promise<any[]> {
    const choiceHistory = previousChoices.slice(-5).map((c: any) => `${c.type}: "${c.text}"`).join(', ');
    const playerTendencies = this.analyzePlayerTendencies(previousChoices);

    const directorInfo = directorStyle ? `\nDirector Style: ${directorStyle} - This influences the tone and approach` : '';
    const formatInfo = storyFormat ? `\nStory Format: ${storyFormat} - This shapes the narrative context` : '';

    const prompt = `Player is starting a new story in "${movieTitle}".${directorInfo}${formatInfo}

Previous choice patterns: ${choiceHistory || 'No previous choices'}
Player tendencies: ${playerTendencies}

Generate 4 distinct character identity options that align with their play style and the movie's world. Each should offer a unique perspective on "Who are you?" in this story.

Return JSON array with exactly 4 identity choices:
[
  {
    "name": "Suggested name based on identity",
    "origin": "Where you come from",
    "background": "Your history and skills",
    "motivation": "What drives you",
    "personalityTrait": "Key personality characteristic",
    "type": "analytical",
    "description": "Brief description of this identity approach",
    "traits": ["trait1", "trait2", "trait3"]
  },
  {
    "name": "Suggested name",
    "origin": "Different origin",
    "background": "Different background",
    "motivation": "Different motivation",
    "personalityTrait": "Different trait",
    "type": "diplomatic",
    "description": "Brief description",
    "traits": ["trait1", "trait2", "trait3"]
  },
  {
    "name": "Suggested name",
    "origin": "Different origin", 
    "background": "Different background",
    "motivation": "Different motivation",
    "personalityTrait": "Different trait",
    "type": "aggressive",
    "description": "Brief description",
    "traits": ["trait1", "trait2", "trait3"]
  },
  {
    "name": "Suggested name",
    "origin": "Different origin",
    "background": "Different background", 
    "motivation": "Different motivation",
    "personalityTrait": "Different trait",
    "type": "sacrificial",
    "description": "Brief description",
    "traits": ["trait1", "trait2", "trait3"]
  }
]

Make identities feel authentic to the movie's world and the player's demonstrated preferences. Include 3 relevant traits for each identity.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 1000
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      // Clean and parse the response
      let cleanContent = content;
      if (content.startsWith('```json')) {
        cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (content.startsWith('```')) {
        cleanContent = content.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      return JSON.parse(cleanContent);
    } catch (error) {
      console.error('AI Identity Generation Error:', error);
      // Return default identity choices
      return [
        {
          name: "The Observer",
          origin: "Academic background",
          background: "Researcher and investigator",
          motivation: "Seeking truth and understanding",
          personalityTrait: "Methodical and curious",
          type: "analytical",
          description: "Approach situations with logic and investigation",
          traits: ["Perceptive", "Logical", "Questioning"]
        },
        {
          name: "The Mediator", 
          origin: "Community leader",
          background: "Skilled in human relations",
          motivation: "Building bridges and connections",
          personalityTrait: "Empathetic and persuasive",
          type: "diplomatic",
          description: "Navigate through relationships and communication",
          traits: ["Charismatic", "Understanding", "Peaceful"]
        },
        {
          name: "The Challenger",
          origin: "Competitive environment",
          background: "Fighter and survivor",
          motivation: "Proving strength and worth",
          personalityTrait: "Bold and determined",
          type: "aggressive", 
          description: "Face challenges head-on with confidence",
          traits: ["Fearless", "Direct", "Determined"]
        },
        {
          name: "The Protector",
          origin: "Service background",
          background: "Guardian and caretaker",
          motivation: "Protecting others",
          personalityTrait: "Selfless and noble",
          type: "sacrificial",
          description: "Put others' needs before your own",
          traits: ["Selfless", "Loyal", "Brave"]
        }
      ];
    }
  }

  private analyzePlayerTendencies(previousChoices: any[]): string {
    if (!previousChoices || previousChoices.length === 0) {
      return "New player - no established patterns";
    }

    const typeCounts = previousChoices.reduce((acc: Record<string, number>, choice: any) => {
      acc[choice.type] = (acc[choice.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const dominantType = Object.entries(typeCounts)
      .sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0];

    const tendencyMap: Record<string, string> = {
      analytical: "Prefers investigation and careful analysis",
      diplomatic: "Favors communication and relationship building", 
      aggressive: "Tends toward direct confrontation and bold action",
      sacrificial: "Chooses protection and selfless acts",
      passive: "Takes measured, cautious approaches"
    };

    return tendencyMap[dominantType] || "Balanced approach to decision-making";
  }
}

export const aiStoryService = new AIStoryService();