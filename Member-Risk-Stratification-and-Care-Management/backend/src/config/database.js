import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER || 'abdullah',
  password: process.env.DB_PASSWORD || 'abdullah123',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'risk_predictionDB',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const testConnection = async () => {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✓ Database connected successfully');
    console.log(`  Connected to: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    return true;
  } catch (error) {
    console.warn('⚠ Database connection warning:', error.message);
    console.warn('  Backend will run in mock mode.');
    return false;
  }
};

// Named export for files that use: import { query } from '../config/database.js'
export const query = (text, params) => {
  return pool.query(text, params);
};

// Named export for files that use: import { pool } from '../config/database.js'
export { pool };

// Default export for files that use: import pool from '../config/database.js'
export default pool;
