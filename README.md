# EduAI - AI-Powered Learning Platform

A comprehensive educational platform that adapts to unique learning needs, identifies challenges, and provides targeted support for students, teachers, and parents.

## Features

- **Student Portal**: Personalized learning paths, AI tutor, educational games
- **Teacher Portal**: Class management, AI-powered content creation, student analytics
- **Parent Portal**: Progress tracking, communication tools, mental health resources
- **AI-Powered**: Intelligent tutoring and adaptive learning paths
- **Gamified**: Engaging rewards system and interactive content
- **Analytics**: Real-time progress tracking and insights
- **Accessible**: Designed for all learning abilities

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database (or Neon database for cloud)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   export DATABASE_URL="your_database_connection_string"
   ```

4. Run database migrations:
   ```bash
   npm run db:push
   ```

### Running Locally

#### Option 1: Single Server (Recommended)
The app runs as a single server that serves both the API and client:

```bash
npm run dev:localhost
```

Then open your browser to: `http://localhost:5000`

#### Option 2: Separate Client and Server
Run the client and server separately for development:

```bash
# Terminal 1 - Server
npm run dev:server

# Terminal 2 - Client  
npm run dev:client
```

Then open your browser to: `http://localhost:3000`

#### Option 3: Concurrent Development
Run both client and server simultaneously:

```bash
npm run dev:concurrent
```

### Testing the Setup

To verify the app is running correctly:

1. Start the server: `npm run dev:localhost`
2. Open your browser to `http://localhost:5000`
3. You should see the EduAI homepage with portal options
4. The app should be fully functional with all features

### Available Scripts

- `npm run dev` - Start development server (Replit optimized)
- `npm run dev:localhost` - Start development server for localhost
- `npm run dev:client` - Start Vite dev server only
- `npm run dev:server` - Start Express server only
- `npm run dev:concurrent` - Run both client and server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - TypeScript type checking
- `npm run db:push` - Push database schema changes

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (required)
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `OPENAI_API_KEY` - OpenAI API key (optional, for AI features)
- `ANTHROPIC_API_KEY` - Anthropic API key (optional, for AI features)
- `GOOGLE_AI_API_KEY` - Google AI API key (optional, for AI features)

## Project Structure

```
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── contexts/    # React contexts
│   │   ├── hooks/       # Custom hooks
│   │   └── lib/         # Utilities
├── server/          # Express backend
│   ├── routes.ts    # API routes
│   ├── storage.ts   # Database operations
│   └── ai-service.ts # AI integration
├── shared/          # Shared types and schemas
└── attached_assets/ # Static assets
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Express.js, TypeScript, Drizzle ORM
- **Database**: PostgreSQL (Neon)
- **AI**: OpenAI, Anthropic Claude, Google Gemini
- **Authentication**: Passport.js with session management
- **UI Components**: Radix UI, Lucide React icons

## Development

The app is configured to work both in Replit and localhost environments. The configuration automatically detects the environment and adjusts accordingly.

For local development, the app will be available at `http://localhost:5000` by default.

### Troubleshooting

- **Port already in use**: The server will automatically retry on the same port after 2 seconds
- **Database connection issues**: Make sure your `DATABASE_URL` is correctly set
- **AI features not working**: Ensure your AI API keys are set in environment variables
- **Hot reload not working**: Try running with `npm run dev:concurrent` for separate client/server setup 