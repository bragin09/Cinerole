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

    const prompt = `Create an immersive opening scene for an interactive experience based on "${request.movieTitle}".

Director Style: ${styleNotes[directorStyle] || styleNotes["nolan"]}
Story Format: ${formatNotes[storyFormat] || formatNotes["original"]}

This is a bleeding-edge AAA cinematic narrative engine that creates living legends. The scene should:

1. ATMOSPHERE: Rich sensory details (weather, sounds, temperature, lighting, mood)
2. NARRATIVE: Compelling second-person storytelling that draws the player into the world
3. CHOICES: Exactly 4 rich choices with different risk levels and types:
   - analytical (logical, investigative)
   - diplomatic (social, persuasive) 
   - aggressive (bold, confrontational)
   - sacrificial (selfless, protective)
4. EMOTIONAL IMPACT: Each choice affects 8 emotional dimensions: suspicion, trust, determination, fear, confidence, honor, influence, reputation
5. BUTTERFLY EFFECTS: Short-term, long-term, and generational consequences
6. MORAL WEIGHT: light, heavy, or legendary
7. INTERNAL MONOLOGUE: "Voice of the Myth" style reflection
8. CINEMATIC CUT: Scene-ending transition

Return a JSON object matching this Scene interface:
{
  "id": 1,
  "title": "Scene Title",
  "location": "Specific Location", 
  "narrative": "Second-person narrative text (150-250 words)",
  "choices": [
    {
      "id": "unique_id",
      "text": "Action text",
      "description": "Detailed description",
      "riskLevel": "low|medium|high", 
      "type": "analytical|diplomatic|aggressive|sacrificial",
      "emotionalImpact": {"emotion": number},
      "butterflyEffect": {
        "shortTerm": "immediate consequence",
        "longTerm": "future impact", 
        "generationalEcho": "legendary effect"
      },
      "moralWeight": "light|heavy|legendary"
    }
  ],
  "atmosphere": {
    "weather": "weather description",
    "sounds": ["sound1", "sound2"],
    "temperature": "temperature feel", 
    "lighting": "lighting description",
    "mood": "emotional atmosphere"
  },
  "internalMonologue": "Voice of the Myth reflection",
  "cinematicCut": "Scene transition"
}`;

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

    const prompt = `Generate the next scene in this interactive narrative based on the player's choice.

CONTEXT:
- Current Scene: ${currentScene.title} at ${currentScene.location}
- Player chose: "${chosenAction.text}" - ${chosenAction.description}
- Current emotional state: ${JSON.stringify(emotionalState)}
- Player stats: ${JSON.stringify(playerStats)}
- Story context: ${storyContext}

REQUIREMENTS:
1. The new scene should logically follow from the chosen action
2. Reflect the emotional consequences of the previous choice
3. Escalate tension and stakes appropriately
4. Maintain the cinematic atmosphere and "Voice of the Myth" style
5. Create 4 new meaningful choices that build on the story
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
    const prompt = `A player has created a custom choice: "${customText}"

Scene context: ${sceneContext}

Enhance this custom choice by:
1. Determining appropriate risk level and type based on the action
2. Creating meaningful emotional impacts across the 8 dimensions
3. Generating compelling butterfly effects (short-term, long-term, generational)
4. Assigning appropriate moral weight
5. Keeping the original text but enhancing the description

Return a JSON Choice object:
{
  "id": "custom_enhanced",
  "text": "${customText}",
  "description": "Enhanced description that explains the deeper implications",
  "riskLevel": "low|medium|high",
  "type": "analytical|diplomatic|aggressive|sacrificial|mythic",
  "emotionalImpact": {"emotion": number},
  "butterflyEffect": {
    "shortTerm": "immediate consequence",
    "longTerm": "future impact",
    "generationalEcho": "legendary effect"
  },
  "moralWeight": "light|heavy|legendary"
}`;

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
    const prompt = `Generate compelling dialogue for ${character} in this context: ${context}

The character should reflect these emotional influences:
- Suspicion: ${emotionalState.suspicion}/100
- Trust: ${emotionalState.trust}/100  
- Determination: ${emotionalState.determination}/100
- Fear: ${emotionalState.fear}/100
- Confidence: ${emotionalState.confidence}/100
- Honor: ${emotionalState.honor}/100
- Influence: ${emotionalState.influence}/100
- Reputation: ${emotionalState.reputation}/100

Create 2-3 lines of authentic, character-driven dialogue that feels cinematic and reflects the emotional state. No stage directions, just the spoken words.`;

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
    const prompt = `Analyze this player's journey and suggest the next story direction.

Player's choice history: ${JSON.stringify(playerChoiceHistory.slice(-5))}
Current emotional state: ${JSON.stringify(currentEmotionalState)}
Player stats: ${JSON.stringify(playerStats)}

Based on this data, recommend:
1. What archetype the player is evolving toward
2. What themes should be emphasized going forward
3. What kind of challenges would be most meaningful
4. How the story should escalate

Return a brief analysis (100-150 words) that captures the player's emerging legend.`;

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