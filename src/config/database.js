const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false // ✅ Render ne fournit pas de certificat auto-signé
  }
});

// Fonction de connexion principale
const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie avec succès');
    client.release();
  } catch (err) {
    console.error('❌ Erreur de connexion PostgreSQL :', err.message);
    process.exit(1);
  }
};

module.exports = { connectDB, pool };
