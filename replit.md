# CineRole - Bleeding-Edge Cinematic Narrative Engine

## Overview

CineRole is a revolutionary AAA-caliber cinematic narrative operating system that transforms iconic films into emotionally intelligent, second-person interactive experiences. This isn't just storytelling—it's myth-making. Players don't simulate a story; they forge living legends from their soul and the world's memory, with advanced systems for emotional tracking, butterfly effects, generational echoes, and archetype evolution.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: Zustand with persistence for game state
- **UI Framework**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with cinema-themed color palette
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Pattern**: RESTful API with JSON responses
- **Development**: Hot module replacement via Vite middleware
- **Middleware**: Custom logging, error handling, and request processing

### Data Storage Solutions
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL with persistent storage
- **Schema**: Type-safe database schema with Zod validation
- **Storage Implementation**: DatabaseStorage class for all data operations
- **Migrations**: Drizzle Kit for database schema management

## Key Components

### Database Schema
- **Movies**: Core movie metadata (title, genre, description, year, image)
- **Stories**: Interactive narratives linked to movies with scene data
- **Players**: User profiles with initials and current story tracking
- **Story Progress**: Individual player progress through stories with emotional state
- **Decisions**: Historical record of player choices with emotional impact

### API Endpoints
- Movie catalog management (`/api/movies`)
- Story retrieval and navigation (`/api/stories`)
- Player progress tracking (`/api/players/{id}/progress`)
- Decision submission and processing (`/api/stories/{id}/decisions`)

### Frontend Pages
- **Home**: Hero section with featured content and movie selection
- **Library**: Movie catalog with filtering and sorting capabilities
- **Story**: Interactive story experience with decision-making interface
- **API Integration**: Developer tools and integration documentation

### Core Features
- **Emotional State System**: Real-time tracking of player emotions
- **Decision Engine**: Choice-based narrative progression with consequences
- **Progress Tracking**: Persistent player progress across sessions
- **Dynamic Content**: Scene-based storytelling with branching paths

## Data Flow

1. **Story Initialization**: Player selects movie → Loads associated stories → Creates/retrieves progress
2. **Scene Progression**: Current scene displayed → Player makes choice → Decision recorded → Emotional state updated → Next scene loaded
3. **State Persistence**: All progress automatically saved to database and local storage
4. **Real-time Updates**: UI updates reflect immediate consequences of player decisions

## Monetization System

### Credits-Based Model (Inspired by Replit)

**Free Explorer Plan**
- 100 Credits monthly (resets each month)
- Access to 4 beloved American classics (free forever)
- Up to 10 scenes per story 
- Basic emotional tracking and director styles

**Credit Packages**
- **Starter Pack**: 250 Credits for $4.99 (2.5x value)
- **Creator Pack**: 600 Credits for $9.99 (6x value) - Most Popular
- **Legend Pack**: 1,500 Credits for $19.99 (15x value)

**Credit Usage Pricing**
- **Premium Movie Access**: 25 Credits per movie unlock
- **Director Style Selection**: 10 Credits per premium style
- **Custom Choice Creation**: 5 Credits per "Forge Your Own Path"
- **Voice Acting & Audio**: 20 Credits per story session
- **Custom Movie Creation**: 50 Credits per AI-generated movie

**Free Credit Earning**
- **Daily Login**: 2 Credits per day
- **Story Completion**: 5 Credits bonus per finished story
- **Community Reviews**: 3 Credits per helpful movie review
- **Referrals**: 50 Credits per new user signup

### Technical Implementation
- **Database Schema**: Enhanced player model with credits tracking
- **Transaction System**: Complete credit transaction history
- **API Integration**: RESTful credit management endpoints
- **Frontend Components**: Credits display, purchase flow, transaction history

## External Dependencies

### Core Libraries
- **@tanstack/react-query**: Server state management and caching
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **wouter**: Lightweight client-side routing
- **stripe**: Payment processing and subscription management
- **@stripe/react-stripe-js**: Stripe React components
- **@stripe/stripe-js**: Stripe JavaScript SDK

