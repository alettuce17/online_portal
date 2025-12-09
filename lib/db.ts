import mysql from 'mysql2/promise';

const isLocalhost = process.env.DB_HOST === 'localhost' || process.env.DB_HOST === '127.0.0.1';

// Create a connection pool to reuse connections
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // SMART SSL: Only enable SSL if NOT on localhost
  ssl: isLocalhost ? undefined : {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  }
});

export default pool;