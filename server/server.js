import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, getMongoStatus } from './config/db.js';
import { getRoot } from './controllers/healthController.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  ...(process.env.CLIENT_URL?.trim() ? [process.env.CLIENT_URL.trim()] : []),
];

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', getRoot);
app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const isConnected = await connectDB();
  const mongoStatus = getMongoStatus();

  app.listen(PORT, () => {
    console.log(`[Server] ProcureIQ API running on http://localhost:${PORT}`);
    if (isConnected) {
      console.log('[Server] MongoDB status: connected');
    } else if (mongoStatus === 'not_configured') {
      console.warn(
        '[Server] MongoDB status: not configured (API running without database connection)'
      );
    } else {
      console.error(
        `[Server] MongoDB status: failed (${mongoStatus}) — API running without database connection`
      );
    }
  });
}

startServer().catch((error) => {
  console.error(`[Server] Startup failed: ${error.message}`);
  process.exit(1);
});

