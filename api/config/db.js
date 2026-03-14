const { Pool } = require('pg');

// Create a new connection pool using the environment variable DATABASE_URL
// The pg library handles connection pooling automatically behind the scenes
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Note: In production with SSL required databases (like Heroku Postgres), 
    // you typically need to append:
    // ssl: { rejectUnauthorized: false }
});

// A simple test query to verify the connection is healthy on startup
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ PostgreSQL Connection Error:', err.message);
    } else {
        console.log('✅ PostgreSQL Connected. Server time:', res.rows[0].now);
    }
});

module.exports = {
    // Export a query wrapper function so we can use standard promise-based querying
    // throughout our controllers
    query: (text, params) => pool.query(text, params),
};
