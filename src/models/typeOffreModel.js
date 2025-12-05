// models/typeOffreModel.js
const { pool } = require('../config/database');

const listAll = async () => {
  const { rows } = await pool.query(
    `SELECT id, type AS nom FROM type_offre ORDER BY id`
  );
  return rows;
};

module.exports = { listAll };
