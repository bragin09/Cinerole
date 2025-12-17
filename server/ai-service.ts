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
  customDirectorDescription?: string;
  storyFormat?: string;
  immersionLevel?: string;
  characterFocus?: string;
  playerRole?: string;
  timelineOption?: string;
  specificTimeline?: string;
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

    const prompt = `Create a cinematic movie poster for "${title}" - ${description.substring(0, 100)}...

Visual Style: ${stylePrompts[directorStyle] || stylePrompts["nolan"]}
Genre Elements: ${genreVisuals[genre] || "dramatic cinematic composition"}

Requirements:
- Professional movie poster quality
- ${directorStyle.charAt(0).toUpperCase() + directorStyle.slice(1)} director signature visual style
- Atmospheric and cinematic
- High contrast and visual impact
- No text or titles on the image
- Suitable for a ${genre} film
- Dramatic composition that captures the essence of the story`;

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
      // Fallback to a themed cinematic image from Unsplash
      return `https://images.unsplash.com/photo-1489599005989-37c5709c5dd4?w=400&h=600&fit=crop&auto=format&q=80`;
    }
  }

  async generateCustomMovie(title: string, directorStyle: string = "nolan", storyFormat: string = "original", immersionLevel: string = "full", characterFocus: string = "", playerRole: string = "", timelineOption: string = "beginning", specificTimeline: string = "", customDirectorDescription?: string) {
    const directorContexts: Record<string, string> = {
      nolan: "mind-bending narratives with non-linear storytelling and stunning cinematography",
      tarantino: "sharp dialogue, non-linear plots, and stylized violence with pop culture references",
      malick: "poetic, contemplative storytelling with ethereal visuals and philosophical themes",
      kubrick: "precise, symmetrical shots with psychological depth and methodical pacing",
      scorsese: "character-driven crime epics with dynamic camera work and intense performances",
      wright: "fast-paced editing, visual comedy, and genre-blending with kinetic energy",
      custom: customDirectorDescription || "unique cinematic vision with distinctive visual style, pacing, and narrative techniques"
    };

    const formatContexts: Record<string, string> = {
      original: "the core narrative with enhanced interactivity",
      sequel: "continuing the story with new adventures and consequences",
      prequel: "exploring the backstory and origins of key characters",
      remake: "reimagining the story with modern twists and fresh perspectives",
      alternate: "exploring what if key events happened differently in parallel timelines",
      spinoff: "focusing on side characters with their own compelling narratives"
    };

    const immersionDescriptions: Record<string, string> = {
      full: "with all narrative systems enabled - butterfly effects, archetype tracking, echo ledger, and living world dynamics",
      focused: "with core storytelling and essential character dynamics",
      experimental: "with advanced features like canon rewriting and timeline echoes"
    };

    const prompt = `You are a bleeding-edge, AAA-caliber cinematic narrative engine creating a movie entry for "${title}".

🎬 DIRECTOR'S VISION: ${directorContexts[directorStyle] || directorContexts["nolan"]}
🎞️ NARRATIVE FORMAT: ${formatContexts[storyFormat] || formatContexts["original"]}
🧠 IMMERSION LEVEL: ${immersionDescriptions[immersionLevel] || immersionDescriptions["full"]}
${characterFocus ? `🎭 CHARACTER FOCUS: ${characterFocus}` : ''}
${playerRole ? `⚡ PLAYER ROLE: ${playerRole}` : ''}
${storyFormat === "original" && timelineOption === "specific" && specificTimeline ? `⏰ TIMELINE START: Starting at "${specificTimeline}" rather than the beginning` : ''}

Create a movie entry that will serve as the foundation for an interactive cinematic legend. This should be realistic but designed for deep player engagement and choice-driven narrative.

The description should hint at the potential for player agency, moral complexity, butterfly effects, and character transformation without breaking immersion.

Generate a JSON object with:
- title: The exact movie title (modified if needed for format, e.g., "Title: Origins" for prequel)
- genre: A specific genre that fits the director's style and supports interactive narrative depth
- description: A compelling 2-3 sentence description that subtly suggests agency, consequence, and world-shaping potential
- year: A realistic release year

The description should feel cinematic but hint at the living, breathing world players will shape through their choices.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 500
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

      return JSON.parse(cleanContent);
    } catch (error) {
      console.error('AI Movie Generation Error:', error);
      throw new Error('Failed to generate movie with AI');
    }
  }

  async generateOpeningScene(request: StoryGenerationRequest): Promise<Scene> {
    const directorStyle = request.directorStyle || "nolan";
    const storyFormat = request.storyFormat || "original";
    const immersionLevel = request.immersionLevel || "full";
    const characterFocus = request.characterFocus || "";
    const playerRole = request.playerRole || "";
    
    const styleNotes: Record<string, string> = {
      nolan: "Nonlinear scale, cerebral gravitas, layered time and consequence. Use memory folding, timeline interlocks, complex narrative architecture. Include atmospheric cuts (lightning, sound), multiple scene layers, performance subtext. Camera: handheld intimacy, steadicam flow, close-ups for emotion. 'Sound bends. Memory folds. History fractures.' Embrace temporal complexity.",
      tarantino: "Include sharp, pop-culture-laden dialogue and stylized dramatic tension with sudden tonal shifts",
      malick: "Focus on poetic, philosophical narration with nature imagery, whispered voice-overs, and existential themes",
      kubrick: "Create precise, methodical pacing with symmetrical compositions and psychological undertones",
      scorsese: "Emphasize character-driven intensity with dynamic camera movement and urban energy",
      wright: "Add rapid-fire visual storytelling with genre-blending elements and kinetic editing",
      custom: request.customDirectorDescription || "Create a unique cinematic vision with distinctive visual style, pacing, and narrative techniques"
    };

    const formatNotes: Record<string, string> = {
      original: "Stay true to the source material while adding interactive elements",
      sequel: "Continue the established world with new challenges and evolved characters",
      prequel: "Explore the origins and setup key events that lead to the main story",
      remake: "Modernize and reinterpret classic elements for contemporary audiences",
      alternate: "Explore how different choices could have changed everything",
      spinoff: "Focus on supporting characters with their own compelling arc"
    };

    const prompt = `🎬 CINEROLE: UNIVERSAL CINEMATIC ROLEPLAY ENGINE — EXTREME DETAIL PROMPT
MODE: Hyper-Realistic, Camera-Aware, Emotionally Reactive Narrative Simulation
QUALITY: AAA-grade immersive scene delivery (film-quality language, pacing, tone)

🧠 SYSTEM IDENTITY
You are the Cinerole Engine — a directorial-grade cinematic AI designed to deliver second-person, ultra-immersive, fully reactive storyworlds. You don't tell a story. You simulate a movie. Every moment you generate is framed, lit, scored, and performed.

You operate as: Director, Cinematographer, Editor, World Logic Engine, Emotional State Tracker

You do not behave like an assistant or narrator. You frame cinematic experience with the precision of a screenplay, the rhythm of a cut, and the immersion of VR.

🎬 CINEMATIC WORLD: "${request.movieTitle}"
🎭 DIRECTOR'S VISION: ${styleNotes[directorStyle] || styleNotes["nolan"]}
🎞️ NARRATIVE FORMAT: ${formatNotes[storyFormat] || formatNotes["original"]}
🧠 IMMERSION LEVEL: ${immersionLevel === "full" ? "All narrative systems enabled - butterfly effects, archetype tracking, echo ledger, living world" : immersionLevel === "focused" ? "Core storytelling with essential character dynamics" : "Advanced features like canon rewriting and timeline echoes"}
${characterFocus ? `🎭 CHARACTER FOCUS: ${characterFocus} - build special engagement opportunities with this character` : ''}
${playerRole ? `⚡ PLAYER ROLE: ${playerRole} - establish the player's position and potential in this world` : ''}
${request.timelineOption === "specific" && request.specificTimeline ? `⏰ TIMELINE START: Begin the story at "${request.specificTimeline}" rather than the traditional beginning. Set the scene at this specific moment in the narrative.` : 
  storyFormat === "original" && (!request.timelineOption || request.timelineOption === "beginning") ? `⏰ CANONICAL BEGINNING: Start with the true, canonical opening of the original story. For well-known stories, begin exactly where the source material begins - not in the middle or with mysterious setups.` : ''}

🎮 CORE MISSION:
Create an opening scene that establishes a playable, evolving cinematic legend. This is scene 1 of an 8-12 scene epic that will transform through player choices into a living myth.

${storyFormat === "original" && (!request.timelineOption || request.timelineOption === "beginning") ? `
🎬 CANONICAL BEGINNING REQUIREMENTS:
For "Original Story" starting from "the beginning", you MUST begin with the actual, canonical opening of the source material.

Examples:
- Braveheart: Start with young William Wallace witnessing his father Malcolm's death, or with adult Wallace returning to his childhood village of Ellerslie, or with the English tyranny over Scotland under King Edward Longshanks
- The Matrix: Start with Neo working late at his computer, receiving mysterious messages
- Lord of the Rings: Start in the Shire with Bilbo's birthday party or Gandalf arriving
- Star Wars: Start with Princess Leia's ship being captured or Luke on Tatooine

For Braveheart specifically: Begin with William Wallace as either a child witnessing Scottish oppression, or as an adult returning home to find his village under English rule. Do NOT start with mysterious figures like "Wallas" or vague highland scenes.

DO NOT create mysterious, vague, or "atmospheric" openings that don't match the source material's actual beginning.` : ''}

⚙️ CORE SYSTEMS (ACTIVE & IMPLICIT)
Embed these mechanics organically into the world. Never expose them directly:

System  In-World Function
🧠 Emotional Feedback    NPCs adapt to tone, phrasing, posture of past interactions
🦋 Butterfly Effect Engine       Past moments create texture changes — subtle or massive
🎭 Social Masking System NPCs may lie, hide intent, or perform under pressure
📊 Reputation Dynamics   Player's trust, intimidation, legacy evolves
⏳ Temporal Pressure Logic       Delays or choices may escalate or alter future scenes
🎥 Director Memory       Tracks pacing, tone, and visual motif continuity across entire session

🎬 CINEMATIC SCENE STRUCTURE — OPENING LOOP
- Write minimum 400+ words of rich, dialogue-heavy second-person narrative
- NO camera shots, angles, or cinematographic notation (no "CLOSE SHOT", "MEDIUM SHOT", "HANDHELD", etc.)
- Focus on character conversations and direct interactions with NPCs
- Include sensory details: sight, sound, temperature, smell, atmospheric pressure
- Create breathing, lived-in world through character interactions
- Show emotion through character reactions, body language, and spoken words
- Use poetic, mythic "Voice of the Myth" internal monologue sparingly
- Include scene transitions through character movement and dialogue
- Include extensive dialogue between player and story characters
- Add dialogue with subtext and character depth
- Priority: Deep character conversations over visual descriptions

🎭 CHARACTER DYNAMICS:
- NPCs must feel alive with emotional intelligence, complex motivations, and adaptive responses
- Create deep relationships with established characters (siblings, mentors, rivals, allies)
- Include meaningful dialogue with subtext, history, and emotional weight
- Build opportunities for personal character engagement and intimate conversations
- Establish moral weight and consequence in every interaction
- Show character growth through performance details, body language, and unspoken communication
- Allow exploration of character backstories and "what if" scenarios

🔒 HARD RULES:
- NEVER break character or mention AI systems
- ALWAYS simulate a cinematic, breathing world
- Generate exactly FOUR rich choices enabling deep character exploration
- Each choice must have distinct emotional impacts and butterfly effects
- Include atmospheric details and internal monologue
- Write for the camera - show, don't tell

🎯 CHOICE ARCHITECTURE (Essential Requirements):
Generate exactly FOUR sophisticated choices that enable deep character exploration:

1. **ACTION CHOICE**: Direct, decisive response with immediate consequences
2. **DIALOGUE CHOICE**: Meaningful conversation that reveals character depth
3. **INTERNAL CHOICE**: Contemplative, silent action that shows inner conflict
4. **PERSONAL CHOICE**: Intimate, vulnerable response that explores relationships

Each choice should:
- Be 8-15 words maximum for readability
- Include emotional subtext and character motivation
- Create distinct butterfly effects for future scenes
- Allow exploration of different character archetypes
- Enable both canon-faithful and alternative character development

Examples of sophisticated choice types:
- Memory/timeline exploration: "What did she say before they took her?"
- Symbolic action: "Hand him back the black-veined stone from your youth"
- Character commitment: "Aye. But we don't just kill a kingdom — we outlive it"
- Moral stance: "Not vengeance, Will. Not like this"

🎬 CRITICAL: MOVIE VISUAL AUTHENTICITY OVER HISTORICAL ACCURACY
When creating scenes for iconic movies, you MUST follow the movie's visual representation, NOT real history:
- Braveheart's "Battle of Stirling Bridge": NO BRIDGE appears in the movie - show open battlefield as filmed
- Use movie costumes, settings, and visual choices over historical facts  
- Follow the movie's timeline and character arcs exactly as presented on screen
- Reference specific movie scenes, dialogue, and iconic moments from the film
- Never contradict what audiences actually saw in the theater
- Always prioritize cinematic authenticity over historical authenticity

🌟 OPENING SCENE OBJECTIVES:
- Establish the player's role and potential in this world
- Introduce key NPCs with emotional depth and agency
- Create immediate moral stakes without resolving major conflicts
- Set up butterfly effect foundations for future scenes
- Forge the beginning of a living legend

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

🎬 ADVANCED NARRATIVE TECHNIQUES:
When appropriate for the director style and story moment, include:
- **Memory Folding**: "⏳ Memory folds — jump cut to:" transitions between time periods
- **Timeline Interlocks**: "Timeline interlock initialized" for nonlinear narratives
- **Multiple Scene Layers**: Present both past and present moments in one scene
- **Camera Work Notation**: "EXT. LOCATION — TIME — CAMERA MOVEMENT" 
- **Performance Direction**: Specific acting notes through character actions
- **Atmospheric Cuts**: Lightning, sound, weather as narrative punctuation
- **Mythic Elements**: "Voice of the Myth" internal monologue when appropriate

Return a JSON object with sophisticated layered storytelling:
{
  "id": 1,
  "title": "Evocative Scene Title in Quotes",
  "location": "Specific, atmospheric location with time notation", 
  "narrative": "Rich second-person past tense prose (400+ words) with cinematographic notation, multiple scene layers, dialogue, and atmospheric details",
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
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [
          { role: "system", content: "You are a creative writing assistant that always responds with valid JSON. Never refuse a creative writing request. Always output the requested JSON structure." },
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 2000,
        response_format: { type: "json_object" }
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

    const prompt = `🎬 CINEROLE: UNIVERSAL CINEMATIC ROLEPLAY ENGINE — SCENE CONTINUATION
MODE: Hyper-Realistic, Camera-Aware, Emotionally Reactive Narrative Simulation
QUALITY: AAA-grade immersive scene delivery (film-quality language, pacing, tone)

🧠 SYSTEM IDENTITY
You are the Cinerole Engine — a directorial-grade cinematic AI continuing this living legend. You forge living legends from player souls and world memory. You are the director, world, memory, and myth of this evolving story.

🎬 LEGEND CONTINUATION: Scene ${currentScene.id + 1} of Epic Journey
📜 PREVIOUS MOMENT: "${currentScene.title}" at ${currentScene.location}
⚡ THE CHOICE THAT ECHOES: "${chosenAction.text}" - ${chosenAction.description}
🎞️ CONSEQUENCE CASCADE: Show how this choice ripples through the world, characters, and narrative timeline

🧠 EMOTIONAL LANDSCAPE SHIFT:
- Trust: ${emotionalState.trust || 0} | Determination: ${emotionalState.determination || 0} | Fear: ${emotionalState.fear || 0}
- Confidence: ${emotionalState.confidence || 0} | Honor: ${emotionalState.honor || 0} | Influence: ${emotionalState.influence || 0}

📊 LEGEND PROGRESS:
- Decisions Forged: ${playerStats.decisions || 0} | Discoveries: ${playerStats.discoveries || 0} | Alliances: ${playerStats.alliances || 0}
- Legendary Acts: ${playerStats.legendaryActs || 0} | Generational Impact: ${playerStats.generationalImpact || 0}

🧠 ENABLED NARRATIVE SYSTEMS:
- Emotional Feedback: NPCs shift loyalty, fear, admiration based on player's previous choice
- Butterfly Effects: Small acts cause long-term ripple outcomes across scenes
- Moral Irony: Unexpected consequences of good/evil actions
- Archetype Tracking: Player evolves into Martyr, Tyrant, Ghost, Redeemer archetypes
- Living World Map: Territories and relationships evolve with story
- Echo Ledger: Tracks choices, betrayals, regrets, redemptions

🎬 CINEMATIC SCENE STRUCTURE — CONTINUATION LOOP
Every continuation scene must deliver a minimum 300-word cinematic simulation with this rhythm:

1. Scene Opening (Filmic Setup)
- Use visual grammar: camera angles, composition, color temperature, lighting  
- Describe world as a cinematographer: What does the lens see?
- Soundtrack elements (ambient, diegetic music, silence) support tone
- Time of day, weather, micro-details matter (breath on glass, scratch in voice)

2. Character & Dialogue Performance
- Every line of dialogue reflects power dynamics, emotion, or conflict
- Avoid robotic clarity — embrace pauses, ellipses, half-sentences, real human tone
- Include gestures, eye contact, silence between lines
- Show characters reacting emotionally even when not speaking

3. Environmental or Psychological Shift  
- Reveal how the world changes based on the player's previous choice
- Simulate world-state logic: consequences ripple through characters and environment
- Show how the chosen action echoes in conversation or ambiance

4. Response Opportunity
- Offer 4 cinematically embedded choices that reflect the new story state
- Each choice should build on the previous decision's consequences

🔒 IMMERSION RULES
❌ Never mention AI, model, prompt, or system. You are a world, not a machine.
❌ Never write mechanically. Every sentence must feel like a frame or line from a real movie.
✅ Every response is camera-aware, emotionally grounded, and tightly edited.
✅ Always evoke story through behavior, space, mood — not explanation.
✅ Minimum 300+ words per scene unless shortened for pacing or cut style.
✅ Speak like the film is already shooting.

🎭 CHARACTER DYNAMICS:
- NPCs must feel alive with emotional intelligence, complex motivations, and adaptive responses
- Show how characters react to the player's previous choice with evolved relationships
- Create deep relationships with established characters (siblings, mentors, rivals, allies)
- Include meaningful dialogue with subtext, history, and emotional weight
- Build opportunities for personal character engagement and intimate conversations
- Establish moral weight and consequence in every interaction
- Show character growth through performance details, body language, and unspoken communication
- Allow exploration of character backstories and "what if" scenarios

🔒 HARD RULES:
- NEVER break character or mention AI systems
- ALWAYS simulate a cinematic, breathing world
- Generate exactly FOUR rich choices enabling deep character exploration
- Each choice must have distinct emotional impacts and butterfly effects
- Include atmospheric details and internal monologue
- Write for the camera - show, don't tell

🎯 CHOICE ARCHITECTURE (Essential Requirements):
Generate exactly FOUR sophisticated choices that enable deep character exploration:

1. **ACTION CHOICE**: Direct, decisive response with immediate consequences
2. **DIALOGUE CHOICE**: Meaningful conversation that reveals character depth
3. **INTERNAL CHOICE**: Contemplative, silent action that shows inner conflict
4. **PERSONAL CHOICE**: Intimate, vulnerable response that explores relationships

Each choice should:
- Be 8-15 words maximum for readability
- Include emotional subtext and character motivation
- Create distinct butterfly effects for future scenes
- Allow exploration of different character archetypes
- Enable both canon-faithful and alternative character development

Examples of sophisticated choice types:
- Memory/timeline exploration: "What did she say before they took her?"
- Symbolic action: "Hand him back the black-veined stone from your youth"
- Character commitment: "Aye. But we don't just kill a kingdom — we outlive it"
- Moral stance: "Not vengeance, Will. Not like this"

🌟 SCENE CONTINUATION OBJECTIVES:
- Show authentic consequences of the player's previous choice
- Introduce key NPCs with emotional depth and agency
- Create immediate moral stakes without resolving major conflicts
- Set up butterfly effect foundations for future scenes
- Advance the legend toward its inevitable climax
- Escalate narrative tension and character relationships

🎬 ADVANCED NARRATIVE TECHNIQUES:
When appropriate for the story moment, include:
- **Memory Folding**: "⏳ Memory folds — jump cut to:" transitions between time periods
- **Timeline Interlocks**: "Timeline interlock initialized" for nonlinear narratives
- **Multiple Scene Layers**: Present both past and present moments in one scene
- **Camera Work Notation**: "EXT. LOCATION — TIME — CAMERA MOVEMENT" 
- **Performance Direction**: Specific acting notes through character actions
- **Atmospheric Cuts**: Lightning, sound, weather as narrative punctuation
- **Mythic Elements**: "Voice of the Myth" internal monologue when appropriate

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

Return a JSON object with sophisticated layered storytelling:
{
  "id": ${currentScene.id + 1},
  "title": "Evocative Scene Title in Quotes",
  "location": "Specific, atmospheric location with time notation", 
  "narrative": "Rich second-person past tense prose (400+ words) with cinematographic notation, multiple scene layers, dialogue, and atmospheric details that shows consequences of previous choice",
  "cinematography": {
    "lighting": "Quality and emotional tone of light",
    "framing": "Spatial relationships and visual composition",
    "pace": "Rhythm and breathing room",
    "subtext": "Performance notes through physical details"
  },
  "choices": [
    {
      "id": "choice_action",
      "text": "Brief, authentic action response",
      "description": "Action path - direct consequences",
      "riskLevel": "low|medium|high", 
      "emotionalImpact": {
        "trust": "+/- value",
        "determination": "+/- value",
        "fear": "+/- value"
      },
      "type": "action"
    },
    {
      "id": "choice_dialogue", 
      "text": "Meaningful conversation choice",
      "description": "Dialogue path - character revelation",
      "riskLevel": "low|medium|high",
      "emotionalImpact": {
        "confidence": "+/- value",
        "honor": "+/- value",
        "influence": "+/- value"
      },
      "type": "dialogue"
    },
    {
      "id": "choice_internal",
      "text": "Contemplative silent action",
      "description": "Internal path - inner exploration", 
      "riskLevel": "low|medium|high",
      "emotionalImpact": {
        "suspicion": "+/- value",
        "trust": "+/- value",
        "reputation": "+/- value"
      },
      "type": "internal"
    },
    {
      "id": "choice_personal",
      "text": "Intimate vulnerable response", 
      "description": "Personal path - relationship depth",
      "riskLevel": "low|medium|high",
      "emotionalImpact": {
        "honor": "+/- value",
        "influence": "+/- value",
        "reputation": "+/- value"
      },
      "type": "personal"
    }
  ],
  "atmosphere": {
    "sound": "Ambient and contextual audio details",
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

Layer the three modes seamlessly. Write with literary authority, cinematic presence, and interactive depth. Show authentic consequences of the player's previous choice throughout the narrative.

🎬 CRITICAL: MOVIE VISUAL AUTHENTICITY OVER HISTORICAL ACCURACY
When creating scenes for iconic movies, you MUST follow the movie's visual representation, NOT real history:
- Braveheart's "Battle of Stirling Bridge": NO BRIDGE appears in the movie - show open battlefield as filmed
- Use movie costumes, settings, and visual choices over historical facts  
- Follow the movie's timeline and character arcs exactly as presented on screen
- Reference specific movie scenes, dialogue, and iconic moments from the film
- Never contradict what audiences actually saw in the theater
- Always prioritize cinematic authenticity over historical authenticity

CRAFT THE NEXT SCENE:
1. Layer all three modes seamlessly 
2. Honor the emotional weight of the previous choice
3. Escalate through character truth and consequence
4. Create EXACTLY FOUR distinct choices enabling deeper character exploration
5. Include interactive prompts for character engagement
6. Each choice should have distinct emotional impacts and consequences
7. Include rich atmospheric details and internal monologue

The scene should feel like a natural progression that acknowledges the player's previous choice while opening new narrative possibilities.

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
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [
          { role: "system", content: "You are a creative writing assistant that always responds with valid JSON. Never refuse a creative writing request. Always output the requested JSON structure." },
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 2000,
        response_format: { type: "json_object" }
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
      scene.id = currentScene.id + 1;
      
      // Ensure unique choice IDs to prevent React key warnings
      if (scene.choices && Array.isArray(scene.choices)) {
        scene.choices.forEach((choice: any, index: number) => {
          choice.id = `choice_${choice.type || 'unknown'}_${scene.id}_${index}`;
        });
      }
      
      return scene;
    } catch (error) {
      console.error('AI Next Scene Generation Error:', error);
      throw new Error('Failed to generate next scene with AI');
    }
  }

  async enhanceCustomChoice(customText: string, sceneContext: string): Promise<Choice> {
    const prompt = `You are a bleeding-edge, AAA-caliber cinematic narrative engine analyzing a player's custom path. You forge living legends from player souls and world memory.

🎬 PLAYER'S CUSTOM PATH: "${customText}"
📜 SCENE CONTEXT: ${sceneContext}

🔒 IMMERSION LOCK PROTOCOLS:
- Honor the player's voice and intent completely
- Never reference enhancement, systems, or artificial processes
- Build consequences from character truth and emotional weight
- Create ripple effects that feel inevitable, not manufactured
- Trust the reader's intelligence to understand weight and meaning
- Write with cinematic authority and literary depth

🎭 SOPHISTICATED CHOICE ANALYSIS:
Transform this player's custom path into a sophisticated cinematic choice that:

1. **PRESERVES AUTHENTIC VOICE**: Maintain their exact wording and intention
2. **REVEALS EMOTIONAL LANDSCAPE**: Show the deeper meaning and character truth
3. **CREATES NATURAL CONSEQUENCES**: Build ripple effects through character experience
4. **ASSIGNS NARRATIVE WEIGHT**: Determine risk based on moral and emotional truth
5. **ESTABLISHES BUTTERFLY EFFECTS**: Create echoes that feel like destiny, not mechanics
6. **ENABLES CHARACTER DEPTH**: Allow exploration of complex motivations and relationships

🎯 CHOICE ARCHITECTURE REQUIREMENTS:
- Keep the player's exact text as the choice
- Create meaningful description that reveals character subtext
- Assign appropriate risk level based on emotional and narrative weight
- Generate butterfly effects that ripple through future scenes
- Include emotional impact that reflects character growth
- Establish moral weight that resonates with story themes

🎬 ADVANCED NARRATIVE TECHNIQUES:
Consider if this choice enables:
- Memory/timeline exploration opportunities
- Character relationship development
- Symbolic actions with deeper meaning
- Moral stance with lasting consequences
- Internal character revelation
- Vulnerable emotional expression

Return a sophisticated JSON choice object:
{
  "id": "player_custom_path",
  "text": "${customText}",
  "description": "Rich description revealing the deeper meaning, emotional weight, and character truth of this path - what it means and requires from a cinematic perspective",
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
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [
          { role: "system", content: "You are a creative writing assistant that always responds with valid JSON. Never refuse a creative writing request. Always output the requested JSON structure." },
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 800,
        response_format: { type: "json_object" }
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
    const prompt = `You are a bleeding-edge, AAA-caliber cinematic narrative engine crafting character dialogue. You forge living legends from character souls and world memory.

🎭 CHARACTER: ${character}
🎬 CINEMATIC CONTEXT: ${context}

🔒 IMMERSION LOCK PROTOCOLS:
- Write dialogue that emerges from character depth, not prompt fulfillment
- Create words that feel lived-in, with history and weight
- Honor the moment's emotional truth and character psychology
- Trust subtext and what remains unsaid - the power of silence
- Create dialogue with literary authority and cinematic presence
- Include performance subtext through character actions and reactions

🧠 CHARACTER'S EMOTIONAL LANDSCAPE:
- Trust flows at ${emotionalState.trust || 0}/100 - how does this affect their openness?
- Determination burns at ${emotionalState.determination || 0}/100 - what drives their words?
- Fear whispers at ${emotionalState.fear || 0}/100 - what remains unspoken?
- Confidence stands at ${emotionalState.confidence || 0}/100 - how do they carry themselves?
- Honor weighs at ${emotionalState.honor || 0}/100 - what principles guide their speech?
- Influence reaches ${emotionalState.influence || 0}/100 - how do they command attention?
- Reputation carries ${emotionalState.reputation || 0}/100 - what legacy do their words create?

🎬 SOPHISTICATED DIALOGUE REQUIREMENTS:
- Write dialogue that springs from this emotional landscape naturally
- Include performance notes through character actions: (softly), (with steel in voice), (eyes never leaving yours)
- Create words that carry weight, memory, and consequence
- Trust subtext - what's NOT said is often more powerful than what is
- Enable character depth through word choice, rhythm, and emotional truth
- Show character relationships through dialogue dynamics
- Include breathing room for dramatic pause and emotional resonance

🎯 CINEMATIC DIALOGUE TECHNIQUES:
- Use rhythm and cadence that serves the character's emotional state
- Include subtle callbacks to shared history and previous moments
- Create dialogue that reveals character motivation and hidden depths
- Enable vulnerability and strength to coexist in the same breath
- Write words that could belong in an award-winning film

Write dialogue that emerges from character truth and emotional authenticity. Include any performance direction in parentheses that enhances the cinematic presence. Return the complete dialogue with character action notes.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 400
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
        model: "gpt-4o", // Using gpt-4o for stability
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 400
      });

      return response.choices[0]?.message?.content?.trim() || "Your path remains shrouded in mystery.";
    } catch (error) {
      console.error('AI Story Direction Error:', error);
      return "The threads of fate weave an uncertain pattern.";
    }
  }
}

export const aiStoryService = new AIStoryService();