import dotenv from 'dotenv';
import { analyticsQueue } from '../config/queue.js';
import { sql } from '../config/database.js';

dotenv.config();

const BATCH_SIZE = parseInt(process.env.BATCH_SIZE) || 100;
const BATCH_INTERVAL = parseInt(process.env.BATCH_INTERVAL_MS) || 2000;

let eventBatch = [];
let batchTimer = null;

// Batch insert function
async function flushBatch() {
  if (eventBatch.length === 0) return;

  const batch = [...eventBatch];
  eventBatch = [];

  try {
    console.log(`💾 Inserting ${batch.length} events into database...`);

    // Bulk insert using Neon's sql template
    const values = batch.map(
      (event) => sql`(
        ${event.site_id},
        ${event.event_type},
        ${event.path || null},
        ${event.user_id || null},
        ${event.timestamp}
      )`
    );

    await sql`
      INSERT INTO events (site_id, event_type, path, user_id, timestamp)
      VALUES ${sql(values)}
    `;

    console.log(`✅ Successfully inserted ${batch.length} events`);
  } catch (error) {
    console.error('❌ Batch insert failed:', error);
    // Re-add failed events to batch for retry
    eventBatch.push(...batch);
    throw error;
  }
}

// Start batch timer
function startBatchTimer() {
  if (batchTimer) clearTimeout(batchTimer);
  
  batchTimer = setTimeout(async () => {
    await flushBatch();
    startBatchTimer();
  }, BATCH_INTERVAL);
}

// Process jobs from queue
analyticsQueue.process(async (job) => {
  const eventData = job.data;
  
  console.log(`📥 Received event: ${eventData.event_type} for ${eventData.site_id}`);
  
  // Add to batch
  eventBatch.push(eventData);
  
  // Flush if batch is full
  if (eventBatch.length >= BATCH_SIZE) {
    await flushBatch();
  }
  
  return { processed: true };
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received. Flushing remaining events...');
  await flushBatch();
  await analyticsQueue.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT received. Flushing remaining events...');
  await flushBatch();
  await analyticsQueue.close();
  process.exit(0);
});

console.log('\n⚙️  PROCESSOR WORKER started');
console.log(`📊 Batch size: ${BATCH_SIZE} events`);
console.log(`⏱️  Batch interval: ${BATCH_INTERVAL}ms\n`);

// Start the batch timer
startBatchTimer();
