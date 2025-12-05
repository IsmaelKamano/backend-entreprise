// models/adresseModel.js
const { pool } = require('../config/database');

const TABLE = process.env.ADRESSE_TABLE || 'adresse';

const create = async ({ quartier, id_commune }) => {
  const { rows } = await pool.query(
    `INSERT INTO ${TABLE} (quartier, id_commune) VALUES ($1, $2) RETURNING id`,
    [quartier, id_commune]
  );
  return rows[0];
};

module.exports = { create };
