import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import Database from './database';

// Import rate limiting middleware
import { 
  standardLimiter, 
  authLimiter, 
  sensitiveOpLimiter, 
  ipWhitelist 
} from './middleware/rateLimiter';

// Load environment variables
dotenv.config();

// Debug log to trigger restart
console.log('🔄 Backend starting on port 5000');
console.log('🔍 DEBUG: Using standard ports - Backend: 5000, Admin: 3000, Template: 3001');

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import siteRoutes from './routes/sites';
import propertyRoutes from './routes/properties';
import bookingRoutes from './routes/bookings';
import uploadRoutes from './routes/upload';
import contactRoutes from './routes/contact';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

const app = express();
// Use standard port 5000 for backend
const PORT = 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : [
    'http://localhost:3000',  // Admin dashboard
    'http://localhost:3001',  // Property template
    'http://localhost:3002',  // Alternative admin dashboard port
    'http://localhost:3004',  // Alternative admin dashboard port
    'http://localhost:3005',  // Alternative admin dashboard port
  ],
  credentials: true,
}));
app.use(morgan('combined'));
// Apply IP whitelist middleware (allows trusted IPs to bypass rate limits)
app.use(ipWhitelist);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Property Rental SaaS Backend API',
    version: '1.0',
    timestamp: new Date().toISOString(),
    routes: {
      health: '/health',
      api: '/api/*'
    }
  });
});

// API Routes with specific rate limits
// Auth endpoints get stricter rate limiting
app.use('/api/auth', authLimiter, authRoutes);

// User management gets sensitive operation limiter (password changes, etc.)
app.use('/api/users', sensitiveOpLimiter, userRoutes);

// Standard rate limits for most content APIs
app.use('/api/sites', standardLimiter, siteRoutes);
app.use('/api/properties', standardLimiter, propertyRoutes);
app.use('/api/bookings', standardLimiter, bookingRoutes);

// Upload has its own strict limiter to prevent abuse
app.use('/api/upload', sensitiveOpLimiter, uploadRoutes);

// Contact form has strict limiter to prevent spam
app.use('/api', authLimiter, contactRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown handling
let server: any = null;

function gracefulShutdown() {
  console.log('\n🔄 Received shutdown signal. Closing server gracefully...');
  if (server) {
    server.close(() => {
      console.log('✅ Server closed. Exiting process.');
      process.exit(0);
    });

    // If server hasn't closed in 10 seconds, force exit
    setTimeout(() => {
      console.error('⏱ Server close timed out after 10s. Forcing exit.');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

// Handle termination signals
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Start the server
async function startServer() {
  try {
    // Connect to database
    await Database.connect();
    console.log('✅ Connected to MySQL database successfully!');

    // Get the port from environment variables, or use the default value
    console.log('🔍 DEBUG: PORT variable is:', PORT);
    console.log('🔍 DEBUG: process.env.PORT is:', process.env.PORT);

    // Start the server
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`💚 Health check: http://localhost:${PORT}/health`);
      console.log(`🗄️  Database: Connected to MySQL`);
    });

    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please kill the existing process or use a different port.`);
        console.log(`💡 Try running: taskkill /F /IM node.exe`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;
