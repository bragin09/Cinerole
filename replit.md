# CineRole - Compressed replit.md

## Overview
CineRole is a revolutionary AAA-caliber cinematic narrative operating system that transforms iconic films into emotionally intelligent, second-person interactive experiences. It enables players to forge living legends from their soul and the world's memory, incorporating advanced systems for emotional tracking, butterfly effects, generational echoes, and archetype evolution. Features AI-generated soundtracks powered by Mubert API for immersive cinematic audio experiences. The business vision is to create a new category of interactive entertainment, moving beyond traditional storytelling to myth-making, with high market potential as a premium, credit-based gaming platform.

## User Preferences
Preferred communication style: Simple, everyday language.
Enhanced vision: AAA-caliber cinematic narrative engine that creates living legends rather than simple stories.

## System Architecture

### UI/UX Decisions
- **Framework**: React with TypeScript.
- **Components**: shadcn/ui components built on Radix UI primitives for accessible and consistent design.
- **Styling**: Tailwind CSS with a cinema-themed color palette, featuring dark cinematic themes and cinema-gold accents.
- **Typography**: Playfair Display for titles.
- **Design Philosophy**: Focus on cinematic realism and literary depth, avoiding artificial elements. Clean narrative interface without excessive HUD elements or mood palettes, prioritizing pure narrative content and atmospheric details.
- **Dialogue Presentation**: Chat-style formatting with visual dialogue bubbles, cinema-gold styling, message circle icons, and distinct formatting. Character headshot icons with unique color-coded avatars and SVG representations for visual balance.

### Technical Implementations
- **Frontend**: React with TypeScript, Wouter for routing, Zustand for state management. Vite for build and development.
- **Backend**: Node.js with Express.js for RESTful API.
- **Database**: PostgreSQL with Drizzle ORM for type-safe schema management and persistent storage.
- **Core Features**:
    - **Emotional State System**: Real-time tracking of player emotions.
    - **Decision Engine**: Choice-based narrative progression with consequences.
    - **Progress Tracking**: Persistent player progress.
    - **Dynamic Content**: Scene-based storytelling with branching paths.
    - **Monetization**: Credits-based model (similar to Replit) for premium movie access, director styles, custom choice creation, and voice acting.
    - **Admin System**: Dark-themed login/signup, admin dashboard, user management, access control, and unlimited credits for testing.

### Feature Specifications
- **Enhanced Narrative Systems**:
    - **Director Style Selection**: Cinematic styles (e.g., Nolan, Tarantino, Malick, Kubrick).
    - **Player Archetype Evolution**: Progression tracking for archetypes like Martyr, Tyrant, Ghost, Redeemer.
    - **Butterfly Effect Engine**: Short-term, long-term, and generational consequences of choices.
    - **Advanced Emotional States**: 8-dimensional emotional tracking.
    - **Moral Weight System**: Choices with light, heavy, and legendary impact.
    - **Internal Monologue**: "Voice of the Myth" second-person narrative.
    - **Atmospheric Immersion**: Dynamic elements like weather, sounds, temperature, lighting, mood.
    - **Cinematic Cuts**: Scene-ending quotes and transitions.
    - **Custom Choice Creation**: Players can create personalized story choices.
    - **CINEROLE AI Engine**: Revolutionary cinematic roleplay engine with extreme detail prompting. Transforms stories into ultra-immersive, camera-aware narrative simulations with film-quality language, pacing, and tone. Features detailed scene structure with filmic setup, character dialogue performance, environmental shifts, and cinematically embedded choices.
    - **VoiceScene System**: Cinematic character conversations with AI-generated dialogue and ElevenLabs voice synthesis. Includes character depth, memory simulation, and casual conversation enhancements.
    - **Mubert AI Soundtracks**: Credit-based AI music generation system that creates scene-specific cinematic soundtracks using Mubert API. Features immediate generation, scene caching, and integrated audio player.
    - **Timeline Selection**: For "Original Story" format, users can choose specific starting points.

### System Design Choices
- **Data Flow**: Player selects movie → Loads story → Player makes choice → Decision recorded, emotional state updated → Next scene loaded → Mubert soundtrack generated based on scene context. All progress is persistent.
- **API Endpoints**: Comprehensive endpoints for movie management, story retrieval, player progress, decision submission, and Mubert soundtrack generation.
- **Soundtrack Generation**: Mubert API v3 integration with proper authentication, async track polling, and scene-specific caching.
- **Deployment**: Configured for Replit development, with optimized production builds using Vite (frontend) and ESBuild (backend).

## External Dependencies

- **@tanstack/react-query**: Server state management and caching.
- **@neondatabase/serverless**: PostgreSQL database connection.
- **drizzle-orm**: Type-safe database operations.
- **wouter**: Lightweight client-side routing.
- **stripe**: Payment processing and subscription management (including `@stripe/react-stripe-js` and `@stripe/stripe-js`).
- **@radix-ui/***: Accessible UI primitives.
- **class-variance-authority**: Type-safe CSS class generation.
- **tailwindcss**: Utility-first CSS framework.
- **tsx**: TypeScript execution for development.
- **esbuild**: Fast JavaScript bundler.
- **vite**: Development server.
- **OpenAI**: For AI-powered dynamic story generation, custom choice processing, and narrative enhancements (e.g., GPT-4o model).
- **ElevenLabs**: For voice synthesis in the VoiceScene system.
- **Mubert AI**: For AI-generated cinematic soundtracks and background music (replaced Suno AI).
```