import { 
  movies, stories, players, storyProgress, decisions,
  type Movie, type Story, type Player, type StoryProgress, type Decision,
  type InsertMovie, type InsertStory, type InsertPlayer, 
  type InsertStoryProgress, type InsertDecision,
  type Scene, type Choice, type EmotionalState, type PlayerStats
} from "@shared/schema";

export interface IStorage {
  // Movie operations
  getMovies(): Promise<Movie[]>;
  getMovie(id: number): Promise<Movie | undefined>;
  createMovie(movie: InsertMovie): Promise<Movie>;

  // Story operations
  getStory(id: number): Promise<Story | undefined>;
  getStoriesByMovie(movieId: number): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;

  // Player operations
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player>;

  // Story progress operations
  getStoryProgress(playerId: number, storyId: number): Promise<StoryProgress | undefined>;
  createStoryProgress(progress: InsertStoryProgress): Promise<StoryProgress>;
  updateStoryProgress(id: number, updates: Partial<InsertStoryProgress>): Promise<StoryProgress>;

  // Decision operations
  getDecisions(storyProgressId: number): Promise<Decision[]>;
  createDecision(decision: InsertDecision): Promise<Decision>;
}

export class MemStorage implements IStorage {
  private movies: Map<number, Movie> = new Map();
  private stories: Map<number, Story> = new Map();
  private players: Map<number, Player> = new Map();
  private storyProgress: Map<number, StoryProgress> = new Map();
  private decisions: Map<number, Decision> = new Map();
  private currentMovieId = 1;
  private currentStoryId = 1;
  private currentPlayerId = 1;
  private currentProgressId = 1;
  private currentDecisionId = 1;

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize classic movies
    const classicMovies: InsertMovie[] = [
      {
        title: "Casablanca",
        genre: "Romance • Drama",
        description: "Set in unoccupied Africa during World War II, you become Rick Blaine, owner of the Café Américain. Navigate love, sacrifice, and moral choices in wartime.",
        imageUrl: "https://images.unsplash.com/photo-1489599511373-88fa30379ac4?w=400&h=600&fit=crop",
        year: 1942
      },
      {
        title: "The Maltese Falcon",
        genre: "Thriller • Mystery",
        description: "You are Sam Spade, private detective in 1940s San Francisco. Your partner is dead, and a mysterious woman has walked into your office with a dangerous proposition.",
        imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&h=600&fit=crop",
        year: 1941
      },
      {
        title: "The Third Man",
        genre: "Thriller • Mystery",
        description: "Post-war Vienna becomes your hunting ground as you search for your friend Harry Lime. Navigate the shadows of a divided city where nothing is as it seems.",
        imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&h=600&fit=crop",
        year: 1949
      },
      {
        title: "Lawrence of Arabia",
        genre: "Epic • Adventure",
        description: "Become T.E. Lawrence and unite the Arab tribes against the Ottoman Empire. Lead massive battles across the desert in this epic tale of war and identity.",
        imageUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop",
        year: 1962
      },
      {
        title: "Vertigo",
        genre: "Psychological • Thriller",
        description: "You are Detective John 'Scottie' Ferguson, suffering from acrophobia. When tasked to follow a mysterious woman, reality and obsession begin to blur.",
        imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
        year: 1958
      },
      {
        title: "2001: A Space Odyssey",
        genre: "Sci-Fi • Drama",
        description: "Journey from the dawn of humanity to the infinite. Confront the mysterious monoliths and HAL 9000 in Kubrick's meditation on evolution and consciousness.",
        imageUrl: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=400&h=600&fit=crop",
        year: 1968
      }
    ];

    classicMovies.forEach(movie => {
      const id = this.currentMovieId++;
      this.movies.set(id, { ...movie, id });
    });

