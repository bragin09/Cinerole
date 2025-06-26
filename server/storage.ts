import { 
  movies, stories, players, storyProgress, decisions,
  type Movie, type Story, type Player, type StoryProgress, type Decision,
  type InsertMovie, type InsertStory, type InsertPlayer, 
  type InsertStoryProgress, type InsertDecision,
  type Scene, type Choice, type EmotionalState, type PlayerStats
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Movie operations
  getMovies(): Promise<Movie[]>;
  getMovie(id: number): Promise<Movie | undefined>;
  createMovie(movie: InsertMovie): Promise<Movie>;

  // Story operations
  getStory(id: number): Promise<Story | undefined>;
  getStoriesByMovie(movieId: number): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  updateStory(id: number, updates: Partial<InsertStory>): Promise<Story>;

  // Player operations
  getPlayer(id: number): Promise<Player | undefined>;
  getPlayerByEmail(email: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player>;
  updatePlayerSubscription(id: number, subscriptionData: {
    subscriptionTier: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    subscriptionEndDate?: Date;
  }): Promise<Player>;

  // Story progress operations
  getStoryProgress(playerId: number, storyId: number): Promise<StoryProgress | undefined>;
  createStoryProgress(progress: InsertStoryProgress): Promise<StoryProgress>;
  updateStoryProgress(id: number, updates: Partial<InsertStoryProgress>): Promise<StoryProgress>;

  // Decision operations
  getDecisions(storyProgressId: number): Promise<Decision[]>;
  createDecision(decision: InsertDecision): Promise<Decision>;
}

export class DatabaseStorage implements IStorage {
  async getMovies(): Promise<Movie[]> {
    return await db.select().from(movies);
  }

  async getMovie(id: number): Promise<Movie | undefined> {
    const [movie] = await db.select().from(movies).where(eq(movies.id, id));
    return movie || undefined;
  }

  async createMovie(movie: InsertMovie): Promise<Movie> {
    const [newMovie] = await db.insert(movies).values(movie).returning();
    return newMovie;
  }

  async getStory(id: number): Promise<Story | undefined> {
    const [story] = await db.select().from(stories).where(eq(stories.id, id));
    return story || undefined;
  }

  async getStoriesByMovie(movieId: number): Promise<Story[]> {
    return await db.select().from(stories).where(eq(stories.movieId, movieId));
  }

  async createStory(story: InsertStory): Promise<Story> {
    const [newStory] = await db.insert(stories).values(story).returning();
    return newStory;
  }

  async updateStory(id: number, updates: Partial<InsertStory>): Promise<Story> {
    const [updatedStory] = await db
      .update(stories)
      .set(updates)
      .where(eq(stories.id, id))
      .returning();
    return updatedStory;
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player || undefined;
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [newPlayer] = await db.insert(players).values(player).returning();
    return newPlayer;
  }

  async updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player> {
    const [updatedPlayer] = await db
      .update(players)
      .set(updates)
      .where(eq(players.id, id))
      .returning();
    return updatedPlayer;
  }

  async getPlayerByEmail(email: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.email, email));
    return player || undefined;
  }

  async updatePlayerSubscription(id: number, subscriptionData: {
    subscriptionTier: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    subscriptionEndDate?: Date;
  }): Promise<Player> {
    const [updatedPlayer] = await db
      .update(players)
      .set(subscriptionData)
      .where(eq(players.id, id))
      .returning();
    return updatedPlayer;
  }

  async getStoryProgress(playerId: number, storyId: number): Promise<StoryProgress | undefined> {
    const [progress] = await db
      .select()
      .from(storyProgress)
      .where(and(eq(storyProgress.playerId, playerId), eq(storyProgress.storyId, storyId)));
    return progress || undefined;
  }

  async createStoryProgress(progress: InsertStoryProgress): Promise<StoryProgress> {
    const [newProgress] = await db.insert(storyProgress).values(progress).returning();
    return newProgress;
  }

  async updateStoryProgress(id: number, updates: Partial<InsertStoryProgress>): Promise<StoryProgress> {
    const [updatedProgress] = await db
      .update(storyProgress)
      .set(updates)
      .where(eq(storyProgress.id, id))
      .returning();
    return updatedProgress;
  }

  async getDecisions(storyProgressId: number): Promise<Decision[]> {
    return await db.select().from(decisions).where(eq(decisions.storyProgressId, storyProgressId));
  }

  async createDecision(decision: InsertDecision): Promise<Decision> {
    const [newDecision] = await db.insert(decisions).values(decision).returning();
    return newDecision;
  }
}

export const storage = new DatabaseStorage();