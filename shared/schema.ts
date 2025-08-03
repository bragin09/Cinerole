import { pgTable, text, varchar, serial, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const movies = pgTable("movies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  genre: text("genre").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  year: integer("year").notNull(),
});

export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  movieId: integer("movie_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  currentScene: integer("current_scene").notNull().default(1),
  scenes: jsonb("scenes").notNull(), // Array of scene objects
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  currentStoryId: integer("current_story_id"),
  email: text("email"),
  credits: integer("credits").default(100),
  totalCreditsEarned: integer("total_credits_earned").default(100),
  totalCreditsSpent: integer("total_credits_spent").default(0),
  lastCreditRefresh: timestamp("last_credit_refresh").defaultNow(),
  subscriptionTier: text("subscription_tier").notNull().default("explorer"), // explorer (free), creator, legend
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status").default("inactive"), // active, canceled, past_due, etc.
  subscriptionEndDate: timestamp("subscription_end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const storyProgress = pgTable("story_progress", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  storyId: integer("story_id").notNull(),
  currentScene: integer("current_scene").notNull().default(1),
  decisions: jsonb("decisions").notNull(), // Array of decision objects
  emotionalState: jsonb("emotional_state").notNull(), // Object with emotion values
  progressPercentage: integer("progress_percentage").notNull().default(0),
  stats: jsonb("stats").notNull(), // Object with decision counts, alliances, etc
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const decisions = pgTable("decisions", {
  id: serial("id").primaryKey(),
  storyProgressId: integer("story_progress_id").notNull(),
  sceneId: integer("scene_id").notNull(),
  choiceId: text("choice_id").notNull(),
  choiceText: text("choice_text").notNull(),
  emotionalImpact: jsonb("emotional_impact").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const creditTransactions = pgTable("credit_transactions", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  amount: integer("amount").notNull(), // positive for earned, negative for spent
  type: text("type").notNull(), // "monthly_refresh", "daily_login", "premium_movie", "custom_choice", "purchase", etc.
  description: text("description").notNull(),
  movieId: integer("movie_id"), // if transaction is related to a specific movie
  timestamp: timestamp("timestamp").defaultNow(),
});

// Admin users table for authentication
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  isActive: integer("is_active").default(1),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Comic generation table for storing generated comics
export const generatedComics = pgTable("generated_comics", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  storyProgressId: integer("story_progress_id").notNull(),
  title: text("title").notNull(),
  visualStyle: text("visual_style").notNull(),
  comicScript: jsonb("comic_script").notNull(), // Full comic data
  markdownContent: text("markdown_content").notNull(),
  status: text("status").notNull().default("generated"), // generated, downloaded, printed
  createdAt: timestamp("created_at").defaultNow(),
});

// Soundtrack tables for Suno AI integration
export const soundtracks = pgTable("soundtracks", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  sceneId: text("scene_id").notNull(),
  storyId: integer("story_id").notNull(),
  sunoId: text("suno_id").notNull(), // Suno API track ID
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  audioUrl: text("audio_url"),
  status: text("status").notNull().default("generating"), // generating, completed, failed
  duration: integer("duration"), // in seconds
  tags: jsonb("tags"), // mood tags, style tags
  creditsUsed: integer("credits_used").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const soundtrackCollections = pgTable("soundtrack_collections", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  storyProgressId: integer("story_progress_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  soundtrackIds: jsonb("soundtrack_ids").notNull(), // Array of soundtrack IDs
  zipUrl: text("zip_url"), // Download URL for collection
  status: text("status").notNull().default("pending"), // pending, ready, expired
  creditsUsed: integer("credits_used").notNull().default(3),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // ZIP download expiry
});

export const insertMovieSchema = createInsertSchema(movies).omit({
  id: true,
});

export const insertStorySchema = createInsertSchema(stories).omit({
  id: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
});

export const insertStoryProgressSchema = createInsertSchema(storyProgress).omit({
  id: true,
  updatedAt: true,
});

export const insertDecisionSchema = createInsertSchema(decisions).omit({
  id: true,
  timestamp: true,
});

export const insertCreditTransactionSchema = createInsertSchema(creditTransactions).omit({
  id: true,
  timestamp: true,
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
});

export const insertGeneratedComicSchema = createInsertSchema(generatedComics).omit({
  id: true,
  createdAt: true,
});

export const insertSoundtrackSchema = createInsertSchema(soundtracks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertSoundtrackCollectionSchema = createInsertSchema(soundtrackCollections).omit({
  id: true,
  createdAt: true,
  expiresAt: true,
});

export type InsertGeneratedComic = z.infer<typeof insertGeneratedComicSchema>;
export type InsertSoundtrack = z.infer<typeof insertSoundtrackSchema>;
export type InsertSoundtrackCollection = z.infer<typeof insertSoundtrackCollectionSchema>;

export type Movie = typeof movies.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type Player = typeof players.$inferSelect;
export type StoryProgress = typeof storyProgress.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type Decision = typeof decisions.$inferSelect;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type GeneratedComic = typeof generatedComics.$inferSelect;
export type Soundtrack = typeof soundtracks.$inferSelect;
export type SoundtrackCollection = typeof soundtrackCollections.$inferSelect;

export type InsertMovie = z.infer<typeof insertMovieSchema>;
export type InsertStory = z.infer<typeof insertStorySchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertStoryProgress = z.infer<typeof insertStoryProgressSchema>;
export type InsertDecision = z.infer<typeof insertDecisionSchema>;
export type InsertCreditTransaction = z.infer<typeof insertCreditTransactionSchema>;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

// Enhanced narrative engine types
export interface Scene {
  id: number;
  title: string;
  location: string;
  narrative: string;
  choices: Choice[];
  cinematography?: CinematographyStyle;
  atmosphere?: AtmosphereData;
  internalMonologue?: string;
  cinematicCut?: string;
  interactivePrompts?: string[];
}

export interface Choice {
  id: string;
  text: string;
  description: string;
  riskLevel: "low" | "medium" | "high";
  type: "analytical" | "diplomatic" | "aggressive" | "passive" | "mythic" | "sacrificial";
  characterEngagement?: string;
  emotionalImpact: {
    suspicion?: number;
    trust?: number;
    determination?: number;
    fear?: number;
    confidence?: number;
    honor?: number;
    influence?: number;
    reputation?: number;
  };
  butterflyEffect?: ButterflyEffect;
  moralWeight?: "light" | "heavy" | "legendary";
}

export interface EmotionalState {
  suspicion: number;
  trust: number;
  determination: number;
  fear: number;
  confidence: number;
  honor: number;
  influence: number;
  reputation: number;
}

export interface PlayerStats {
  decisions: number;
  alliances: number;
  betrayals: number;
  discoveries: number;
  legendaryActs: number;
  generationalImpact: number;
}

export interface DirectorStyle {
  id: string;
  name: string;
  description: string;
  cinematography: CinematographyStyle;
  pacing: "slow-burn" | "explosive" | "contemplative" | "relentless";
  themes: string[];
}

export interface CinematographyStyle {
  lighting: string;
  framing: string;
  pace: string;
  subtext: string;
  colorPalette?: string[];
  cameraMovement?: "static" | "fluid" | "handheld" | "sweeping";
  visualMetaphors?: string[];
}

export interface AtmosphereData {
  weather: string;
  sounds: string[];
  temperature: string;
  lighting: string;
  mood: string;
}

export interface ButterflyEffect {
  shortTerm: string;
  longTerm: string;
  generationalEcho?: string;
}

export interface PlayerArchetype {
  id: string;
  name: "Martyr" | "Tyrant" | "Ghost" | "Redeemer" | "Prophet" | "Destroyer" | "Builder";
  description: string;
  traits: string[];
  progressPercent: number;
}

export interface EchoLedger {
  choices: EchoEntry[];
  betrayals: EchoEntry[];
  regrets: EchoEntry[];
  redemptions: EchoEntry[];
}

export interface EchoEntry {
  id: string;
  type: "choice" | "betrayal" | "regret" | "redemption";
  description: string;
  sceneId: number;
  timestamp: Date;
  emotionalWeight: number;
  resolved: boolean;
}

export interface LivingWorldMap {
  territories: Territory[];
  relationships: NPCRelationship[];
  powerDynamics: PowerStructure[];
}

export interface Territory {
  id: string;
  name: string;
  status: "controlled" | "contested" | "lost" | "legendary";
  influence: number;
  reputation: "feared" | "loved" | "respected" | "forgotten";
}

export interface NPCRelationship {
  npcId: string;
  name: string;
  relationship: "ally" | "enemy" | "neutral" | "complex";
  loyalty: number;
  fear: number;
  admiration: number;
  history: string[];
}

export interface PowerStructure {
  faction: string;
  playerInfluence: number;
  tension: number;
  nextEvent?: string;
}