    // Initialize story for The Maltese Falcon
    const malteseStory: InsertStory = {
      movieId: 2, // The Maltese Falcon
      title: "The Detective's Dilemma",
      description: "Navigate the dangerous world of 1940s San Francisco as private detective Sam Spade. Every choice shapes your fate in this classic noir mystery.",
      currentScene: 1,
      scenes: [
        {
          id: 1,
          title: "The Mysterious Client",
          location: "Sam Spade's Office • Morning",
          narrative: "The fog rolls in from San Francisco Bay as you sit in your office, nursing yesterday's coffee. The door opens and in walks a dame - tall, blonde, and trouble. She claims her name is Miss Wonderly and she needs your help finding her sister. But something in her eyes tells you she's not being entirely truthful.",
          choices: [
            {
              id: "accept_case",
              text: "Accept the case immediately",
              description: "Take her money and start the investigation right away.",
              riskLevel: "medium",
              type: "aggressive",
              emotionalImpact: { confidence: 10, trust: -5 }
            },
            {
              id: "probe_deeper",
              text: "Ask more probing questions",
              description: "Something doesn't add up. Press her for more details before deciding.",
              riskLevel: "low",
              type: "analytical",
              emotionalImpact: { suspicion: 15, determination: 10 }
            },
            {
              id: "refuse_politely",
              text: "Politely decline the case",
              description: "Your instincts are screaming danger. It might be better to walk away.",
              riskLevel: "low",
              type: "passive",
              emotionalImpact: { fear: 5, confidence: -10 }
            }
          ]
        },
        {
          id: 2,
          title: "Miles Archer's Fate",
          location: "Crime Scene • Late Night",
          narrative: "Your partner Miles is dead. Shot in the back on a foggy night in Chinatown. The police want answers, and so do you. Miss Wonderly - if that's even her real name - has vanished. The case that seemed simple has become deadly, and you're right in the center of it.",
          choices: [
            {
              id: "cooperate_police",
              text: "Cooperate fully with the police",
              description: "Tell them everything you know about the case and the woman.",
              riskLevel: "low",
              type: "diplomatic",
              emotionalImpact: { trust: 10, suspicion: -5 }
            },
            {
              id: "investigate_alone",
              text: "Conduct your own investigation",
              description: "The cops don't understand the streets like you do. Go it alone.",
              riskLevel: "high",
              type: "aggressive",
              emotionalImpact: { determination: 20, trust: -10 }
            },
            {
              id: "find_woman",
              text: "Focus on finding the mysterious woman",
              description: "She's the key to everything. Track her down before she disappears forever.",
              riskLevel: "medium",
              type: "analytical",
              emotionalImpact: { suspicion: 15, determination: 15 }
            }
          ]
        },
        {
          id: 3,
          title: "The Bird's True Value",
          location: "Sam Spade's Office • Late Night",
          narrative: "The rain hammers against your office windows like bullets on tin. The mysterious woman sits across from you, her cigarette smoke curling through shafts of neon light bleeding in from the street. 'The bird is more valuable than you can imagine,' she whispers, but her eyes hold secrets darker than the San Francisco fog. Miles is dead. Your partner, your friend, gunned down in an alley that reeks of betrayal. The police sirens wail in the distance, growing closer.",
          internalMonologue: "You feel the weight of every choice pressing down like the city's shadows. This moment will define not just the case, but the legend you become. Will you be the detective who trusted too easily, or the one who saw through every lie? The myth of Sam Spade hangs in the balance, waiting for your next move to forge its destiny.",
          cinematicCut: "The camera holds on your weathered hands as they drum against the desk... the sound of destiny keeping time.",
          atmosphere: {
            weather: "Heavy rain batters the windows",
            sounds: ["police sirens", "raindrops on glass", "distant traffic", "her nervous breathing"],
            temperature: "Cold night air seeps through old window frames",
            lighting: "Harsh neon light cuts through venetian blind shadows",
            mood: "Tension crackles like electricity before a storm"
          },
          choices: [
            {
              id: "confront_woman",
              text: "Confront her directly about Miles's death",
              description: "This could force her hand, but she might flee or become hostile.",
              riskLevel: "high",
              type: "aggressive",
              moralWeight: "heavy",
              emotionalImpact: { suspicion: 20, trust: -15, determination: 10, honor: 5 },
              butterflyEffect: {
                shortTerm: "She breaks down and reveals the truth about the falcon",
                longTerm: "Your reputation as an uncompromising detective spreads through the city",
                generationalEcho: "Future detectives will study your direct approach to breaking suspects"
              }
            },
            {
              id: "search_desk",
              text: "Search Miles's desk for clues before the police arrive",
              description: "Gather evidence first, but risk being caught tampering with the scene.",
              riskLevel: "medium",
              type: "analytical",
              moralWeight: "light",
              emotionalImpact: { determination: 15, suspicion: 10, influence: 5 },
              butterflyEffect: {
                shortTerm: "You discover a hidden map revealing the falcon's location",
                longTerm: "Your methodical approach becomes your signature style"
              }
            },
            {
              id: "play_along",
              text: "Play along and see what she reveals",
              description: "Maintain the facade and gather information through patience.",
              riskLevel: "low",
              type: "diplomatic",
              moralWeight: "light",
              emotionalImpact: { trust: 5, confidence: 10, reputation: 8 },
              butterflyEffect: {
                shortTerm: "She leads you deeper into the conspiracy",
                longTerm: "Your patience becomes legendary among informants who trust you"
              }
            },
            {
              id: "protect_her",
              text: "Warn her about the danger she's in",
              description: "Show compassion despite the betrayal - perhaps there's more to her story.",
              riskLevel: "high",
              type: "mythic",
              moralWeight: "legendary",
              emotionalImpact: { honor: 25, trust: 15, reputation: -10, confidence: 5 },
              butterflyEffect: {
                shortTerm: "She becomes a valuable ally instead of an enemy",
                longTerm: "Your compassion changes how the underworld sees private detectives",
                generationalEcho: "Your choice to show mercy becomes a defining moment in detective folklore"
              }
            }
          ]
        }
      ]
    };

