import express from 'express';
import dotenv from 'dotenv';
import { sql } from '../config/database.js';
import { statsValidationRules, validateRequest } from '../utils/validation.js';

dotenv.config();

const app = express();
const PORT = process.env.REPORTING_PORT || 3002;

app.use(express.json());

app.get('/health', async (req, res) => {
  res.json({
    status: 'ok',
    service: 'reporting',
    timestamp: new Date().toISOString(),
  });
});

app.get('/stats', statsValidationRules, validateRequest, async (req, res) => {
  try {
    const { site_id, date } = req.query;

    let totalViewsResult, uniqueUsersResult, topPathsResult;

    if (date) {
      // Query with date filter
      const startDate = `${date} 00:00:00`;
      const endDate = `${date} 23:59:59`;

      totalViewsResult = await sql`
        SELECT COUNT(*) as total_views
        FROM events
        WHERE site_id = ${site_id} 
        AND timestamp BETWEEN ${startDate}::timestamp AND ${endDate}::timestamp
      `;

      uniqueUsersResult = await sql`
        SELECT COUNT(DISTINCT user_id) as unique_users
        FROM events
        WHERE site_id = ${site_id} 
        AND timestamp BETWEEN ${startDate}::timestamp AND ${endDate}::timestamp
        AND user_id IS NOT NULL
      `;

      topPathsResult = await sql`
        SELECT path, COUNT(*) as views
        FROM events
        WHERE site_id = ${site_id} 
        AND timestamp BETWEEN ${startDate}::timestamp AND ${endDate}::timestamp
        AND path IS NOT NULL
        GROUP BY path
        ORDER BY views DESC
        LIMIT 10
      `;
    } else {
      // Query without date filter (all time)
      totalViewsResult = await sql`
        SELECT COUNT(*) as total_views
        FROM events
        WHERE site_id = ${site_id}
      `;

      uniqueUsersResult = await sql`
        SELECT COUNT(DISTINCT user_id) as unique_users
        FROM events
        WHERE site_id = ${site_id} 
        AND user_id IS NOT NULL
      `;

      topPathsResult = await sql`
        SELECT path, COUNT(*) as views
        FROM events
        WHERE site_id = ${site_id} 
        AND path IS NOT NULL
        GROUP BY path
        ORDER BY views DESC
        LIMIT 10
      `;
    }

    const response = {
      site_id,
      date: date || 'all time',
      total_views: parseInt(totalViewsResult[0].total_views),
      unique_users: parseInt(uniqueUsersResult[0].unique_users),
      top_paths: topPathsResult.map((row) => ({
        path: row.path,
        views: parseInt(row.views),
      })),
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve stats',
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n📊 REPORTING API running on http://localhost:${PORT}`);
  console.log(`📌 GET /stats?site_id=xxx&date=YYYY-MM-DD`);
  console.log(`📌 GET /health - Health check\n`);
});
