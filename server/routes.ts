import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPlayerSchema, 
  insertStoryProgressSchema, 
  insertDecisionSchema,
  type EmotionalState 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Movies API
  app.get("/api/movies", async (req, res) => {
    try {
      const movies = await storage.getMovies();
      res.json(movies);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch movies" });
    }
  });

  app.post("/api/movies/custom", async (req, res) => {
    try {
      const { title } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Movie title is required" });
      }

      // Generate custom movie based on user input
      const customMovie = {
        title: title.trim(),
        genre: "Custom/Interactive",
        description: `An immersive interactive experience based on "${title}". Navigate complex choices, emotional consequences, and forge your own legend in this AI-generated narrative adventure.`,
        year: new Date().getFullYear(),
        imageUrl: `https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop&auto=format&q=80`
      };

      const movie = await storage.createMovie(customMovie);
      
      // Create a dynamic story for the custom movie
      const customStory = {
        title: `The ${title} Experience`,
        movieId: movie.id,
        description: `Step into the world of "${title}" and make choices that will define your legend. Every decision ripples through time, shaping not just your story but the very fabric of this cinematic universe.`,
        currentScene: 1,
        scenes: JSON.stringify([
          {
            id: 1,
            title: "The Opening",
            location: "Your Journey Begins",
            narrative: `You find yourself at the heart of "${title}". The world around you pulses with possibility and danger. This is your moment to step into legend. What drives you forward?`,
            choices: [
              {
                id: "seek_truth",
                text: "Seek the ultimate truth",
                description: "Pursue knowledge and understanding above all else",
                riskLevel: "medium",
                type: "analytical",
                emotionalImpact: { determination: 15, confidence: 10, suspicion: 5 },
                butterflyEffect: {
                  shortTerm: "Your quest for truth opens unexpected doors",
                  longTerm: "Your pursuit of knowledge shapes the destiny of others",
                  generationalEcho: "Future seekers will follow the path you forge"
                },
                moralWeight: "heavy"
              },
              {
                id: "protect_others",
                text: "Protect those who cannot protect themselves",
                description: "Use your power to shield the innocent from harm",
                riskLevel: "high",
                type: "sacrificial",
                emotionalImpact: { honor: 20, determination: 10, fear: 5 },
                butterflyEffect: {
                  shortTerm: "Your protection inspires others to be brave",
                  longTerm: "A legacy of heroism spreads through the land",
                  generationalEcho: "Your name becomes synonymous with justice"
                },
                moralWeight: "legendary"
              },
              {
                id: "claim_power",
                text: "Claim the power that is rightfully yours",
                description: "Seize control and reshape the world according to your vision",
                riskLevel: "high",
                type: "aggressive",
                emotionalImpact: { confidence: 20, influence: 15, reputation: 10 },
                butterflyEffect: {
                  shortTerm: "Your bold move shifts the balance of power",
                  longTerm: "The world bends to your will, for better or worse",
                  generationalEcho: "Your empire echoes through the ages"
                },
                moralWeight: "heavy"
              },
              {
                id: "find_balance",
                text: "Seek harmony between opposing forces",
                description: "Find the middle path that brings peace to all",
                riskLevel: "medium",
                type: "diplomatic",
                emotionalImpact: { trust: 15, honor: 10, influence: 8 },
                butterflyEffect: {
                  shortTerm: "Your wisdom calms the storm around you",
                  longTerm: "A new age of understanding begins",
                  generationalEcho: "Peace becomes your eternal legacy"
                },
                moralWeight: "legendary"
              }
            ],
            atmosphere: {
              weather: "dynamic and changing",
              sounds: ["whispers of destiny", "heartbeat of adventure"],
              temperature: "charged with possibility",
              lighting: "golden hour of legend",
              mood: "electric anticipation"
            },
            internalMonologue: "The voice of myth whispers: 'Every legend begins with a single choice. What story will you write?'",
            cinematicCut: "The camera pulls back as you step forward into your destiny..."
          }
        ])
      };

      await storage.createStory(customStory);
      res.status(201).json(movie);
    } catch (error) {
      console.error("Error creating custom movie:", error);
      res.status(500).json({ error: "Failed to create custom movie" });
    }
  });

  app.get("/api/movies/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const movie = await storage.getMovie(id);
      if (!movie) {
        return res.status(404).json({ message: "Movie not found" });
      }
      res.json(movie);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch movie" });
    }
  });

  // Stories API
  app.get("/api/stories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      res.json(story);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch story" });
    }
  });

  app.get("/api/movies/:movieId/stories", async (req, res) => {
    try {
      const movieId = parseInt(req.params.movieId);
      const stories = await storage.getStoriesByMovie(movieId);
      res.json(stories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stories" });
    }
  });

  // Players API
  app.post("/api/players", async (req, res) => {
    try {
      const validated = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(validated);
      res.status(201).json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.get("/api/players/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const player = await storage.getPlayer(id);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      res.json(player);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch player" });
    }
  });

  // Story Progress API
  app.get("/api/players/:playerId/stories/:storyId/progress", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const storyId = parseInt(req.params.storyId);
      const progress = await storage.getStoryProgress(playerId, storyId);
      if (!progress) {
        return res.status(404).json({ message: "Story progress not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch story progress" });
    }
  });

  app.post("/api/players/:playerId/stories/:storyId/progress", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const storyId = parseInt(req.params.storyId);
      
      const progressData = {
        ...req.body,
        playerId,
        storyId
      };
      
      const validated = insertStoryProgressSchema.parse(progressData);
      const progress = await storage.createStoryProgress(validated);
      res.status(201).json(progress);
    } catch (error) {
      res.status(400).json({ message: "Invalid progress data" });
    }
  });

  app.put("/api/progress/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const progress = await storage.updateStoryProgress(id, updates);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  // Decisions API
  app.post("/api/stories/:storyId/decisions", async (req, res) => {
    try {
      const storyId = parseInt(req.params.storyId);
      
      // Find the player's story progress
      const playerId = req.body.playerId || 1; // Default to player 1 for now
      const progress = await storage.getStoryProgress(playerId, storyId);
      
      if (!progress) {
        return res.status(404).json({ message: "Story progress not found" });
      }

      const decisionData = {
        storyProgressId: progress.id,
        sceneId: req.body.sceneId,
        choiceId: req.body.choiceId,
        choiceText: req.body.choiceText,
        emotionalImpact: req.body.emotionalImpact
      };

      const validated = insertDecisionSchema.parse(decisionData);
      const decision = await storage.createDecision(validated);

      // Update emotional state and progress
      const currentEmotions = progress.emotionalState as EmotionalState;
      const impact = req.body.emotionalImpact;
      
      const updatedEmotions = {
        suspicion: Math.max(0, Math.min(100, currentEmotions.suspicion + (impact.suspicion || 0))),
        trust: Math.max(0, Math.min(100, currentEmotions.trust + (impact.trust || 0))),
        determination: Math.max(0, Math.min(100, currentEmotions.determination + (impact.determination || 0))),
        fear: Math.max(0, Math.min(100, currentEmotions.fear + (impact.fear || 0))),
        confidence: Math.max(0, Math.min(100, currentEmotions.confidence + (impact.confidence || 0)))
      };

      const updatedStats = progress.stats as any;
      updatedStats.decisions += 1;

      await storage.updateStoryProgress(progress.id, {
        emotionalState: updatedEmotions,
        stats: updatedStats,
        currentScene: req.body.nextScene || progress.currentScene
      });

      res.status(201).json(decision);
    } catch (error) {
      res.status(400).json({ message: "Invalid decision data" });
    }
  });

  // API Integration endpoints for external teams
  app.get("/api/v1/stories", async (req, res) => {
    try {
      const movies = await storage.getMovies();
      const storiesData = [];
      
      for (const movie of movies) {
        const stories = await storage.getStoriesByMovie(movie.id);
        storiesData.push({
          movie,
          stories
        });
      }
      
      res.json(storiesData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stories data" });
    }
  });

  app.post("/api/v1/stories/:id/decisions", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { playerId, choiceId, sceneId, emotionalImpact } = req.body;
      
      const progress = await storage.getStoryProgress(playerId, storyId);
      if (!progress) {
        return res.status(404).json({ message: "Story progress not found" });
      }

      const decisionData = {
        storyProgressId: progress.id,
        sceneId,
        choiceId,
        choiceText: req.body.choiceText || "",
        emotionalImpact: emotionalImpact || {}
      };

      const decision = await storage.createDecision(decisionData);
      res.status(201).json(decision);
    } catch (error) {
      res.status(400).json({ message: "Failed to submit decision" });
    }
  });

  app.get("/api/v1/player/:id/progress", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const player = await storage.getPlayer(playerId);
      
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }

      if (player.currentStoryId) {
        const progress = await storage.getStoryProgress(playerId, player.currentStoryId);
        res.json(progress);
      } else {
        res.json(null);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch player progress" });
    }
  });

  app.put("/api/v1/player/:id/state", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const updates = req.body;
      
      const player = await storage.updatePlayer(playerId, updates);
      res.json(player);
    } catch (error) {
      res.status(400).json({ message: "Failed to update player state" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
