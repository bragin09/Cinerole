import { 
  movies, stories, players, storyProgress, decisions, creditTransactions, adminUsers, generatedComics,
  soundtracks, soundtrackCollections,
  type Movie, type Story, type Player, type StoryProgress, type Decision, type CreditTransaction, type AdminUser, type GeneratedComic,
  type Soundtrack, type SoundtrackCollection,
  type InsertMovie, type InsertStory, type InsertPlayer, 
  type InsertStoryProgress, type InsertDecision, type InsertCreditTransaction, type InsertAdminUser, type InsertGeneratedComic,
  type InsertSoundtrack, type InsertSoundtrackCollection,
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

  // Credit operations
  getPlayerCredits(playerId: number): Promise<number>;
  updatePlayerCredits(playerId: number, credits: number): Promise<Player>;
  spendCredits(playerId: number, amount: number, type: string, description: string, movieId?: number): Promise<boolean>;
  addCredits(playerId: number, amount: number, type: string, description: string): Promise<boolean>;
  getCreditTransactions(playerId: number): Promise<CreditTransaction[]>;
  createCreditTransaction(transaction: InsertCreditTransaction): Promise<CreditTransaction>;

  // Admin authentication operations
  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  createAdmin(admin: InsertAdminUser): Promise<AdminUser>;
  updateAdminLastLogin(id: number): Promise<AdminUser>;

  // Comic generation operations
  createGeneratedComic(comic: InsertGeneratedComic): Promise<GeneratedComic>;
  getGeneratedComic(id: number): Promise<GeneratedComic | undefined>;
  getComicsByPlayer(playerId: number): Promise<GeneratedComic[]>;
  updateGeneratedComic(id: number, updates: { status?: string }): Promise<GeneratedComic>;

  // Soundtrack operations
  createSoundtrack(soundtrack: InsertSoundtrack): Promise<Soundtrack>;
  getSoundtrack(id: number): Promise<Soundtrack | undefined>;
  getSoundtracksByPlayer(playerId: number): Promise<Soundtrack[]>;
  getSoundtrackByScene(playerId: number, sceneId: string): Promise<Soundtrack | null>;
  updateSoundtrack(id: number, updates: Partial<InsertSoundtrack & { completedAt?: Date }>): Promise<Soundtrack>;

  // Soundtrack collection operations
  createSoundtrackCollection(collection: InsertSoundtrackCollection): Promise<SoundtrackCollection>;
  getSoundtrackCollection(id: number): Promise<SoundtrackCollection | undefined>;
  updateSoundtrackCollection(id: number, updates: Partial<InsertSoundtrackCollection & { expiresAt?: Date }>): Promise<SoundtrackCollection>;

  // Additional utility methods
  getStoryProgressByPlayerId(playerId: number): Promise<StoryProgress[]>;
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

  // Credit operations
  async getPlayerCredits(playerId: number): Promise<number> {
    const [player] = await db.select().from(players).where(eq(players.id, playerId));
    return player?.credits || 0;
  }

  async updatePlayerCredits(playerId: number, creditChange: number): Promise<Player> {
    // Get current credits first
    const currentCredits = await this.getPlayerCredits(playerId);
    const newCredits = Math.max(0, currentCredits + creditChange); // Prevent negative credits
    
    const [updatedPlayer] = await db
      .update(players)
      .set({ credits: newCredits })
      .where(eq(players.id, playerId))
      .returning();
    return updatedPlayer;
  }

  async spendCredits(playerId: number, amount: number, type: string, description: string, movieId?: number): Promise<boolean> {
    const currentCredits = await this.getPlayerCredits(playerId);
    
    if (currentCredits < amount) {
      return false; // Insufficient credits
    }

    // Update player credits
    await this.updatePlayerCredits(playerId, currentCredits - amount);
    
    // Record transaction
    await this.createCreditTransaction({
      playerId,
      amount: -amount,
      type,
      description,
      movieId
    });

    // Update total spent
    await db
      .update(players)
      .set({ 
        totalCreditsSpent: (currentCredits - amount) 
      })
      .where(eq(players.id, playerId));

    return true;
  }

  async addCredits(playerId: number, amount: number, type: string, description: string): Promise<boolean> {
    const currentCredits = await this.getPlayerCredits(playerId);
    
    // Update player credits
    await this.updatePlayerCredits(playerId, currentCredits + amount);
    
    // Record transaction
    await this.createCreditTransaction({
      playerId,
      amount,
      type,
      description
    });

    // Update total earned
    const [player] = await db.select().from(players).where(eq(players.id, playerId));
    await db
      .update(players)
      .set({ 
        totalCreditsEarned: (player?.totalCreditsEarned || 0) + amount 
      })
      .where(eq(players.id, playerId));

    return true;
  }

  async getCreditTransactions(playerId: number): Promise<CreditTransaction[]> {
    return db.select().from(creditTransactions).where(eq(creditTransactions.playerId, playerId));
  }

  async createCreditTransaction(transaction: InsertCreditTransaction): Promise<CreditTransaction> {
    const [newTransaction] = await db
      .insert(creditTransactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  // Admin authentication operations
  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async createAdmin(admin: InsertAdminUser): Promise<AdminUser> {
    const [newAdmin] = await db
      .insert(adminUsers)
      .values(admin)
      .returning();
    return newAdmin;
  }

  async updateAdminLastLogin(id: number): Promise<AdminUser> {
    const [updatedAdmin] = await db
      .update(adminUsers)
      .set({ lastLogin: new Date(), updatedAt: new Date() })
      .where(eq(adminUsers.id, id))
      .returning();
    return updatedAdmin;
  }

  // Comic generation operations
  async createGeneratedComic(comic: InsertGeneratedComic): Promise<GeneratedComic> {
    const [newComic] = await db
      .insert(generatedComics)
      .values(comic)
      .returning();
    return newComic;
  }

  async getGeneratedComic(id: number): Promise<GeneratedComic | undefined> {
    const [comic] = await db
      .select()
      .from(generatedComics)
      .where(eq(generatedComics.id, id));
    return comic;
  }

  async getComicsByPlayer(playerId: number): Promise<GeneratedComic[]> {
    return db
      .select()
      .from(generatedComics)
      .where(eq(generatedComics.playerId, playerId));
  }

  async updateGeneratedComic(id: number, updates: { status?: string }): Promise<GeneratedComic> {
    const [updatedComic] = await db
      .update(generatedComics)
      .set(updates)
      .where(eq(generatedComics.id, id))
      .returning();
    return updatedComic;
  }

  async getStoryProgressByPlayerId(playerId: number): Promise<StoryProgress[]> {
    return db
      .select()
      .from(storyProgress)
      .where(eq(storyProgress.playerId, playerId));
  }

  // Soundtrack operations
  async createSoundtrack(soundtrack: InsertSoundtrack): Promise<Soundtrack> {
    const [newSoundtrack] = await db
      .insert(soundtracks)
      .values(soundtrack)
      .returning();
    return newSoundtrack;
  }

  async getSoundtrack(id: number): Promise<Soundtrack | undefined> {
    const [soundtrack] = await db
      .select()
      .from(soundtracks)
      .where(eq(soundtracks.id, id));
    return soundtrack;
  }

  async getSoundtracksByPlayer(playerId: number): Promise<Soundtrack[]> {
    return db
      .select()
      .from(soundtracks)
      .where(eq(soundtracks.playerId, playerId));
  }

  async getSoundtrackByScene(playerId: number, sceneId: string): Promise<Soundtrack | null> {
    const [soundtrack] = await db
      .select()
      .from(soundtracks)
      .where(and(eq(soundtracks.playerId, playerId), eq(soundtracks.sceneId, sceneId)));
    return soundtrack || null;
  }

  async updateSoundtrack(id: number, updates: Partial<InsertSoundtrack & { completedAt?: Date }>): Promise<Soundtrack> {
    const [updatedSoundtrack] = await db
      .update(soundtracks)
      .set(updates)
      .where(eq(soundtracks.id, id))
      .returning();
    return updatedSoundtrack;
  }

  // Soundtrack collection operations
  async createSoundtrackCollection(collection: InsertSoundtrackCollection): Promise<SoundtrackCollection> {
    const [newCollection] = await db
      .insert(soundtrackCollections)
      .values(collection)
      .returning();
    return newCollection;
  }

  async getSoundtrackCollection(id: number): Promise<SoundtrackCollection | undefined> {
    const [collection] = await db
      .select()
      .from(soundtrackCollections)
      .where(eq(soundtrackCollections.id, id));
    return collection;
  }

  async updateSoundtrackCollection(id: number, updates: Partial<InsertSoundtrackCollection & { expiresAt?: Date }>): Promise<SoundtrackCollection> {
    const [updatedCollection] = await db
      .update(soundtrackCollections)
      .set(updates)
      .where(eq(soundtrackCollections.id, id))
      .returning();
    return updatedCollection;
  }
}

export const storage = new DatabaseStorage();