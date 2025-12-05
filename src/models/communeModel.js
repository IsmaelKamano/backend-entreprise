// models/communeModel.js
const { pool } = require('../config/database');

const TABLE = process.env.COMMUNE_TABLE || 'commune';

const listAll = async () => {
  const { rows } = await pool.query(
    `SELECT id, nom, id_region FROM ${TABLE} ORDER BY nom ASC`
  );
  return rows;
};

module.exports = { listAll };
