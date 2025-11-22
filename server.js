import 'dotenv/config';
import express from 'express';
import { initializePinecone } from './lib/pinecone.js';
import validateRouter from './routes/validate.js';
import embedRouter from './routes/embed.js';

/**
 * SwipeSense JSON Validator Microservice
 * Node.js + Express + LangChainJS + OpenAI + Pinecone + Zod
 */

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`\n📨 ${req.method} ${req.path}`);
  next();
});

/**
 * Health check endpoint
 * GET /health
 */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'SwipeSense JSON Validator is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * Root endpoint - API information
 */
app.get('/', (req, res) => {
  res.json({
    service: 'SwipeSense JSON Validator',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health - Check service health',
      validate: 'POST /validate - Validate and fix JSON against clothing item schema',
      embed: 'POST /embed - Generate embedding from validated JSON',
      insert: 'POST /insert - Insert validated JSON + embedding into Pinecone',
      search: 'POST /search - Search for similar items in Pinecone'
    },
    documentation: 'See README.md for detailed usage'
  });
});

// Mount route handlers
app.use('/validate', validateRouter);
app.use('/embed', embedRouter);
// The /insert and /search routes are handled within embedRouter
app.use('/insert', embedRouter);
app.use('/search', embedRouter);

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

/**
 * Global error handler
 */
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

/**
 * Initialize services and start server
 */
async function startServer() {
  try {
    console.log('\n🚀 Starting SwipeSense JSON Validator...\n');
    
    // Validate required environment variables
    const requiredEnvVars = [
      'OPENAI_API_KEY',
      'PINECONE_API_KEY',
      'PINECONE_INDEX'
    ];
    
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    
    // Initialize Pinecone
    await initializePinecone();
    
    // Start Express server
    app.listen(PORT, () => {
      console.log(`\n✅ Server running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`📍 API info: http://localhost:${PORT}/`);
      console.log('\n🎯 Ready to accept requests!\n');
    });
    
  } catch (error) {
    console.error('\n❌ Failed to start server:', error.message);
    console.error('Please check your .env configuration and try again.\n');
    process.exit(1);
  }
}

// Start the server
startServer();
