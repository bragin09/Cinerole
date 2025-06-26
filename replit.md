# CineRole - Interactive Movie Roleplay System

## Overview

CineRole is an interactive cinema experience platform that transforms iconic films into emotionally immersive, second-person interactive stories. Players become central characters in living, evolving narratives shaped by their decisions, with real-time emotional state tracking and complex branching storylines.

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
- **Database**: PostgreSQL (configured for Neon Database)
- **Schema**: Type-safe database schema with Zod validation
- **Development Storage**: In-memory storage implementation for rapid prototyping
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

## External Dependencies

### Core Libraries
- **@tanstack/react-query**: Server state management and caching
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **wouter**: Lightweight client-side routing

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

## Changelog

```
Changelog:
- June 26, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```