### UI Components
- **@radix-ui/***: Accessible UI primitives for consistent design
- **class-variance-authority**: Type-safe CSS class generation
- **tailwindcss**: Utility-first CSS framework

### Development Tools
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast JavaScript bundler for production builds
- **vite**: Development server with hot module replacement

## Deployment Strategy

### Development Environment
- **Replit Integration**: Configured for Replit development environment
- **Hot Reloading**: Vite middleware provides instant feedback
- **Database**: Uses environment variable for database connection
- **Port Configuration**: Runs on port 5000 with external port 80

### Production Build
- **Frontend**: Vite builds optimized static assets to `dist/public`
- **Backend**: ESBuild bundles server code for Node.js execution
- **Database**: Drizzle migrations ensure schema consistency
- **Deployment**: Autoscale deployment target with build commands

### Environment Configuration
- **DATABASE_URL**: Required environment variable for PostgreSQL connection
- **NODE_ENV**: Controls development vs production behavior
- **REPL_ID**: Enables Replit-specific development features

## Enhanced Narrative Systems

### Advanced Features
- **Director Style Selection**: Nolan, Tarantino, Malick, Kubrick cinematography styles
- **Player Archetype Evolution**: Martyr, Tyrant, Ghost, Redeemer progression tracking
- **Butterfly Effect Engine**: Short-term, long-term, and generational consequences
- **Enhanced Emotional States**: 8-dimensional emotional tracking (suspicion, trust, determination, fear, confidence, honor, influence, reputation)
- **Moral Weight System**: Light, heavy, and legendary choices with lasting impact
- **Internal Monologue**: "Voice of the Myth" second-person narrative
- **Atmospheric Immersion**: Weather, sounds, temperature, lighting, mood tracking
- **Cinematic Cuts**: Scene-ending quotes and transitions

### Narrative Engine Pages
- **Myth-maker Setup**: Complete story configuration with director styles and formats
- **Enhanced Story Experience**: Immersive scenes with atmospheric details and archetype tracking
- **Living Legend Progress**: Advanced stats including legendary acts and generational impact

## Changelog

```
Changelog:
- June 26, 2025. Initial setup - Basic movie roleplay system
- June 26, 2025. Enhanced to bleeding-edge narrative engine with director styles, archetypes, butterfly effects, and advanced emotional intelligence systems
- June 26, 2025. Added database integration with PostgreSQL for persistent data storage
- June 26, 2025. Added custom movie creation feature with 4 rich choices plus player custom input capability
- June 26, 2025. Implemented AI-powered dynamic story generation with OpenAI integration for intelligent content creation
- June 26, 2025. Added director style and story format selection to custom movie creation with 6 director styles (Nolan, Tarantino, Malick, Kubrick, Scorsese, Wright) and 6 story formats (Original, Sequel, Prequel, Remake, Alternate Universe, Spin-off)
- June 26, 2025. Implemented IMMERSION LOCK protocols for narrative engine - all storytelling now uses cinematic realism with literary depth, never referencing artificial elements, building trust through silence and subtext
- June 26, 2025. Added three-layer narrative architecture: Live Novel Mode (second-person literary prose), Cinematic Scene Mode (director-specific visual language with performance subtext), and Interactive Game Layer (deep character engagement with personal questions and scenario exploration)
- June 26, 2025. Implemented Immersive Story Mood Palette system with dynamic color schemes that respond to emotional states and director styles - interface colors shift in real-time based on 8-dimensional emotional tracking
- June 26, 2025. Enhanced mood palette system with atmospheric effects, cinematic particles, and emotional journey demonstration featuring 7-scene hero's arc with automatic transitions between emotional states
- June 26, 2025. Fixed dropdown menu text visibility issues in mood palette system - added comprehensive CSS selectors to ensure proper contrast and readability while maintaining mood integration
- June 26, 2025. Enhanced movie card visibility in Cinematic Library - movie titles and genres now display immediately with elegant golden hover effects and permanent gradient backgrounds for optimal readability
- June 26, 2025. Implemented comprehensive Cinematic Audio System with voice acting, dynamic soundscapes, and director-specific audio profiles - includes Web Audio API synthesis, speech synthesis for character dialogue, emotional audio mixing, and dedicated audio demo page with full controls
- June 26, 2025. Fixed and enhanced voice synthesis system with comprehensive voice testing controls, improved browser compatibility, and proper voice loading - confirmed working with 176+ system voices and real-time speech generation
- June 26, 2025. Fixed "Begin Your Legend" button functionality with comprehensive debugging - resolved player creation logic, story progress validation, and story loading routing issues for seamless custom movie to interactive story transition
- June 26, 2025. Implemented dynamic story continuation system - fixed premature story endings by adding AI-powered next scene generation, enhanced story structure requirements for 8-12 scene narratives, and integrated proper scene progression to prevent "Story Complete" after single interactions
- June 26, 2025. Fixed choice generation and text visibility issues - resolved AI prompt templates to generate exactly four distinct choices instead of one, upgraded to GPT-4o model, improved text contrast and readability across all choice components with enhanced CSS styling and proper color schemes
- June 26, 2025. Fixed AI JSON parsing errors preventing custom movie creation - resolved markdown code block handling in AI responses, updated all AI service methods to GPT-4o model, and ensured proper JSON extraction from AI-generated content
- June 26, 2025. Enhanced interface text visibility across all components - fixed invisible button text in example sections, improved contrast ratios for all interactive elements, and added comprehensive CSS rules to ensure readable text throughout the application
- June 26, 2025. Fixed choice button formatting and layout issues - resolved text overlap in decision choices, improved spacing and visual hierarchy, and enhanced button height to properly display both choice text and descriptions
- June 26, 2025. Resolved story freezing after choice selection - fixed loading state management, added proper timeout handling for AI scene generation, improved error handling, and ensured smooth transitions between story scenes
- June 26, 2025. Implemented Player Vision HUD system - added comprehensive top-screen display showing emotional state tracking, player statistics, story progress, archetype status, and real-time legend progression with visual indicators and progress bars
- June 26, 2025. Removed immersive mood palette and atmospheric effects system - cleaned up Story Atmosphere panels, mood transition overlays, and dynamic color schemes to simplify the interface and focus on core narrative experience
- June 26, 2025. Removed Player Vision HUD system - eliminated the comprehensive top-screen status display showing emotional states, player statistics, and archetype progression to create a cleaner, more focused narrative interface
- June 26, 2025. Removed AI Story Director component - eliminated the "What legend will you forge?" analysis panel showing choice breakdowns and character insights to streamline the story interface further
- June 26, 2025. Removed emotional state tracking displays - eliminated "Your Legend's Essence" progress bars, archetype progression indicators, and "Your Living Legend" statistics panel to create a completely clean narrative interface focused solely on story content
- June 26, 2025. Final interface cleanup - completely removed "What legend will you forge?" choice analysis section from story scenes, leaving only pure narrative content, atmospheric details, and cinematic cuts for maximum immersion
- June 26, 2025. Resolved persistent loading screen freeze - implemented cache bypass with timestamp-based query functions, added error handling for missing scene data, and eliminated infinite 304 response loops that prevented story progression
- June 26, 2025. Fixed loading freeze after first choice - implemented automatic page refresh mechanism with 1-second delay when scene data becomes stale, ensuring smooth story progression from scene to scene without manual intervention
- June 26, 2025. Resolved React hooks violation crash - eliminated conditional useEffect usage that was causing "Rendered more hooks than during the previous render" error, replaced with simple "Continue Story" button for scene transitions
- June 26, 2025. Fixed missing choice display issue - restored the 4-choice selection interface in enhanced story scene component that was accidentally removed, ensuring players can see and select from available story choices
- June 26, 2025. Implemented automatic story progression - eliminated manual "Continue Story" button requirement, stories now automatically advance to next scene after each choice without user intervention
- June 26, 2025. Fixed automatic progression freezing issue - implemented direct cache updates using React Query setQueryData to immediately display new scenes without waiting for API refetch, eliminating loading screen freeze after choice selection
- June 26, 2025. Resolved React hooks violation crashes - completely rebuilt story page component with proper hook ordering, eliminated conditional useEffect usage, and implemented clean automatic progression system using useEffect with autoRefreshTrigger state for seamless story flow
- June 26, 2025. Fixed story progression and decision recording - resolved player ID lookup issue preventing choice submission, added updateStory database method for scene persistence, corrected scene parsing from JSON strings, and implemented proper scene advancement logic for continuous story flow without page reloads
- June 26, 2025. Added custom user choice input system - integrated "Forge Your Own Path" button allowing players to create personalized story choices with custom text and descriptions, enhanced with AI processing for emotional impact calculation and seamless integration with existing choice system
- June 26, 2025. Fixed button text visibility issues - resolved invisible text on custom choice buttons by adding proper text color classes and contrast ratios for optimal readability across all interactive elements
- June 26, 2025. Enhanced custom choice input form text visibility - added white text colors with gray placeholders for input and textarea fields, ensuring proper contrast and readability in the custom choice creation form
- June 26, 2025. Implemented automatic scroll-to-top behavior - added smooth scrolling to page top when story scenes advance, ensuring users start reading each new scene from the beginning rather than staying at the choice section
- June 26, 2025. Fixed persistent movie card text visibility issues - rebuilt movie card component with inline styles, dark background containers, high z-index values, and fallback text to ensure movie titles and genres always display properly in the Cinematic Library interface
- June 26, 2025. Implemented comprehensive monetization system with Stripe subscription integration - added three-tier subscription model (Viewer/Director/Auteur), full payment processing with webhooks, subscription management interface, database schema enhancements for subscription tracking, and feature access control system based on subscription tiers
- June 26, 2025. Completed subscription access control implementation - added subscription gates throughout application, restricted movie library to 3 classics for free users with premium preview section, implemented custom movie creation restrictions, added subscription tier badge in header, and created comprehensive upgrade prompts with seamless monetization flow
- June 26, 2025. Collapsed filter view interface - transformed multi-row genre button layout into single-line dropdown system with compact Genre and Sort dropdowns, improved space efficiency while maintaining full filtering functionality
- June 26, 2025. Fixed React markup validation error - resolved nested anchor tag warning in header navigation by replacing nested `<a>` elements with `<span>` elements inside wouter Link components
- June 26, 2025. Updated free plan to 5 popular American movies - replaced previous selection with The Shawshank Redemption, Forrest Gump, It's a Wonderful Life, Back to the Future, and Titanic based on mass market popularity research, updated subscription page descriptions and access control logic
- June 26, 2025. Fixed duplicate movie entries and redesigned movie cards - removed duplicate Forrest Gump entry, eliminated all white colors from movie card layout, implemented dark cinematic theme with cinema-gold accents and proper typography using Playfair Display for titles
- June 26, 2025. Refined free plan to 4 beloved American classics - removed "It's a Wonderful Life", finalized selection as The Shawshank Redemption, Forrest Gump, Back to the Future, and Titanic with high-quality traditional movie poster styling
- June 26, 2025. Completed Stripe integration with real payment processing - configured actual price IDs from user's Stripe dashboard (Director: price_1ReIlBASc3jVoAA3x4X6maKS, Auteur: price_1ReImKASc3jVoAA3pu5CMlsk), fixed infinite re-render loop in player initialization, and verified successful subscription creation with live Stripe API
- June 26, 2025. Fixed missing client secret issue preventing Stripe payment form display - implemented automatic payment intent creation when Stripe doesn't auto-generate one, ensuring reliable payment processing flow with real client secrets (pi_3ReJPxASc3jVoAA33vfMEnW4_secret_C5HqkOjVzIyUNtiJ0s21uwlqv confirmed working)
- June 27, 2025. Implemented comprehensive credits-based monetization system inspired by Replit - replaced subscription tiers with flexible credit packages ($4.99-$19.99), added credit transaction tracking, created credits display component with compact header integration, implemented credit-based movie access (25 credits per premium movie), enhanced free plan to 10 scenes per movie with 4 beloved classics, and completed database migration with credit management API endpoints
- June 27, 2025. Launched Community Hub with Cinerole Studio and Cinerole Theater - created professional story creation mod tool with director styles and genre selection, implemented story sharing platform with premieres and community interactions, added comprehensive database schema for community stories, likes, premieres, and collaborations, integrated full-featured story creation workflow with AI assistance, and added community navigation to header with Star icon
- June 27, 2025. Completed Community Hub functionality - fixed story creation database association issues by implementing proper creator ID handling, resolved button interaction problems by adding onClick handlers with toast notifications, confirmed full workflow from story creation to display with Edit/Test button functionality, and validated complete Community Hub operational status
- June 27, 2025. Implemented full story edit functionality - added dynamic form mode switching between create/edit states, created PUT endpoint for story updates, integrated form pre-population with existing story data, added cancel edit functionality with proper state management, confirmed successful story editing workflow with live database updates and cache refresh
- June 27, 2025. Fixed custom choice flow stopping issue - resolved JSON parsing errors in AI service by implementing robust JSON cleaning (smart quote normalization, trailing comma removal, quote standardization), enhanced fallback scene structure with 4 proper choices instead of 2, added comprehensive debug logging for AI response processing, and improved error handling to ensure story progression continues after custom player choices
- June 27, 2025. Implemented comprehensive "Who Are You?" character identity system at story beginning - added AI-powered identity generation based on previous player choices, created character identity selection interface with 4 personalized options plus custom identity creation, integrated identity persistence in database schema, added API endpoints for identity management, and seamlessly integrated identity selection into story flow before narrative begins
- June 27, 2025. Enhanced automatic story progression system - eliminated delays and loading screens after choice selection, implemented immediate cache updates for both story scenes and progress tracking, replaced page reloads with instant state updates in test mode, added automatic scroll-to-top behavior for seamless scene transitions, ensuring stories flow continuously without manual intervention after each player choice
- June 27, 2025. Implemented comprehensive Director Color Palette system - created 6 unique director visual themes (Nolan: cool blue-grays, Tarantino: reds/yellows, Malick: earth tones, Kubrick: monochrome, Scorsese: warm browns, Wright: purple/electric), added CSS custom properties and utility classes for dynamic theming, integrated palette application in story interface based on selected director style, enhanced database schema with directorStyle field for stories, ensuring each custom movie applies its director's signature visual language throughout the entire interactive experience
- June 28, 2025. Fixed critical "Begin Your Legend" button functionality - resolved missing `/api/players` GET endpoint that was causing HTML responses instead of JSON, added `getPlayers()` method to storage interface and implementation, enhanced button with loading states and detailed error handling, confirmed complete workflow from custom movie creation through character identity selection to interactive story experience
- June 28, 2025. Fixed main page "Start Generation Process" navigation issue - resolved enhanced narrative engine button redirecting to custom movie page instead of properly starting story generation, implemented URL parameter passing system to transfer 4-step configuration (movie, director, format, mode) from main page to custom movie page, added automatic form population and generation trigger based on URL parameters, eliminated redundant custom movie configuration flow for seamless user experience from main page selection to interactive story
- June 28, 2025. Removed hamburger menu and implemented full navigation interface - transformed mobile-hidden navigation to always-visible full menu with responsive design, optimized header layout for all screen sizes with appropriate text scaling and spacing, ensured all navigation links (Library, Create Custom, Community Hub, My Stories, Credits, API Integration) remain accessible on all devices without hamburger menu interaction
- June 28, 2025. Fixed button text visibility in character identity selection - resolved invisible text issue in "Create Your Own Identity" button by replacing outline style with solid gold background and black text, ensuring maximum contrast and readability in all lighting conditions
- June 28, 2025. Fixed critical React hooks violation causing app crashes - completely reorganized story page component to ensure all hooks (useState, useEffect, useQuery, useMutation) are declared at the very top before any conditional logic or early returns, eliminating "Rendered more hooks than during the previous render" error and ensuring stable component rendering
- June 28, 2025. Fixed "Scene not found" error after character identity selection - implemented automatic opening scene generation system by adding `/api/stories/:storyId/generate-opening` endpoint and frontend logic to detect empty stories and trigger AI-powered opening scene creation using character identity context, ensuring smooth transition from identity selection to interactive story experience
- June 28, 2025. Fixed infinite API loop freeze after character identity selection - resolved "Beginning your legend..." endless loading screen by implementing proper state management with isGeneratingOpening flag, preventing infinite mutations, and using page reload after successful opening scene generation for stable story initialization
- June 28, 2025. Implemented reliable "Begin Your Legend" button solution - replaced automatic scene generation with manual button click to prevent infinite loops, simplified page refresh mechanism using window.location.reload() after 1-second delay, ensuring smooth transition from character identity selection to interactive story experience
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
Enhanced vision: AAA-caliber cinematic narrative engine that creates living legends rather than simple stories.
```