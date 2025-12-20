const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// Fonction de connexion principale
const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie avec succès');
    client.release();
  } catch (err) {
    console.error('❌ Erreur de connexion PostgreSQL :', err.message);
    // If SKIP_DB is set we won't exit the process — useful for local frontend/backend testing
    if (process.env.SKIP_DB === 'true') {
      console.warn('⚠️ SKIP_DB=true — démarrage sans connexion DB (seulement pour tests locaux)');
      return;
    }

    // Only exit in true production when DB is required
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = { connectDB, pool };
