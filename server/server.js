const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// ─── Config ───
require('./config/firebase'); // Initialize Firebase Admin on startup

// ─── Services ───
const { fetchInitialSnapshot, connectBinanceWebSocket, closeBinanceConnection } = require('./services/market');

// ─── Routes ───
const marketRoutes = require('./routes/market');
const walletRoutes = require('./routes/wallet');
const webhookRoutes = require('./routes/webhook');

// ─── Middleware ───
const { errorHandler } = require('./middleware/errorHandler');

// ─── WebSocket ───
const { setupWSS, startBroadcastInterval, closeAllClients } = require('./ws/broadcast');

// ═══════════════════════════════════════════════════════
// APP SETUP
// ═══════════════════════════════════════════════════════

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Request Logging ───
app.use(morgan('short'));

// ─── CORS — Support multiple origins from .env ───
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
const allowedOrigins = corsOrigin.split(',').map(o => o.trim());

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(express.json());

// ─── Rate Limiting ───
// Enable if you're behind a reverse proxy (Heroku, Bluemix, AWS ELB, Nginx, Render, etc)
app.set('trust proxy', 1);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,            // 100 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});
app.use('/api/', apiLimiter);

// ─── Health Check ───
const startTime = Date.now();
app.get('/api/health', async (req, res) => {
  let firestoreStatus = 'Not Initialized';
  if (adminDb) {
    try {
      // Small test to check if we can actually reach Firestore
      await adminDb.collection('health_checks').doc('last_check').set({ timestamp: new Date().toISOString() });
      firestoreStatus = 'Connected ✅';
    } catch (e) {
      firestoreStatus = `Error ❌ (${e.message})`;
    }
  } else {
    firestoreStatus = 'Disabled/Mock Mode ❌';
  }

  res.json({
    status: 'ok',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    firebase: firestoreStatus,
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes ───
app.use('/api', marketRoutes);
app.use('/api', walletRoutes);
app.use('/api/webhook', webhookRoutes);

// ─── Global Error Handler (must be last middleware) ───
app.use(errorHandler);

// ═══════════════════════════════════════════════════════
// HTTP + WEBSOCKET SERVER
// ═══════════════════════════════════════════════════════

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

setupWSS(wss);
const broadcastInterval = startBroadcastInterval();

// ═══════════════════════════════════════════════════════
// STARTUP
// ═══════════════════════════════════════════════════════

server.listen(PORT, async () => {
  console.log(`\n🚀 Nexora Backend running on port ${PORT}`);
  console.log(`   REST:   http://localhost:${PORT}/api/market`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   WS:     ws://localhost:${PORT}/ws`);
  console.log(`   CORS:   ${corsOrigin}\n`);

  // 1. Fetch initial snapshot via REST
  await fetchInitialSnapshot();

  // 2. Connect WebSocket for real-time updates
  connectBinanceWebSocket();
});

// ═══════════════════════════════════════════════════════
// GRACEFUL SHUTDOWN
// ═══════════════════════════════════════════════════════

function gracefulShutdown(signal) {
  console.log(`\n[Shutdown] Received ${signal}. Shutting down gracefully...`);

  // 1. Stop accepting new connections
  server.close(() => {
    console.log('[Shutdown] HTTP server closed.');
  });

  // 2. Stop broadcast interval
  clearInterval(broadcastInterval);

  // 3. Close all frontend WebSocket clients
  closeAllClients();

  // 4. Close Binance WebSocket connection
  closeBinanceConnection();

  // 5. Exit after a timeout
  setTimeout(() => {
    console.log('[Shutdown] Forcing exit.');
    process.exit(0);
  }, 5000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
