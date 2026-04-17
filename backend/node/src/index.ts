import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { tripsRouter } from './routes/trips.js';
import { passesRouter } from './routes/passes.js';
import { walletRouter } from './routes/wallet.js';
import { webhooksRouter } from './routes/webhooks.js';
import { notificationsRouter } from './routes/notifications.js';
import { emailsRouter } from './routes/emails.js';
import { healthRouter } from './routes/health.js';
import { initDatabase } from './services/database.js';
import { initScheduler } from './services/scheduler.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'] }));
app.use(express.json());

app.use('/api/trips', tripsRouter);
app.use('/api/passes', passesRouter);
app.use('/wallet/v1', walletRouter);
app.use('/api/webhooks', webhooksRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/emails', emailsRouter);
app.use('/api/health', healthRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  try {
    await initDatabase();
    initScheduler();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();