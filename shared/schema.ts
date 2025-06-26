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
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  currentStoryId: integer("current_story_id"),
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

export type Movie = typeof movies.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type Player = typeof players.$inferSelect;
export type StoryProgress = typeof storyProgress.$inferSelect;
export type Decision = typeof decisions.$inferSelect;

export type InsertMovie = z.infer<typeof insertMovieSchema>;
export type InsertStory = z.infer<typeof insertStorySchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertStoryProgress = z.infer<typeof insertStoryProgressSchema>;
export type InsertDecision = z.infer<typeof insertDecisionSchema>;

// Additional types for frontend use
export interface Scene {
  id: number;
  title: string;
  location: string;
  narrative: string;
  choices: Choice[];
}

export interface Choice {
  id: string;
  text: string;
  description: string;
  riskLevel: "low" | "medium" | "high";
  type: "analytical" | "diplomatic" | "aggressive" | "passive";
  emotionalImpact: {
    suspicion?: number;
    trust?: number;
    determination?: number;
    fear?: number;
    confidence?: number;
  };
}

export interface EmotionalState {
  suspicion: number;
  trust: number;
  determination: number;
  fear: number;
  confidence: number;
}

export interface PlayerStats {
  decisions: number;
  alliances: number;
  betrayals: number;
  discoveries: number;
}
