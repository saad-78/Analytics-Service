import { sql } from '../src/config/database.js';

async function setupDatabase() {
  console.log('🚀 Setting up database schema...');

  try {
    // Create events table
    await sql`
      CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL PRIMARY KEY,
        site_id VARCHAR(255) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        path VARCHAR(1000),
        user_id VARCHAR(255),
        timestamp TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ Table "events" created');

    // Create indexes for performance
    await sql`
      CREATE INDEX IF NOT EXISTS idx_site_timestamp 
      ON events(site_id, timestamp DESC)
    `;
    console.log('✅ Index "idx_site_timestamp" created');

    await sql`
      CREATE INDEX IF NOT EXISTS idx_site_user_timestamp 
      ON events(site_id, user_id, timestamp)
    `;
    console.log('✅ Index "idx_site_user_timestamp" created');

    await sql`
      CREATE INDEX IF NOT EXISTS idx_site_path 
      ON events(site_id, path)
    `;
    console.log('✅ Index "idx_site_path" created');

    console.log('\n🎉 Database setup complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();
