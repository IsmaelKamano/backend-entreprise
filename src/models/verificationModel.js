// models/verificationModel.js
const { pool } = require('../config/database');

const TABLE = process.env.VERIFICATION_TABLE || 'verification_code';

const create = async ({ id_user, code, date_expiration }) => {
  const { rows } = await pool.query(
    `INSERT INTO ${TABLE} (id_user, code, date_expiration) VALUES ($1, $2, $3) RETURNING id`,
    [id_user, code, date_expiration]
  );
  return rows[0];
};

const findValid = async ({ id_user, code, now }) => {
  const { rows } = await pool.query(
    `SELECT id FROM ${TABLE} WHERE id_user = $1 AND code = $2 AND (date_expiration IS NULL OR date_expiration > $3) ORDER BY id DESC LIMIT 1`,
    [id_user, code, now]
  );
  return rows[0] || null;
};

const markUsed = async (id) => {
  await pool.query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
};

module.exports = { create, findValid, markUsed };