    const storyId = this.currentStoryId++;
    this.stories.set(storyId, { ...malteseStory, id: storyId, currentScene: 1 });

    // Create a sample player
    const samplePlayer: InsertPlayer = {
      name: "John Detective",
      initials: "JD",
      currentStoryId: storyId
    };

    const playerId = this.currentPlayerId++;
    this.players.set(playerId, { 
      ...samplePlayer, 
      id: playerId, 
      createdAt: new Date(),
      currentStoryId: samplePlayer.currentStoryId || null 
    });

    // Create sample story progress
    const sampleProgress: InsertStoryProgress = {
      playerId: playerId,
      storyId: storyId,
      currentScene: 3,
      decisions: [
        { sceneId: 1, choiceId: "probe_deeper", timestamp: new Date().toISOString() },
        { sceneId: 2, choiceId: "investigate_alone", timestamp: new Date().toISOString() }
      ],
      emotionalState: {
        suspicion: 75,
        trust: 30,
        determination: 85,
        fear: 20,
        confidence: 65,
        honor: 45,
        influence: 25,
        reputation: 60
      },
      progressPercentage: 67,
      stats: {
        decisions: 12,
        alliances: 3,
        betrayals: 1,
        discoveries: 8,
        legendaryActs: 1,
        generationalImpact: 0
      }
    };

    const progressId = this.currentProgressId++;
    this.storyProgress.set(progressId, { 
      ...sampleProgress, 
      id: progressId, 
      updatedAt: new Date(),
      currentScene: sampleProgress.currentScene,
      progressPercentage: sampleProgress.progressPercentage
    });
  }

  async getMovies(): Promise<Movie[]> {
    return Array.from(this.movies.values());
  }

  async getMovie(id: number): Promise<Movie | undefined> {
    return this.movies.get(id);
  }

  async createMovie(movie: InsertMovie): Promise<Movie> {
    const id = this.currentMovieId++;
    const newMovie: Movie = { ...movie, id };
    this.movies.set(id, newMovie);
    return newMovie;
  }

  async getStory(id: number): Promise<Story | undefined> {
    return this.stories.get(id);
  }

  async getStoriesByMovie(movieId: number): Promise<Story[]> {
    return Array.from(this.stories.values()).filter(story => story.movieId === movieId);
  }

  async createStory(story: InsertStory): Promise<Story> {
    const id = this.currentStoryId++;
    const newStory: Story = { ...story, id };
    this.stories.set(id, newStory);
    return newStory;
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const id = this.currentPlayerId++;
    const newPlayer: Player = { ...player, id, createdAt: new Date() };
    this.players.set(id, newPlayer);
    return newPlayer;
  }

  async updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player> {
    const existing = this.players.get(id);
    if (!existing) {
      throw new Error(`Player with id ${id} not found`);
    }
    const updated = { ...existing, ...updates };
    this.players.set(id, updated);
    return updated;
  }

  async getStoryProgress(playerId: number, storyId: number): Promise<StoryProgress | undefined> {
    return Array.from(this.storyProgress.values())
      .find(progress => progress.playerId === playerId && progress.storyId === storyId);
  }

  async createStoryProgress(progress: InsertStoryProgress): Promise<StoryProgress> {
    const id = this.currentProgressId++;
    const newProgress: StoryProgress = { ...progress, id, updatedAt: new Date() };
    this.storyProgress.set(id, newProgress);
    return newProgress;
  }

  async updateStoryProgress(id: number, updates: Partial<InsertStoryProgress>): Promise<StoryProgress> {
    const existing = this.storyProgress.get(id);
    if (!existing) {
      throw new Error(`Story progress with id ${id} not found`);
    }
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.storyProgress.set(id, updated);
    return updated;
  }

  async getDecisions(storyProgressId: number): Promise<Decision[]> {
    return Array.from(this.decisions.values())
      .filter(decision => decision.storyProgressId === storyProgressId);
  }

  async createDecision(decision: InsertDecision): Promise<Decision> {
    const id = this.currentDecisionId++;
    const newDecision: Decision = { ...decision, id, timestamp: new Date() };
    this.decisions.set(id, newDecision);
    return newDecision;
  }
}

export const storage = new MemStorage();
