import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config();

export const sql = neon(process.env.DATABASE_URL);

export async function testConnection() {
  try {
    const result = await sql`SELECT NOW() as current_time`;
    console.log('✅ Neon DB connected:', result[0].current_time);
    return true;
  } catch (error) {
    console.error('❌ Neon DB connection failed:', error.message);
    return false;
  }
}
