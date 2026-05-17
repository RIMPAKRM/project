import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import helmet from 'helmet';
import {connectDB} from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import { getExternalDataCache, loadExternalDataCache } from './services/externalDataService.js';
import http from 'http';
import { initSocket } from './services/socketService.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();

const startServer = async () => {
  await connectDB();
  await loadExternalDataCache();

  const server = http.createServer(app);
  initSocket(server, { corsOrigins: allowedOrigins });

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

app.use(express.json());
app.use(cookieParser());
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173/',
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(helmet());

app.use('/api/auth', authRoutes);
app.get('/api/external-data', (req, res) => {
  const externalDataCache = getExternalDataCache();

  if (!externalDataCache) {
    return res.status(503).json({ error: 'Кэш внешних данных ещё не загружен' });
  }

  return res.status(200).json(externalDataCache);
});

startServer().catch((error) => {
  console.error('Startup error:', error.message);
  process.exit(1);
});