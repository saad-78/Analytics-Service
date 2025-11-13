import express from 'express';
import dotenv from 'dotenv';
import { analyticsQueue } from '../config/queue.js';
import { testConnection } from '../config/database.js';
import { eventValidationRules, validateRequest } from '../utils/validation.js';

dotenv.config();

const app = express();
const PORT = process.env.INGESTION_PORT || 3001;

app.use(express.json());

// Health check
app.get('/health', async (req, res) => {
  const dbConnected = await testConnection();
  const queueHealth = await analyticsQueue.isReady();
  
  res.json({
    status: 'ok',
    service: 'ingestion',
    database: dbConnected ? 'connected' : 'disconnected',
    queue: queueHealth ? 'ready' : 'not ready',
    timestamp: new Date().toISOString(),
  });
});

// POST /event - ULTRA FAST ingestion endpoint
app.post(
  '/event',
  eventValidationRules,
  validateRequest,
  async (req, res) => {
    try {
      const eventData = req.body;

      // Add job to queue (FAST - no DB wait)
      const job = await analyticsQueue.add(eventData, {
        priority: 1,
      });

      // Return immediately
      res.status(200).json({
        success: true,
        message: 'Event received',
        job_id: job.id,
      });
    } catch (error) {
      console.error('Error adding job to queue:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to queue event',
      });
    }
  }
);

app.listen(PORT, () => {
  console.log(`\n🚀 INGESTION API running on http://localhost:${PORT}`);
  console.log(`📌 POST /event - Submit analytics events`);
  console.log(`📌 GET /health - Health check\n`);
});
