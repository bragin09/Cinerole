import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiStoryService } from "./ai-service";
import { voiceSceneService } from "./voice-scene-service";
import { comicCrafter } from "./comic-generator";
import Stripe from "stripe";
import bcrypt from "bcryptjs";
import { 
  insertPlayerSchema, 
  insertStoryProgressSchema, 
  insertDecisionSchema,
  insertAdminUserSchema,
  insertGeneratedComicSchema,
  storyProgress,
  generatedComics,
  type EmotionalState,
  type Scene 
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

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
                  subscriptionEndDate: new Date((subscription as any).current_period_end * 1000)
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
      const { title, directorStyle, customDirectorDescription, storyFormat, immersionLevel, characterFocus, playerRole, timelineOption, specificTimeline } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Movie title is required" });
      }

      // Generate AI-powered custom movie with enhanced narrative parameters
      const aiMovieData = await aiStoryService.generateCustomMovie(
        title.trim(), 
        directorStyle || "nolan",
        storyFormat || "original",
        immersionLevel || "full",
        characterFocus || "",
        playerRole || "",
        timelineOption || "beginning",
        specificTimeline || "",
        customDirectorDescription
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
      
      // Generate AI-powered dynamic opening scene with enhanced narrative parameters
      const aiOpeningScene = await aiStoryService.generateOpeningScene({
        movieTitle: aiMovieData.title,
        genre: aiMovieData.genre,
        directorStyle: directorStyle || "nolan",
        customDirectorDescription: customDirectorDescription,
        storyFormat: storyFormat || "original",
        immersionLevel: immersionLevel || "full",
        characterFocus: characterFocus || "",
        playerRole: playerRole || "",
        timelineOption: timelineOption || "beginning",
        specificTimeline: specificTimeline || ""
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
      console.log("Progress update - ID:", id, "Updates:", updates);
      const progress = await storage.updateStoryProgress(id, updates);
      res.json(progress);
    } catch (error) {
      console.error("Progress update error:", error);
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  // Decisions API
  app.post("/api/stories/:storyId/decisions", async (req, res) => {
    try {
      console.log("Decision request body:", req.body);
      
      // Create decision record - progress updates handled by frontend
      
      const decisionData = {
        storyProgressId: req.body.storyProgressId,
        sceneId: req.body.sceneId,
        choiceId: req.body.choiceId,
        choiceText: req.body.choiceText,
        emotionalImpact: req.body.emotionalImpact
      };

      console.log("Decision data before validation:", decisionData);
      const validated = insertDecisionSchema.parse(decisionData);
      const decision = await storage.createDecision(validated);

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
            
            if (typeof customer === 'object' && !customer.deleted && (customer as any).email) {
              const player = await storage.getPlayerByEmail((customer as any).email);
              if (player) {
                await storage.updatePlayerSubscription(player.id, {
                  subscriptionTier: player.subscriptionTier,
                  subscriptionStatus: 'active',
                  subscriptionEndDate: new Date((subscription as any).current_period_end * 1000)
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
          
          if (typeof deletedCustomer === 'object' && !deletedCustomer.deleted && (deletedCustomer as any).email) {
            const player = await storage.getPlayerByEmail((deletedCustomer as any).email);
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

  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Check if admin already exists
      const existingAdmin = await storage.getAdminByEmail(email);
      if (existingAdmin) {
        return res.status(400).json({ message: "Admin with this email already exists" });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);

      // Create admin user
      const newAdmin = await storage.createAdmin({
        email,
        passwordHash,
        isActive: 1
      });

      res.status(201).json({ 
        message: "Admin account created successfully",
        email: newAdmin.email
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Failed to create admin account" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find admin by email
      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if admin is active
      if (!admin.isActive) {
        return res.status(401).json({ message: "Account is deactivated" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update last login
      await storage.updateAdminLastLogin(admin.id);

      res.json({
        message: "Login successful",
        email: admin.email,
        isAdmin: true,
        id: admin.id
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Admin middleware for protected routes
  const requireAdmin = (req: any, res: any, next: any) => {
    const adminSession = req.headers['x-admin-session'];
    if (!adminSession) {
      return res.status(401).json({ message: "Admin authentication required" });
    }

    try {
      const session = JSON.parse(adminSession as string);
      if (!session.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      (req as any).adminUser = session;
      next();
    } catch {
      return res.status(401).json({ message: "Invalid admin session" });
    }
  };

  // Admin-only route to get all app statistics
  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const movies = await storage.getMovies();
      const players = await db.query.players.findMany();
      const totalStories = await db.query.stories.findMany();
      
      res.json({
        totalMovies: movies.length,
        totalPlayers: players.length,
        totalStories: totalStories.length,
        adminEmail: (req as any).adminUser.email
      });
    } catch (error: any) {
      console.error("Admin stats error:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // VoiceScene API endpoints
  app.post("/api/voice-scene/start", async (req, res) => {
    try {
      const { character, topic } = req.body;
      
      if (!character || !topic) {
        return res.status(400).json({ message: "Character and topic are required" });
      }

      const result = await voiceSceneService.startVoiceScene({
        character,
        topic,
        conversationHistory: []
      });

      res.json(result);
    } catch (error: any) {
      console.error("VoiceScene start error:", error);
      res.status(500).json({ message: error.message || "Failed to start voice scene" });
    }
  });

  app.post("/api/voice-scene/continue", async (req, res) => {
    try {
      const { character, topic, playerMessage, conversationHistory } = req.body;
      
      if (!character || !playerMessage) {
        return res.status(400).json({ message: "Character and player message are required" });
      }

      const result = await voiceSceneService.continueConversation({
        character,
        topic,
        playerMessage,
        conversationHistory: conversationHistory || []
      });

      res.json(result);
    } catch (error: any) {
      console.error("VoiceScene continue error:", error);
      res.status(500).json({ message: error.message || "Failed to continue conversation" });
    }
  });

  // Comic Generation API endpoints
  app.post("/api/comics/generate", async (req, res) => {
    try {
      const { playerId, storyProgressId } = req.body;
      
      // Validate input parameters
      const playerIdNum = parseInt(playerId);
      const storyProgressIdNum = parseInt(storyProgressId);
      
      if (isNaN(playerIdNum) || isNaN(storyProgressIdNum)) {
        return res.status(400).json({ message: "Valid player ID and story progress ID are required" });
      }

      // Get player and story progress data
      const player = await storage.getPlayer(playerIdNum);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }

      // For demo purposes, create a sample story progress if none exists
      let storyProgress;
      try {
        const progress = await storage.getStoryProgressByPlayerId(playerIdNum);
        storyProgress = progress.find(p => p.id === storyProgressIdNum);
      } catch (error) {
        console.log("No story progress found, using demo data");
      }
      
      // Create demo data if no story progress found
      const decisions = storyProgress?.decisions as any[] || [
        { choiceText: "Chose to help the villagers" },
        { choiceText: "Spared the enemy" },
        { choiceText: "Refused the crown" }
      ];
      const emotionalState = storyProgress?.emotionalState as any || { courage: 8, honor: 7, wisdom: 6, compassion: 9 };
      const stats = storyProgress?.stats as any || { totalDecisions: 15, moralChoices: 12, pragmaticChoices: 3 };

      // Create comic generation data
      const comicData = {
        player_name: player.name,
        story_title: "Epic Journey", 
        avatar_description: `${player.name}, a legendary figure in ${player.initials} armor`,
        visual_tone: "cinematic, dramatic lighting, epic fantasy",
        emotional_archetype: getEmotionalArchetype(emotionalState),
        ending_type: getEndingType(stats),
        key_decisions: decisions.slice(-5).map(d => d.choiceText || "Made a crucial choice"),
        major_scenes: [
          "Standing at the crossroads of destiny",
          "Facing the ultimate challenge",
          "The moment of final decision",
          "Walking into legend"
        ]
      };

      // Generate the comic
      const comicScript = await comicCrafter.generateComic(comicData);
      const markdownContent = await comicCrafter.generateMarkdownComic(comicData);

      // Save to database
      const savedComic = await storage.createGeneratedComic({
        playerId: playerIdNum,
        storyProgressId: storyProgressIdNum,
        title: comicScript.title,
        visualStyle: comicScript.visual_style,
        comicScript: comicScript as any,
        markdownContent,
        status: "generated"
      });

      res.json({
        comic: savedComic,
        comicScript,
        markdownContent
      });
    } catch (error: any) {
      console.error("Comic generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate comic" });
    }
  });

  app.get("/api/comics/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      
      if (isNaN(playerId)) {
        return res.status(400).json({ message: "Invalid player ID" });
      }
      
      const comics = await storage.getComicsByPlayer(playerId);
      res.json(comics);
    } catch (error: any) {
      console.error("Get comics error:", error);
      res.status(500).json({ message: "Failed to fetch comics" });
    }
  });

  app.get("/api/comics/:id", async (req, res) => {
    try {
      const comicId = parseInt(req.params.id);
      const comic = await storage.getGeneratedComic(comicId);
      
      if (!comic) {
        return res.status(404).json({ message: "Comic not found" });
      }
      
      res.json(comic);
    } catch (error: any) {
      console.error("Get comic error:", error);
      res.status(500).json({ message: "Failed to fetch comic" });
    }
  });

  app.get("/api/comics/:id/download", async (req, res) => {
    try {
      const comicId = parseInt(req.params.id);
      const comic = await storage.getGeneratedComic(comicId);
      
      if (!comic) {
        return res.status(404).json({ message: "Comic not found" });
      }

      // Update download status
      await storage.updateGeneratedComic(comicId, { status: "downloaded" });
      
      // Return markdown content for download
      res.setHeader('Content-Type', 'text/markdown');
      res.setHeader('Content-Disposition', `attachment; filename="${comic.title.replace(/[^a-z0-9]/gi, '_')}.md"`);
      res.send(comic.markdownContent);
    } catch (error: any) {
      console.error("Download comic error:", error);
      res.status(500).json({ message: "Failed to download comic" });
    }
  });

  // Soundtrack API endpoints
  app.post("/api/soundtracks/generate", async (req, res) => {
    try {
      const { playerId, sceneId, storyId, mood, narrative, character, setting, tension } = req.body;
      
      if (!playerId || !sceneId || !storyId) {
        return res.status(400).json({ message: "Player ID, scene ID, and story ID are required" });
      }

      const { soundtrackService } = await import('./soundtrack-service');
      
      const soundtrack = await soundtrackService.generateSceneSoundtrack(playerId, {
        sceneId,
        storyId,
        mood: mood || 'epic',
        narrative: narrative || 'An epic adventure unfolds',
        character: character || 'Hero',
        setting: setting || 'mystical realm',
        tension: tension || 'building'
      });

      res.json(soundtrack);
    } catch (error: any) {
      console.error("Soundtrack generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate soundtrack" });
    }
  });

  app.get("/api/soundtracks/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      
      if (isNaN(playerId)) {
        return res.status(400).json({ message: "Invalid player ID" });
      }

      const { soundtrackService } = await import('./soundtrack-service');
      const soundtracks = await soundtrackService.getSoundtracksByPlayer(playerId);
      res.json(soundtracks);
    } catch (error: any) {
      console.error("Get soundtracks error:", error);
      res.status(500).json({ message: "Failed to fetch soundtracks" });
    }
  });

  app.get("/api/soundtracks/scene/:playerId/:sceneId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const sceneId = req.params.sceneId;
      
      if (isNaN(playerId) || !sceneId) {
        return res.status(400).json({ message: "Valid player ID and scene ID are required" });
      }

      const { soundtrackService } = await import('./soundtrack-service');
      const soundtrack = await soundtrackService.getSoundtrackByScene(playerId, sceneId);
      res.json(soundtrack);
    } catch (error: any) {
      console.error("Get soundtrack by scene error:", error);
      res.status(500).json({ message: "Failed to fetch soundtrack for scene" });
    }
  });

  app.post("/api/soundtracks/collection", async (req, res) => {
    try {
      const { playerId, storyProgressId, soundtrackIds } = req.body;
      
      if (!playerId || !storyProgressId || !Array.isArray(soundtrackIds)) {
        return res.status(400).json({ message: "Player ID, story progress ID, and soundtrack IDs array are required" });
      }

      const { soundtrackService } = await import('./soundtrack-service');
      const collection = await soundtrackService.createSoundtrackCollection(playerId, storyProgressId, soundtrackIds);
      res.json(collection);
    } catch (error: any) {
      console.error("Create soundtrack collection error:", error);
      res.status(500).json({ message: error.message || "Failed to create soundtrack collection" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions for comic generation
function getEmotionalArchetype(emotionalState: any): string {
  if (!emotionalState) return "Wanderer";
  
  const { courage = 0, wisdom = 0, compassion = 0, honor = 0 } = emotionalState;
  
  if (courage > 7 && honor > 7) return "Noble Hero";
  if (wisdom > 7 && compassion > 7) return "Wise Mentor";
  if (courage > 7 && compassion < 3) return "Fierce Warrior";
  if (wisdom > 7 && honor < 3) return "Cunning Strategist";
  if (compassion > 7) return "Compassionate Guardian";
  if (honor > 7) return "Righteous Paladin";
  
  return "Complex Anti-Hero";
}

function getEndingType(stats: any): string {
  if (!stats) return "Mysterious Journey";
  
  const { totalDecisions = 0, moralChoices = 0, pragmaticChoices = 0 } = stats;
  
  if (moralChoices > pragmaticChoices * 2) return "Heroic Triumph";
  if (pragmaticChoices > moralChoices * 2) return "Pragmatic Victory";
  if (totalDecisions > 20) return "Epic Saga";
  
  return "Bittersweet Redemption";
}
