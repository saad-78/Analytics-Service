# Analytics Service - High-Performance Event Ingestion

A blazing-fast analytics event ingestion system built with Node.js, Express, Bull Queue, Redis, and Neon PostgreSQL.

## Architecture

- **Service 1 (Ingestion API)**: Receives events, validates, and queues them (~10ms response time)
- **Service 2 (Processor)**: Background worker that batch-processes events from queue to database
- **Service 3 (Reporting API)**: Provides aggregated analytics data

## Tech Stack

- **Runtime**: Node.js v22 (LTS)
- **Framework**: Express.js
- **Database**: Neon PostgreSQL (Serverless)
- **Queue**: Bull + Redis
- **Validation**: express-validator

## Prerequisites

- Node.js v18+ installed
- Redis server running locally
- Neon Database account with connection string

## Setup Instructions

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Configure Environment
Copy \`.env.example\` to \`.env\` and add your Neon connection string:
\`\`\`bash
DATABASE_URL=postgresql://user:pass@xxx-pooler.neon.tech/analytics?sslmode=require
\`\`\`

### 3. Setup Database Schema
\`\`\`bash
npm run setup
\`\`\`

### 4. Start Services

**Terminal 1 - Ingestion API:**
\`\`\`bash
npm run ingestion
\`\`\`

**Terminal 2 - Processor Worker:**
\`\`\`bash
npm run processor
\`\`\`

**Terminal 3 - Reporting API:**
\`\`\`bash
npm run reporting
\`\`\`

## API Usage

### POST /event (Ingestion)
\`\`\`bash
curl -X POST http://localhost:3001/event \\
  -H "Content-Type: application/json" \\
  -d '{
    "site_id": "site-abc-123",
    "event_type": "page_view",
    "path": "/pricing",
    "user_id": "user-xyz-789",
    "timestamp": "2025-11-13T19:30:01Z"
  }'
\`\`\`

### GET /stats (Reporting)
\`\`\`bash
# All time stats
curl "http://localhost:3002/stats?site_id=site-abc-123"

# Specific date
curl "http://localhost:3002/stats?site_id=site-abc-123&date=2025-11-13"
\`\`\`

## Database Schema

### Table: events
- \`id\`: BIGSERIAL PRIMARY KEY
- \`site_id\`: VARCHAR(255) NOT NULL
- \`event_type\`: VARCHAR(100) NOT NULL
- \`path\`: VARCHAR(1000)
- \`user_id\`: VARCHAR(255)
- \`timestamp\`: TIMESTAMP NOT NULL
- \`created_at\`: TIMESTAMP DEFAULT NOW()

### Indexes
- \`idx_site_timestamp\`: (site_id, timestamp DESC)
- \`idx_site_user_timestamp\`: (site_id, user_id, timestamp)
- \`idx_site_path\`: (site_id, path)

## Performance

- **Ingestion**: < 10ms response time
- **Processing**: Batch inserts of 100 events every 2 seconds
- **Scalability**: Horizontal scaling via multiple worker processes

## License
MIT
