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
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 500
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      return JSON.parse(content);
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

    const prompt = `You are a master storyteller crafting an opening scene for "${request.movieTitle}".

IMMERSION LOCK PROTOCOLS:
- Write in cinematic realism with literary depth
- Never reference systems, generation, or artificial elements
- Create prose that feels authored by a master novelist
- Build trust through silence, subtext, and emotional memory
- Use ${styleNotes[directorStyle] || styleNotes["nolan"]}
- Apply ${formatNotes[storyFormat] || formatNotes["original"]}

The scene should:

1. ATMOSPHERIC IMMERSION: Weather, ambient sounds, tactile sensations, light quality, emotional temperature
2. NARRATIVE VOICE: Second-person prose that feels like literary fiction, not generated content
3. CHARACTER TRUTH: Four profound choices reflecting human complexity:
   - Analytical path (logic, investigation, understanding)
   - Diplomatic path (connection, persuasion, empathy) 
   - Aggressive path (confrontation, boldness, action)
   - Sacrificial path (protection, selflessness, honor)
4. EMOTIONAL RESONANCE: Each path shifts inner dimensions naturally
5. CONSEQUENCE THREADS: Immediate ripples, future shadows, generational echoes
6. MORAL GRAVITY: Choices carry weight that lingers in memory
7. INNER VOICE: Thoughts that arise from lived experience, not explanation
8. SCENE CLOSURE: Natural transition that trusts the reader's intelligence

Write naturally, with the authority of literature. Never mention generation, systems, or artificial elements.

Return a JSON object:
{
  "id": 1,
  "title": "Evocative Scene Title",
  "location": "Specific, atmospheric location", 
  "narrative": "Literary second-person prose (200-300 words) that reads like published fiction",
  "choices": [
    {
      "id": "choice_analytical",
      "text": "Brief, authentic action",
      "description": "Natural description of the path",
      "riskLevel": "low|medium|high", 
      "type": "analytical|diplomatic|aggressive|sacrificial",
      "emotionalImpact": {"suspicion": -5, "trust": 10, "determination": 5},
      "butterflyEffect": {
        "shortTerm": "What happens immediately",
        "longTerm": "How this choice echoes forward", 
        "generationalEcho": "The legend this creates"
      },
      "moralWeight": "light|heavy|legendary"
    }
  ],
  "atmosphere": {
    "weather": "Specific weather conditions",
    "sounds": ["ambient sound", "character sound"],
    "temperature": "Physical sensation of temperature", 
    "lighting": "Quality and direction of light",
    "mood": "Emotional undertone"
  },
  "internalMonologue": "Inner thoughts that feel authentic to lived experience",
  "cinematicCut": "Natural scene transition"
}

Write with the authority of literary masters. Trust silence and subtext. Build emotional truth through character experience, not exposition.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      return JSON.parse(content);
    } catch (error) {
      console.error('AI Scene Generation Error:', error);
      throw new Error('Failed to generate scene with AI');
    }
  }

  async generateNextScene(request: NextSceneRequest): Promise<Scene> {
    const { currentScene, chosenAction, emotionalState, playerStats, storyContext } = request;

    const prompt = `You are crafting the next chapter in this living narrative.

PREVIOUS MOMENT:
- Scene: ${currentScene.title} at ${currentScene.location}
- The choice made: "${chosenAction.text}" - ${chosenAction.description}
- Inner landscape: trust ${emotionalState.trust || 0}, determination ${emotionalState.determination || 0}, fear ${emotionalState.fear || 0}
- Journey so far: ${playerStats.decisions || 0} decisions made, ${playerStats.discoveries || 0} truths uncovered

IMMERSION LOCK PROTOCOLS:
- Write with literary authority, never reference systems or generation
- Build the next moment from emotional truth and consequence
- Trust silence, subtext, and the reader's intelligence
- Create prose that feels authored, not constructed
- Let character experience drive the narrative forward

CRAFT THE NEXT SCENE:
1. Honor the emotional weight of the previous choice
2. Escalate stakes through character truth, not external drama
3. Develop atmosphere through sensory immersion
4. Create four paths that reflect human complexity
5. Trust the reader to understand consequence without explanation
6. Each choice should have distinct emotional impacts and consequences
7. Include rich atmospheric details and internal monologue

The scene should feel like a natural progression that acknowledges the player's previous choice while opening new narrative possibilities.

Return the same JSON Scene format as before, with id incremented by 1.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from AI');

      const scene = JSON.parse(content);
      scene.id = currentScene.id + 1;
      return scene;
    } catch (error) {
      console.error('AI Next Scene Generation Error:', error);
      throw new Error('Failed to generate next scene with AI');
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
}

export const aiStoryService = new AIStoryService();