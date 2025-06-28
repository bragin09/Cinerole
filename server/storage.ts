import { 
  movies, stories, players, storyProgress, decisions, creditTransactions,
  communityStories, storyPremieres, storyLikes, storyCollaborations,
  type Movie, type Story, type Player, type StoryProgress, type Decision, type CreditTransaction,
  type CommunityStory, type StoryPremiere, type StoryLike, type StoryCollaboration,
  type InsertMovie, type InsertStory, type InsertPlayer, 
  type InsertStoryProgress, type InsertDecision, type InsertCreditTransaction,
  type InsertCommunityStory, type InsertStoryPremiere, type InsertStoryLike, type InsertStoryCollaboration,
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
  getPlayers(): Promise<Player[]>;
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
  getPlayerAllProgress(playerId: number): Promise<StoryProgress[]>;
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

  // Community Story operations
  getCommunityStories(): Promise<CommunityStory[]>;
  getCommunityStory(id: number): Promise<CommunityStory | undefined>;
  getStoriesByCreator(creatorId: number): Promise<CommunityStory[]>;
  createCommunityStory(story: InsertCommunityStory): Promise<CommunityStory>;
  updateCommunityStory(id: number, updates: Partial<InsertCommunityStory>): Promise<CommunityStory>;
  publishCommunityStory(id: number, premiereDate?: Date): Promise<CommunityStory>;
  incrementStoryViews(id: number): Promise<void>;

  // Story Interaction operations
  likeStory(storyId: number, playerId: number): Promise<StoryLike>;
  unlikeStory(storyId: number, playerId: number): Promise<void>;
  getStoryLikes(storyId: number): Promise<StoryLike[]>;
  attendPremiere(premiere: InsertStoryPremiere): Promise<StoryPremiere>;
  getPremiereAttendees(storyId: number): Promise<StoryPremiere[]>;
  
  // Collaboration operations
  inviteCollaborator(collaboration: InsertStoryCollaboration): Promise<StoryCollaboration>;
  acceptCollaboration(collaborationId: number): Promise<StoryCollaboration>;
  getStoryCollaborators(storyId: number): Promise<StoryCollaboration[]>;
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

  async getPlayers(): Promise<Player[]> {
    return await db.select().from(players);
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

  async getPlayerAllProgress(playerId: number): Promise<StoryProgress[]> {
    return await db
      .select()
      .from(storyProgress)
      .where(eq(storyProgress.playerId, playerId));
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

  async updatePlayerCredits(playerId: number, credits: number): Promise<Player> {
    const [updatedPlayer] = await db
      .update(players)
      .set({ credits })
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

  // Community Story operations
  async getCommunityStories(): Promise<CommunityStory[]> {
    return db.select().from(communityStories).where(eq(communityStories.isPublished, 1));
  }

  async getCommunityStory(id: number): Promise<CommunityStory | undefined> {
    const [story] = await db.select().from(communityStories).where(eq(communityStories.id, id));
    return story;
  }

  async getStoriesByCreator(creatorId: number): Promise<CommunityStory[]> {
    return db.select().from(communityStories).where(eq(communityStories.creatorId, creatorId));
  }

  async createCommunityStory(story: InsertCommunityStory): Promise<CommunityStory> {
    const [newStory] = await db
      .insert(communityStories)
      .values(story)
      .returning();
    return newStory;
  }

  async updateCommunityStory(id: number, updates: Partial<InsertCommunityStory>): Promise<CommunityStory> {
    const [updatedStory] = await db
      .update(communityStories)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(communityStories.id, id))
      .returning();
    return updatedStory;
  }

  async publishCommunityStory(id: number, premiereDate?: Date): Promise<CommunityStory> {
    const [publishedStory] = await db
      .update(communityStories)
      .set({ 
        isPublished: 1, 
        premiereDate: premiereDate || new Date(),
        updatedAt: new Date() 
      })
      .where(eq(communityStories.id, id))
      .returning();
    return publishedStory;
  }

  async incrementStoryViews(id: number): Promise<void> {
    await db
      .update(communityStories)
      .set({ 
        viewCount: db.raw('view_count + 1')
      })
      .where(eq(communityStories.id, id));
  }

  // Story Interaction operations
  async likeStory(storyId: number, playerId: number): Promise<StoryLike> {
    const [like] = await db
      .insert(storyLikes)
      .values({ storyId, playerId })
      .returning();
    
    // Increment like count
    await db
      .update(communityStories)
      .set({ likeCount: db.raw('like_count + 1') })
      .where(eq(communityStories.id, storyId));
    
    return like;
  }

  async unlikeStory(storyId: number, playerId: number): Promise<void> {
    await db
      .delete(storyLikes)
      .where(and(eq(storyLikes.storyId, storyId), eq(storyLikes.playerId, playerId)));
    
    // Decrement like count
    await db
      .update(communityStories)
      .set({ likeCount: db.raw('like_count - 1') })
      .where(eq(communityStories.id, storyId));
  }

  async getStoryLikes(storyId: number): Promise<StoryLike[]> {
    return db.select().from(storyLikes).where(eq(storyLikes.storyId, storyId));
  }

  async attendPremiere(premiere: InsertStoryPremiere): Promise<StoryPremiere> {
    const [attendance] = await db
      .insert(storyPremieres)
      .values(premiere)
      .returning();
    return attendance;
  }

  async getPremiereAttendees(storyId: number): Promise<StoryPremiere[]> {
    return db.select().from(storyPremieres).where(eq(storyPremieres.storyId, storyId));
  }
  
  // Collaboration operations
  async inviteCollaborator(collaboration: InsertStoryCollaboration): Promise<StoryCollaboration> {
    const [invite] = await db
      .insert(storyCollaborations)
      .values(collaboration)
      .returning();
    return invite;
  }

  async acceptCollaboration(collaborationId: number): Promise<StoryCollaboration> {
    const [accepted] = await db
      .update(storyCollaborations)
      .set({ acceptedAt: new Date() })
      .where(eq(storyCollaborations.id, collaborationId))
      .returning();
    return accepted;
  }

  async getStoryCollaborators(storyId: number): Promise<StoryCollaboration[]> {
    return db.select().from(storyCollaborations).where(eq(storyCollaborations.storyId, storyId));
  }
}

export const storage = new DatabaseStorage();