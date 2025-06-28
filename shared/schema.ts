import { pgTable, text, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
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
  directorStyle: text("director_style").default("nolan"), // Director visual style for theming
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
  characterIdentity: jsonb("character_identity"), // Character name, origin, background
  identityChosen: jsonb("identity_chosen").default(false), // Whether identity was set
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

// Community Hub Tables

export const communityStories = pgTable("community_stories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  creatorId: integer("creator_id").notNull(), // references players.id
  genre: text("genre").notNull(),
  directorStyle: text("director_style").notNull(),
  storyFormat: text("story_format").notNull(),
  scenes: jsonb("scenes").notNull(), // Array of scene objects
  isPublished: integer("is_published").notNull().default(0), // 0 = draft, 1 = published
  premiereDate: timestamp("premiere_date"),
  viewCount: integer("view_count").notNull().default(0),
  likeCount: integer("like_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const storyPremieres = pgTable("story_premieres", {
  id: serial("id").primaryKey(),
  storyId: integer("story_id").notNull(), // references community_stories.id
  attendeeId: integer("attendee_id").notNull(), // references players.id
  attendedAt: timestamp("attended_at").defaultNow(),
  reaction: text("reaction"), // "loved", "liked", "neutral"
  comment: text("comment"),
});

export const storyLikes = pgTable("story_likes", {
  id: serial("id").primaryKey(),
  storyId: integer("story_id").notNull(),
  playerId: integer("player_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const storyCollaborations = pgTable("story_collaborations", {
  id: serial("id").primaryKey(),
  storyId: integer("story_id").notNull(),
  collaboratorId: integer("collaborator_id").notNull(),
  role: text("role").notNull(), // "co-writer", "editor", "beta-reader"
  invitedAt: timestamp("invited_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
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

export const insertCommunityStorySchema = createInsertSchema(communityStories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStoryPremiereSchema = createInsertSchema(storyPremieres).omit({
  id: true,
  attendedAt: true,
});

export const insertStoryLikeSchema = createInsertSchema(storyLikes).omit({
  id: true,
  createdAt: true,
});

export const insertStoryCollaborationSchema = createInsertSchema(storyCollaborations).omit({
  id: true,
  invitedAt: true,
});

export type Movie = typeof movies.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type Player = typeof players.$inferSelect;
export type StoryProgress = typeof storyProgress.$inferSelect;
export type Decision = typeof decisions.$inferSelect;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type CommunityStory = typeof communityStories.$inferSelect;
export type StoryPremiere = typeof storyPremieres.$inferSelect;
export type StoryLike = typeof storyLikes.$inferSelect;
export type StoryCollaboration = typeof storyCollaborations.$inferSelect;

export type InsertMovie = z.infer<typeof insertMovieSchema>;
export type InsertStory = z.infer<typeof insertStorySchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertStoryProgress = z.infer<typeof insertStoryProgressSchema>;
export type InsertDecision = z.infer<typeof insertDecisionSchema>;
export type InsertCreditTransaction = z.infer<typeof insertCreditTransactionSchema>;
export type InsertCommunityStory = z.infer<typeof insertCommunityStorySchema>;
export type InsertStoryPremiere = z.infer<typeof insertStoryPremiereSchema>;
export type InsertStoryLike = z.infer<typeof insertStoryLikeSchema>;
export type InsertStoryCollaboration = z.infer<typeof insertStoryCollaborationSchema>;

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

export interface CharacterIdentity {
  name: string;
  origin: string;
  background: string;
  motivation: string;
  personalityTrait: string;
  type: "analytical" | "diplomatic" | "aggressive" | "sacrificial" | "balanced";
  description: string;
  traits: string[];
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
