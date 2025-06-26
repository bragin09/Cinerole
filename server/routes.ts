import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiStoryService } from "./ai-service";
import { 
  insertPlayerSchema, 
  insertStoryProgressSchema, 
  insertDecisionSchema,
  type EmotionalState,
  type Scene 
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
      const { title, directorStyle, storyFormat } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Movie title is required" });
      }

      // Generate AI-powered custom movie with director style and format context
      const aiMovieData = await aiStoryService.generateCustomMovie(
        title.trim(), 
        directorStyle || "nolan",
        storyFormat || "original"
      );
      
      // Generate AI-powered movie poster matching director style and story
      const posterUrl = await aiStoryService.generateMoviePoster(
        aiMovieData.title,
        aiMovieData.genre,
        directorStyle || "nolan",
        aiMovieData.description
      );
      
      const customMovie = {
        title: aiMovieData.title,
        genre: aiMovieData.genre,
        description: aiMovieData.description,
        year: aiMovieData.year,
        imageUrl: posterUrl
      };

      const movie = await storage.createMovie(customMovie);
      
      // Generate AI-powered dynamic opening scene with director style and format
      const aiOpeningScene = await aiStoryService.generateOpeningScene({
        movieTitle: aiMovieData.title,
        genre: aiMovieData.genre,
        directorStyle: directorStyle || "nolan",
        storyFormat: storyFormat || "original"
      });

      // Create a multi-scene story structure with the opening scene as scene 1
      // Additional scenes will be generated dynamically as the player progresses
      const storyScenes = [
        { ...aiOpeningScene, id: 1 },
        // Placeholder for dynamic scenes - will be generated via AI during gameplay
      ];

      const customStory = {
        title: `The ${aiMovieData.title} Experience`,
        movieId: movie.id,
        description: `Step into the world of "${aiMovieData.title}" and make choices that will define your legend. Every decision ripples through time, shaping not just your story but the very fabric of this cinematic universe.`,
        currentScene: 1,
        scenes: JSON.stringify(storyScenes)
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
      
      console.log("Creating story progress with data:", progressData);
      const validated = insertStoryProgressSchema.parse(progressData);
      const progress = await storage.createStoryProgress(validated);
      res.status(201).json(progress);
    } catch (error) {
      console.error("Story progress creation error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ message: "Invalid progress data", error: errorMessage });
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
      console.log("Decision request body:", req.body);
      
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

      console.log("Decision data before validation:", decisionData);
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
      console.error("Decision creation error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ message: "Invalid decision data", error: errorMessage });
    }
  });

  // AI-powered dynamic scene generation
  app.post("/api/stories/:id/next-scene", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { currentScene, chosenAction, emotionalState, playerStats, storyContext } = req.body;

      if (!currentScene || !chosenAction) {
        return res.status(400).json({ error: "Current scene and chosen action are required" });
      }

      // Generate next scene using AI
      const nextScene = await aiStoryService.generateNextScene({
        currentScene: currentScene as Scene,
        chosenAction,
        emotionalState: emotionalState || {},
        playerStats: playerStats || {},
        storyContext: storyContext || ""
      });

      // Update story with new scene
      const story = await storage.getStory(storyId);
      if (!story) {
        return res.status(404).json({ error: "Story not found" });
      }

      const scenes = Array.isArray(story.scenes) 
        ? story.scenes as Scene[]
        : JSON.parse(story.scenes as string) as Scene[];
      const newSceneWithId = { ...nextScene, id: scenes.length + 1 };
      scenes.push(newSceneWithId);

      // Update the existing story with the new scene
      const updatedStory = {
        ...story,
        scenes: JSON.stringify(scenes)
      };

      // Note: We need to implement updateStory in storage, for now we'll work with existing scenes
      console.log(`Added scene ${newSceneWithId.id} to story ${story.id}:`, newSceneWithId.title);

      res.json(newSceneWithId);
    } catch (error) {
      console.error("Next scene generation error:", error);
      res.status(500).json({ error: "Failed to generate next scene" });
    }
  });

  // AI choice enhancement for custom player inputs
  app.post("/api/choices/enhance", async (req, res) => {
    try {
      const { customText, sceneContext } = req.body;

      if (!customText) {
        return res.status(400).json({ error: "Custom text is required" });
      }

      const enhancedChoice = await aiStoryService.enhanceCustomChoice(
        customText,
        sceneContext || ""
      );

      res.json(enhancedChoice);
    } catch (error) {
      console.error("Choice enhancement error:", error);
      res.status(500).json({ error: "Failed to enhance custom choice" });
    }
  });

  // AI story direction analysis
  app.post("/api/story-analysis", async (req, res) => {
    try {
      const { choiceHistory, emotionalState, playerStats } = req.body;

      const analysis = await aiStoryService.adaptStoryDirection(
        choiceHistory || [],
        emotionalState || {},
        playerStats || {}
      );

      res.json({ analysis });
    } catch (error) {
      console.error("Story analysis error:", error);
      res.status(500).json({ error: "Failed to analyze story direction" });
    }
  });

  // AI dialogue generation
  app.post("/api/dialogue", async (req, res) => {
    try {
      const { character, context, emotionalState } = req.body;

      if (!character || !context) {
        return res.status(400).json({ error: "Character and context are required" });
      }

      const dialogue = await aiStoryService.generateDialogue(
        character,
        context,
        emotionalState || {}
      );

      res.json({ dialogue });
    } catch (error) {
      console.error("Dialogue generation error:", error);
      res.status(500).json({ error: "Failed to generate dialogue" });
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
