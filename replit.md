# EduAI Platform

## Overview

EduAI is a comprehensive educational platform designed to serve students, teachers, and parents with AI-powered learning tools. The platform features personalized learning paths, intelligent content creation, wellness monitoring, and real-time progress tracking. Built as a full-stack TypeScript application with React frontend and Express backend.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state, React hooks for local state
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Authentication**: Session-based with bcrypt password hashing
- **API Design**: RESTful endpoints with JSON responses

### Development Environment
- **Platform**: Replit with Node.js 20, Web, and PostgreSQL 16 modules
- **Hot Reload**: Vite dev server with runtime error overlay
- **Package Manager**: npm with lock file for dependency consistency

## Key Components

### Database Schema (shared/schema.ts)
- **Users**: Multi-role system (student/teacher/parent) with profile management
- **Learning Paths**: Personalized educational journeys with progress tracking
- **Assignments**: Task management with grading and feedback systems
- **Achievements**: Gamification elements with badges and rewards
- **Wellness Check-ins**: Mental health and well-being monitoring
- **Classes**: Classroom organization and student-teacher relationships
- **Activities**: Learning interaction tracking
- **Messages**: Communication system between platform users

### User Portals
1. **Student Portal**: 
   - Personalized learning paths with AI recommendations
   - Assignment tracking and submission
   - Educational games and interactive content
   - AI tutoring assistant
   - Wellness check-ins and progress achievements

2. **Teacher Portal**:
   - AI-powered content creation tools
   - Class overview with performance analytics
   - Student attention monitoring and early intervention alerts
   - Assignment creation and grading workflows

3. **Parent Portal**:
   - Child progress monitoring and academic reports
   - Communication tools with teachers
   - Wellness overview and alerts
   - Meeting scheduling and messaging systems

### Accessibility Features
- High contrast mode toggle
- Adjustable font sizing (12px to 24px)
- Keyboard navigation support
- Screen reader compatibility
- ARIA labels and semantic HTML structure

## Data Flow

1. **Authentication Flow**: User registration/login → Session creation → Role-based portal routing
2. **Learning Path Flow**: AI analysis → Personalized recommendations → Progress tracking → Achievement unlocks
3. **Assignment Flow**: Teacher creation → Student assignment → Submission → AI-assisted grading → Feedback delivery
4. **Wellness Flow**: Regular check-ins → Data analysis → Parent/teacher alerts → Intervention recommendations
5. **Communication Flow**: Cross-role messaging → Real-time notifications → Meeting scheduling → Progress reports

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **drizzle-orm**: Type-safe database ORM with schema management
- **@anthropic-ai/sdk**: AI integration for content generation and tutoring
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **react-hook-form**: Form validation and management
- **bcrypt**: Password hashing and security

### Development Tools
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast JavaScript bundler for production builds
- **tailwindcss**: Utility-first CSS framework
- **@replit/vite-plugin-***: Replit-specific development enhancements

## Deployment Strategy

### Development Environment
- **Command**: `npm run dev` - Starts development server with hot reload
- **Port**: 5000 (mapped to external port 80)
- **Database**: Auto-provisioned PostgreSQL instance via Replit

### Production Build
- **Build Command**: `npm run build` - Compiles frontend and backend
- **Frontend**: Vite builds to `dist/public` directory
- **Backend**: esbuild bundles to `dist/index.js`
- **Start Command**: `npm run start` - Runs production server

### Database Management
- **Schema**: Defined in TypeScript with Drizzle ORM
- **Migrations**: `npm run db:push` applies schema changes
- **Connection**: Environment variable `DATABASE_URL` required

### Replit Configuration
- **Modules**: nodejs-20, web, postgresql-16
- **Deployment**: Autoscale target with build/run commands
- **Port Mapping**: Internal 5000 → External 80
- **Workflow**: Parallel execution with health checks

## Changelog

- June 27, 2025: Updated shop with comprehensive item categories and proper filtering
  - Replaced old repeated shop items with comprehensive categories from user specifications
  - Added 6 distinct categories: Avatar Customization, Learning Boosters, Themed Study Packs, Wellness Enhancements, Achievement Badges, Social Celebration Tokens
  - Implemented proper category filtering so items are sorted into their respective sections
  - Fixed API endpoints to use storage system instead of hardcoded items
  - Updated shop interface with clean tab navigation for all categories
- June 25, 2025: Enhanced gamification system with EduCoins, virtual item shop, and topic-specific lessons
  - Added comprehensive virtual currency system (EduCoins, Gems, Hearts, Streaks)
  - Implemented full-featured item shop with avatar customization, learning boosters, themed packs, wellness rewards, achievement badges, and social sharing items
  - Created topic-specific lesson content with adaptive elements and difficulty progression
  - Enhanced lesson player with real-time progress tracking, booster integration, and reward systems
  - Added currency display component showing user progress and achievements
  - Fixed AI interaction API endpoints and improved fallback responses
  - Consolidated dashboard layout from 6 to 5 tabs for streamlined navigation
  - Combined "Learning Paths" and "AI Learning Path" into unified learning section with side-by-side layout
  - Combined "Smart Scheduler" and "Study Planner" into unified "Schedule & Planning" section with side-by-side layout and integrated rewards
  - Created comprehensive sidebar with 11 sections: Learning Paths, Assignment and lessons, Games, Assessment, Progress and achievement, AI tutor, Wellness, Join Class, Schedule and planning, Story adventures, Progress and stats
  - Modified home screen to show all portals when not logged in, and only user's specific portal when logged in
  - Renamed "EduShop" to "Recommendations" in learning paths and resources
  - Implemented functional assignment start system with interactive question interface
  - Created fully functional learning games: Bingo (math terms matching), Pictionary (drawing and guessing), Crossword (educational puzzle), and Jeopardy (quiz show format)
  - Removed Friends & Social section to streamline the experience
  - Created comprehensive WellnessHub with daily check-ins and mood tracking
- June 20, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.