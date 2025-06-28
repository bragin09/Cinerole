import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiStoryService } from "./ai-service";
import Stripe from "stripe";
import { 
  insertPlayerSchema, 
  insertStoryProgressSchema, 
  insertDecisionSchema,
  type EmotionalState,
  type Scene 
} from "@shared/schema";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-05-28.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Stripe webhook to handle successful payments
  app.post('/api/stripe-webhook', express.raw({type: 'application/json'}), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET || '');
    } catch (err: any) {
      console.log(`Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('Payment succeeded:', paymentIntent.id);
        
        // Find subscription by payment intent metadata
        if (paymentIntent.metadata?.subscription_id) {
          const subscription = await stripe.subscriptions.retrieve(paymentIntent.metadata.subscription_id);
          
          // Update subscription status in database
          if (subscription.customer) {
            const customer = await stripe.customers.retrieve(subscription.customer as string);
            if (customer && !customer.deleted && customer.email) {
              const player = await storage.getPlayerByEmail(customer.email);
              if (player) {
                await storage.updatePlayerSubscription(player.id, {
                  subscriptionTier: subscription.items.data[0].price.id === process.env.STRIPE_DIRECTOR_PRICE_ID ? 'director' : 'auteur',
                  subscriptionStatus: 'active',
                  stripeSubscriptionId: subscription.id,
                  subscriptionEndDate: new Date(subscription.current_period_end * 1000)
                });
                console.log('Updated player subscription status to active');
              }
            }
          }
        }
        break;
        
      case 'invoice.payment_succeeded':
        console.log('Invoice payment succeeded');
        break;
        
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({received: true});
  });
  // Test endpoint for debugging frontend issues
  app.post("/api/test-frontend", async (req, res) => {
    res.json({ success: true, message: "Frontend test successful", body: req.body });
  });

  // Alternative custom movie endpoint with different path
  app.post("/api/create-custom-movie", async (req, res) => {
    console.log("IMPORTANT: Alternative endpoint reached!");
    console.log("Request method:", req.method);
    console.log("Request URL:", req.url);
    console.log("Request body:", req.body);
    console.log("Request headers:", req.headers);
    
    try {
      const { title, directorStyle, storyFormat } = req.body;
      console.log(`Alternative endpoint: Creating custom movie: ${title} with director ${directorStyle} and format ${storyFormat}`);

      // Return immediately for testing to isolate the routing issue
      return res.json({
        success: true,
        message: "Alternative route working - testing phase",
        movie: {
          id: 999,
          title: title.trim(),
          genre: "Drama",
          description: `Test movie: ${title.trim()}`,
          year: 2024,
          image: "https://via.placeholder.com/300x450"
        },
        story: {
          id: 999,
          movieId: 999,
          title: `${title.trim()} Interactive Story`,
          description: "Test story",
          currentScene: 1,
          scenes: [{}],
          directorStyle: directorStyle || "nolan"
        }
      });
    } catch (error) {
      console.error("Error in alternative endpoint:", error);
      res.status(500).json({ error: "Failed to create custom movie" });
    }
  });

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

      console.log(`Creating custom movie: ${title} with director ${directorStyle} and format ${storyFormat}`);

      // Return immediately for testing to isolate the routing issue
      return res.json({
        success: true,
        message: "Route working - testing phase",
        movie: {
          id: 999,
          title: title.trim(),
          genre: "Drama",
          description: `Test movie: ${title.trim()}`,
          year: 2024,
          image: "https://via.placeholder.com/300x450"
        },
        story: {
          id: 999,
          movieId: 999,
          title: `${title.trim()} Interactive Story`,
          description: "Test story",
          currentScene: 1,
          scenes: [{}],
          directorStyle: directorStyle || "nolan"
        }
      });

      // Old code below (commented out for testing)
      /*
      console.log("Using fallback movie data for testing...");
      const aiMovieData = {
        title: title.trim(),
        genre: "Drama", 
        description: `An immersive interactive experience based on ${title.trim()}.`,
        year: 2024
      };
      console.log("Movie data prepared:", aiMovieData.title);
      
      // Generate AI-powered movie poster matching director style and story
      console.log("Generating movie poster...");
      const posterUrl = await aiStoryService.generateMoviePoster(
        aiMovieData.title,
        aiMovieData.genre,
        directorStyle || "nolan",
        aiMovieData.description
      );
      console.log("Movie poster generated successfully");
      
      const customMovie = {
        title: aiMovieData.title,
        genre: aiMovieData.genre,
        description: aiMovieData.description,
        year: aiMovieData.year,
        imageUrl: posterUrl
      };

      console.log("Creating movie in database...");
      const movie = await storage.createMovie(customMovie);
      console.log("Movie created with ID:", movie.id);
      
      // Temporarily use fallback opening scene for testing
      console.log("Using fallback opening scene for testing...");
      const aiOpeningScene = {
        id: 1,
        title: "The Beginning",
        content: `You find yourself at the start of an incredible journey in the world of "${aiMovieData.title}". The story unfolds before you with endless possibilities.`,
        cinematicCut: "Your legend begins...",
        choices: [
          {
            id: 1,
            text: "Step forward boldly",
            description: "Take decisive action to move the story forward.",
            emotionalImpact: { confidence: 10, determination: 15 },
            storyImpact: "Establishes your character as brave and proactive."
          },
          {
            id: 2,
            text: "Observe and assess",
            description: "Carefully study your surroundings before acting.",
            emotionalImpact: { suspicion: 5, trust: -5 },
            storyImpact: "Shows your cautious and analytical nature."
          },
          {
            id: 3,
            text: "Seek allies",
            description: "Look for others who might help you on this journey.",
            emotionalImpact: { trust: 10, influence: 5 },
            storyImpact: "Demonstrates your collaborative approach to challenges."
          },
          {
            id: 4,
            text: "Trust your instincts",
            description: "Follow your gut feeling about what to do next.",
            emotionalImpact: { honor: 5, determination: 10 },
            storyImpact: "Reveals your intuitive and decisive character."
          }
        ]
      };
      console.log("Opening scene prepared successfully");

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
        scenes: JSON.stringify(storyScenes),
        directorStyle: directorStyle || "nolan"
      };

      const story = await storage.createStory(customStory);
      res.status(201).json({ movie, story });
      */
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

  // Generate opening scene for a story
  app.post("/api/stories/:storyId/generate-opening", async (req, res) => {
    try {
      const storyId = parseInt(req.params.storyId);
      const { playerId, movieTitle, genre, characterIdentity } = req.body;
      
      console.log('Generating opening scene for:', { storyId, playerId, movieTitle, genre, characterIdentity });
      
      // Get the story to check current state
      const story = await storage.getStory(storyId);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      // Parse existing scenes
      let existingScenes = [];
      try {
        existingScenes = typeof story.scenes === 'string' ? JSON.parse(story.scenes) : story.scenes || [];
      } catch (e) {
        existingScenes = [];
      }
      
      // If scenes already exist, don't regenerate
      if (existingScenes.length > 0) {
        return res.json({ openingScene: existingScenes[0] });
      }
      
      // Generate opening scene using AI service
      const openingScene = await aiStoryService.generateOpeningScene({
        movieTitle: movieTitle || story.title,
        genre: genre || "drama",
        playerChoices: [],
        currentEmotionalState: {
          suspicion: 0,
          trust: 50,
          determination: 40,
          fear: 0,
          confidence: 60,
          honor: 70,
          influence: 30,
          reputation: 50
        },
        playerStats: {
          decisions: 0,
          alliances: 0,
          betrayals: 0,
          discoveries: 0,
          legendaryActs: 0,
          generationalImpact: 0
        },
        sceneContext: `Character Identity: ${characterIdentity?.name || 'Unknown'} from ${characterIdentity?.origin || 'unknown origin'}. Background: ${characterIdentity?.background || 'mysterious past'}. Motivation: ${characterIdentity?.motivation || 'unknown motivation'}.`,
        directorStyle: (story as any).directorStyle || "nolan",
        storyFormat: "original"
      });
      
      // Update story with the opening scene
      const updatedScenes = [openingScene];
      await storage.updateStory(storyId, {
        scenes: JSON.stringify(updatedScenes)
      });
      
      console.log('Opening scene generated successfully:', openingScene.id);
      res.json({ openingScene });
      
    } catch (error) {
      console.error('Error generating opening scene:', error);
      res.status(500).json({ message: "Failed to generate opening scene: " + error.message });
    }
  });

  // Players API
  app.get("/api/players", async (req, res) => {
    try {
      const players = await storage.getPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch players" });
    }
  });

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

  // Get player credits
  app.get("/api/players/:id/credits", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const credits = await storage.getPlayerCredits(playerId);
      res.json({ credits });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching credits: " + error.message });
    }
  });

  // Purchase credits
  app.post("/api/players/:id/credits/purchase", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const { amount, type = "purchase" } = req.body;
      
      const success = await storage.addCredits(
        playerId, 
        amount, 
        type, 
        `Purchased ${amount} credits`
      );
      
      if (success) {
        const newBalance = await storage.getPlayerCredits(playerId);
        res.json({ success: true, credits: newBalance });
      } else {
        res.status(400).json({ message: "Failed to add credits" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error purchasing credits: " + error.message });
    }
  });

  // Spend credits
  app.post("/api/players/:id/credits/spend", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const { amount, type, description, movieId } = req.body;
      
      const success = await storage.spendCredits(playerId, amount, type, description, movieId);
      
      if (success) {
        const newBalance = await storage.getPlayerCredits(playerId);
        res.json({ success: true, credits: newBalance });
      } else {
        res.status(400).json({ message: "Insufficient credits" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error spending credits: " + error.message });
    }
  });

  // Get credit transaction history
  app.get("/api/players/:id/credits/transactions", async (req, res) => {
    try {
      const playerId = parseInt(req.params.id);
      const transactions = await storage.getCreditTransactions(playerId);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching transactions: " + error.message });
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

      // Advance to next scene
      const nextSceneId = progress.currentScene + 1;
      
      await storage.updateStoryProgress(progress.id, {
        emotionalState: updatedEmotions,
        stats: updatedStats,
        currentScene: nextSceneId
      });

      res.status(201).json(decision);
    } catch (error) {
      console.error("Decision creation error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ message: "Invalid decision data", error: errorMessage });
    }
  });

  // Test endpoint to verify API connectivity
  app.post("/api/test-choice", async (req, res) => {
    console.log('Test choice API called');
    res.json({ message: "Choice API is working", timestamp: new Date().toISOString() });
  });

  // Generate character identity choices
  app.post("/api/stories/:id/character-identity", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { playerId, movieTitle } = req.body;

      if (!playerId) {
        return res.status(400).json({ error: "Player ID is required" });
      }

      // Get player's previous decisions to inform identity choices
      const allProgress = await storage.getPlayerAllProgress(playerId);
      const previousChoices = allProgress.flatMap(p => (p.decisions as any[]) || []);

      // Generate AI-powered identity choices
      const identityChoices = await aiStoryService.generateCharacterIdentityChoices(
        movieTitle || "Current Story",
        previousChoices,
        {} // player stats if needed
      );

      res.json(identityChoices);
    } catch (error) {
      console.error("Character identity generation error:", error);
      res.status(500).json({ error: "Failed to generate character identity choices" });
    }
  });

  // Set character identity for story progress
  app.post("/api/stories/:id/set-identity", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { playerId, characterIdentity } = req.body;

      if (!playerId || !characterIdentity) {
        return res.status(400).json({ error: "Player ID and character identity are required" });
      }

      // Find the story progress record
      const progress = await storage.getStoryProgress(playerId, storyId);
      if (!progress) {
        return res.status(404).json({ error: "Story progress not found" });
      }

      // Update the story progress with the character identity
      await storage.updateStoryProgress(progress.id, {
        characterIdentity: characterIdentity,
        identityChosen: true
      });

      res.json({ success: true, message: "Character identity set successfully" });
    } catch (error) {
      console.error("Set identity error:", error);
      res.status(500).json({ error: "Failed to set character identity" });
    }
  });

  // Generate character identity choices for custom movie creation
  app.post("/api/character-identity/generate", async (req, res) => {
    try {
      const { movieTitle, directorStyle, storyFormat, generateMovie } = req.body;

      if (!movieTitle) {
        return res.status(400).json({ error: "Movie title is required" });
      }

      // If generateMovie flag is set, create the full custom movie
      if (generateMovie) {
        console.log("CUSTOM MOVIE GENERATION TRIGGERED VIA WORKING ENDPOINT!");
        console.log(`Creating custom movie: ${movieTitle} with director ${directorStyle} and format ${storyFormat}`);

        // Generate the custom movie using AI service
        const customMovieData = await aiStoryService.generateCustomMovie(movieTitle, directorStyle, storyFormat);
        console.log("Custom movie generated:", customMovieData);

        // Create movie in database
        const movie = await storage.createMovie({
          title: customMovieData.title,
          genre: customMovieData.genre,
          description: customMovieData.description,
          year: customMovieData.year,
          imageUrl: customMovieData.image
        });

        // Create story in database
        const story = await storage.createStory({
          movieId: movie.id,
          title: `${customMovieData.title} Interactive Story`,
          description: customMovieData.description,
          currentScene: 1,
          scenes: customMovieData.scenes || [{}],
          directorStyle: directorStyle || "nolan"
        });

        return res.json({ movie, story });
      }

      // Generate AI-powered identity choices for the custom movie
      const identityChoices = await aiStoryService.generateCharacterIdentityChoices(
        movieTitle,
        [], // No previous choices for new movie
        {}, // No player stats for new movie
        directorStyle,
        storyFormat
      );

      res.json({ identityChoices });
    } catch (error) {
      console.error("Character identity generation error:", error);
      res.status(500).json({ error: "Failed to generate character identity choices" });
    }
  });

  // Custom movie creation using the working character-identity path pattern
  app.post("/api/character-identity/movie", async (req, res) => {
    console.log("CUSTOM MOVIE ENDPOINT REACHED VIA CHARACTER-IDENTITY PATH!");
    console.log("Request body:", req.body);
    
    try {
      const { title, directorStyle, storyFormat } = req.body;
      console.log(`Creating custom movie: ${title} with director ${directorStyle} and format ${storyFormat}`);

      // Generate the custom movie using AI service
      const customMovieData = await aiStoryService.generateCustomMovie(title, directorStyle, storyFormat);
      console.log("Custom movie generated:", customMovieData);

      // Create movie in database
      const movie = await storage.createMovie({
        title: customMovieData.title,
        genre: customMovieData.genre,
        description: customMovieData.description,
        year: customMovieData.year,
        imageUrl: customMovieData.image
      });

      // Create story in database
      const story = await storage.createStory({
        movieId: movie.id,
        title: `${customMovieData.title} Interactive Story`,
        description: customMovieData.description,
        currentScene: 1,
        scenes: customMovieData.scenes || [{}],
        directorStyle: directorStyle || "nolan"
      });

      res.json({ movie, story });
    } catch (error) {
      console.error("Error in custom movie endpoint:", error);
      res.status(500).json({ error: "Failed to create custom movie" });
    }
  });

  // Set character identity
  app.post("/api/stories/:id/set-identity", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { playerId, characterIdentity } = req.body;

      if (!playerId || !characterIdentity) {
        return res.status(400).json({ error: "Player ID and character identity are required" });
      }

      // Find the player's progress for this story
      const progress = await storage.getStoryProgress(playerId, storyId);
      if (!progress) {
        return res.status(404).json({ error: "Story progress not found" });
      }

      // Update progress with character identity
      const updatedProgress = await storage.updateStoryProgress(progress.id, {
        characterIdentity,
        identityChosen: true
      });

      res.json(updatedProgress);
    } catch (error) {
      console.error("Set character identity error:", error);
      res.status(500).json({ error: "Failed to set character identity" });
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
      await storage.updateStory(storyId, {
        scenes: JSON.stringify(scenes)
      });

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

  // Stripe subscription endpoints
  app.post("/api/create-subscription", async (req, res) => {
    try {
      const { playerId, email, tier } = req.body;
      
      if (!playerId || !email || !tier) {
        return res.status(400).json({ error: "Player ID, email, and tier are required" });
      }

      // Get or create player
      let player = await storage.getPlayer(playerId);
      if (!player) {
        return res.status(404).json({ error: "Player not found" });
      }

      // Create or get Stripe customer
      let customer;
      if (player.stripeCustomerId) {
        customer = await stripe.customers.retrieve(player.stripeCustomerId);
      } else {
        customer = await stripe.customers.create({
          email: email,
          name: player.name,
        });
        
        // Update player with Stripe customer ID
        player = await storage.updatePlayerSubscription(player.id, {
          subscriptionTier: player.subscriptionTier,
          stripeCustomerId: customer.id
        });
      }

      // Define subscription prices based on tier
      const tierPrices = {
        director: process.env.STRIPE_DIRECTOR_PRICE_ID || 'price_director_monthly',
        auteur: process.env.STRIPE_AUTEUR_PRICE_ID || 'price_auteur_monthly'
      };

      if (!tierPrices[tier as keyof typeof tierPrices]) {
        return res.status(400).json({ error: "Invalid subscription tier" });
      }

      // Create subscription with payment intent
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{
          price: tierPrices[tier as keyof typeof tierPrices],
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription'
        },
        expand: ['latest_invoice.payment_intent'],
      });

      // If no payment intent was created, create one manually
      let clientSecret = (subscription.latest_invoice as any)?.payment_intent?.client_secret;
      
      if (!clientSecret) {
        console.log('No payment intent found, creating one manually...');
        const paymentIntent = await stripe.paymentIntents.create({
          amount: tier === 'director' ? 999 : 1999, // $9.99 or $19.99 in cents
          currency: 'usd',
          customer: customer.id,
          setup_future_usage: 'off_session',
          metadata: {
            subscription_id: subscription.id
          }
        });
        clientSecret = paymentIntent.client_secret;
        console.log('Created manual payment intent:', paymentIntent.id);
      }

      // Log subscription details for debugging
      console.log('Subscription created:', {
        id: subscription.id,
        status: subscription.status,
        latest_invoice: subscription.latest_invoice
      });

      console.log('Final payment intent details:', {
        clientSecret: clientSecret ? 'present' : 'missing'
      });

      // Update player subscription info
      await storage.updatePlayerSubscription(player.id, {
        subscriptionTier: tier,
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: subscription.status,
        subscriptionEndDate: (subscription as any).current_period_end ? new Date((subscription as any).current_period_end * 1000) : undefined
      });

      res.json({
        subscriptionId: subscription.id,
        clientSecret: clientSecret,
      });
    } catch (error: any) {
      console.error('Subscription creation error:', error);
      res.status(500).json({ error: "Failed to create subscription: " + error.message });
    }
  });

  app.post("/api/cancel-subscription", async (req, res) => {
    try {
      const { playerId } = req.body;
      
      if (!playerId) {
        return res.status(400).json({ error: "Player ID is required" });
      }

      const player = await storage.getPlayer(playerId);
      if (!player || !player.stripeSubscriptionId) {
        return res.status(404).json({ error: "Active subscription not found" });
      }

      // Cancel subscription at period end
      const subscription = await stripe.subscriptions.update(player.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });

      // Update player subscription status
      await storage.updatePlayerSubscription(player.id, {
        subscriptionTier: player.subscriptionTier,
        subscriptionStatus: 'cancel_at_period_end'
      });

      res.json({ 
        message: "Subscription will be canceled at the end of the billing period",
        subscription 
      });
    } catch (error: any) {
      console.error('Subscription cancellation error:', error);
      res.status(500).json({ error: "Failed to cancel subscription: " + error.message });
    }
  });

  app.get("/api/subscription-status/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      
      const player = await storage.getPlayer(playerId);
      if (!player) {
        return res.status(404).json({ error: "Player not found" });
      }

      let subscriptionDetails = null;
      if (player.stripeSubscriptionId) {
        try {
          subscriptionDetails = await stripe.subscriptions.retrieve(player.stripeSubscriptionId);
        } catch (error) {
          console.error('Error retrieving subscription from Stripe:', error);
        }
      }

      res.json({
        subscriptionTier: player.subscriptionTier,
        subscriptionStatus: player.subscriptionStatus,
        subscriptionEndDate: player.subscriptionEndDate,
        stripeSubscription: subscriptionDetails
      });
    } catch (error: any) {
      console.error('Subscription status error:', error);
      res.status(500).json({ error: "Failed to get subscription status: " + error.message });
    }
  });

  // Webhook endpoint for Stripe events
  app.post("/api/webhook/stripe", async (req, res) => {
    try {
      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      let event;
      if (endpointSecret) {
        event = stripe.webhooks.constructEvent(req.body, sig as string, endpointSecret);
      } else {
        event = req.body;
      }

      // Handle the event
      switch (event.type) {
        case 'invoice.payment_succeeded':
          const invoice = event.data.object;
          if (invoice.subscription) {
            const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
            const customer = await stripe.customers.retrieve(subscription.customer as string);
            
            if (typeof customer === 'object' && customer.email) {
              const player = await storage.getPlayerByEmail(customer.email);
              if (player) {
                await storage.updatePlayerSubscription(player.id, {
                  subscriptionTier: player.subscriptionTier,
                  subscriptionStatus: 'active',
                  subscriptionEndDate: new Date(subscription.current_period_end * 1000)
                });
              }
            }
          }
          break;
        
        case 'invoice.payment_failed':
          // Handle payment failure
          break;
        
        case 'customer.subscription.deleted':
          const deletedSubscription = event.data.object;
          const deletedCustomer = await stripe.customers.retrieve(deletedSubscription.customer as string);
          
          if (typeof deletedCustomer === 'object' && deletedCustomer.email) {
            const player = await storage.getPlayerByEmail(deletedCustomer.email);
            if (player) {
              await storage.updatePlayerSubscription(player.id, {
                subscriptionTier: 'free',
                subscriptionStatus: 'canceled',
                stripeSubscriptionId: undefined
              });
            }
          }
          break;
        
        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  // Community Hub API routes
  
  // Get all published community stories
  app.get("/api/community/stories", async (req, res) => {
    try {
      const stories = await storage.getCommunityStories();
      res.json(stories);
    } catch (error) {
      console.error("Error fetching community stories:", error);
      res.status(500).json({ message: "Failed to fetch stories" });
    }
  });

  // Get user's own stories
  app.get("/api/community/my-stories", async (req, res) => {
    try {
      const playerId = req.query.playerId as string;
      if (!playerId) {
        return res.status(400).json({ message: "Player ID required" });
      }
      
      const stories = await storage.getStoriesByCreator(parseInt(playerId));
      res.json(stories);
    } catch (error) {
      console.error("Error fetching user stories:", error);
      res.status(500).json({ message: "Failed to fetch user stories" });
    }
  });

  // Create new community story
  app.post("/api/community/stories", async (req, res) => {
    try {
      const { title, description, genre, directorStyle, storyFormat, creatorId } = req.body;
      
      if (!creatorId) {
        return res.status(400).json({ message: "Creator ID is required" });
      }
      
      const storyData = {
        title,
        description,
        creatorId,
        genre,
        directorStyle,
        storyFormat,
        scenes: [], // Start with empty scenes
      };

      const newStory = await storage.createCommunityStory(storyData);
      res.json(newStory);
    } catch (error) {
      console.error("Error creating community story:", error);
      res.status(500).json({ message: "Failed to create story" });
    }
  });

  // Update community story
  app.put("/api/community/stories/:id", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { title, description, genre, directorStyle, storyFormat } = req.body;
      
      const updates = {
        title,
        description,
        genre,
        directorStyle,
        storyFormat,
      };

      const updatedStory = await storage.updateCommunityStory(storyId, updates);
      res.json(updatedStory);
    } catch (error) {
      console.error("Error updating community story:", error);
      res.status(500).json({ message: "Failed to update story" });
    }
  });

  // Test community story - generate preview scene
  app.post("/api/community/stories/:id/test", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const story = await storage.getCommunityStory(storyId);
      
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }

      // Generate a preview opening scene using AI
      const previewScene = await aiStoryService.generateOpeningScene({
        movieTitle: story.title,
        genre: story.genre,
        directorStyle: story.directorStyle,
        storyFormat: story.storyFormat,
        sceneContext: story.description,
      });

      // Store the preview scene temporarily (you could also save to DB if needed)
      const testData = {
        storyId: story.id,
        title: story.title,
        description: story.description,
        genre: story.genre,
        directorStyle: story.directorStyle,
        previewScene: previewScene,
        isTestMode: true,
      };

      res.json(testData);
    } catch (error) {
      console.error("Error testing community story:", error);
      res.status(500).json({ message: "Failed to generate story preview" });
    }
  });

  // Generate next scene in test mode
  app.post('/api/test/next-scene', async (req, res) => {
    try {
      const { currentScene, choice, storyContext, directorStyle, genre } = req.body;
      
      const nextSceneRequest = {
        currentScene,
        chosenAction: choice,
        emotionalState: {
          suspicion: 0, trust: 50, determination: 40, fear: 0,
          confidence: 60, honor: 70, influence: 30, reputation: 50
        },
        playerStats: {
          decisions: 1, alliances: 0, betrayals: 0,
          discoveries: 0, legendaryActs: 0, generationalImpact: 0
        },
        storyContext: `${storyContext} | Director Style: ${directorStyle} | Genre: ${genre}`
      };
      
      const nextScene = await aiStoryService.generateNextScene(nextSceneRequest);
      
      res.json(nextScene);
    } catch (error) {
      console.error('Error generating next test scene:', error);
      res.status(500).json({ message: 'Failed to generate next scene' });
    }
  });

  // Like a story
  app.post("/api/community/stories/:id/like", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const playerId = 1; // In real app, get from session
      
      const like = await storage.likeStory(storyId, playerId);
      res.json(like);
    } catch (error) {
      console.error("Error liking story:", error);
      res.status(500).json({ message: "Failed to like story" });
    }
  });

  // Attend story premiere
  app.post("/api/community/stories/:id/attend", async (req, res) => {
    try {
      const storyId = parseInt(req.params.id);
      const { reaction } = req.body;
      const playerId = 1; // In real app, get from session
      
      const attendance = await storage.attendPremiere({
        storyId,
        attendeeId: playerId,
        reaction: reaction || "neutral"
      });
      
      res.json(attendance);
    } catch (error) {
      console.error("Error attending premiere:", error);
      res.status(500).json({ message: "Failed to attend premiere" });
    }
  });

  // Get upcoming premieres
  app.get("/api/community/premieres", async (req, res) => {
    try {
      // This would need a more complex query in real implementation
      const premieres = []; // Placeholder for now
      res.json(premieres);
    } catch (error) {
      console.error("Error fetching premieres:", error);
      res.status(500).json({ message: "Failed to fetch premieres" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
