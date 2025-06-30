// Example configuration for local development
// Copy this to config.js and update with your values

export const config = {
  // Database Configuration
  database: {
    url: process.env.DATABASE_URL || "postgresql://username:password@localhost:5432/eduaidb"
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    host: "0.0.0.0"
  },
  
  // Environment
  env: process.env.NODE_ENV || "development",
  
  // AI Service Keys (Optional - for AI features)
  ai: {
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_AI_API_KEY
  },
  
  // Session Secret (for production)
  session: {
    secret: process.env.SESSION_SECRET || "dev-secret-key"
  }
}; 