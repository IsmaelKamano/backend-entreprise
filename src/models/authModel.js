// models/authModel.js
const { pool } = require('../config/database');
const bcrypt = require('bcrypt');

const ENTREPRISE_TABLE = process.env.ENTREPRISE_TABLE || 'entreprise';

const findByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT id, email, mot_passe AS mot_de_passe, is_verified FROM ${ENTREPRISE_TABLE} WHERE email = $1 LIMIT 1`,
    [email]
  );
  return rows[0] || null;
};

const checkPassword = async (plain, hash) => {
  return await bcrypt.compare(plain, hash);
};

module.exports = { findByEmail, checkPassword };