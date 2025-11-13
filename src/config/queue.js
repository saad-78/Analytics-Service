import Queue from 'bull';
import dotenv from 'dotenv';

dotenv.config();

const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT) || 6379,
};

export const analyticsQueue = new Queue(
  process.env.QUEUE_NAME || 'analytics-events',
  {
    redis: redisConfig,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    },
  }
);

analyticsQueue.on('error', (error) => {
  console.error('❌ Queue error:', error);
});

analyticsQueue.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

analyticsQueue.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err.message);
});

console.log('📦 Bull Queue initialized');
