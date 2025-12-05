// models/storieModel.js
const { pool } = require('../config/database');

const createStorie = async ({
  id_entreprise,
  name,
  specialty,
  description,
  date,
  lieu,
  impact,
  videoid,
  image,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO storie (
      id_entreprise,
      name,
      specialty,
      description,
      date,
      lieu,
      impact,
      videoid,
      image
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *`,
    [
      id_entreprise,
      name,
      specialty,
      description,
      date,
      lieu,
      impact,
      videoid,
      image,
    ]
  );
  return rows[0];
};

const listByEntreprise = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT s.*, 'success_story' AS type
     FROM storie s
     WHERE s.id_entreprise = $1
     ORDER BY s.id DESC`,
    [id_entreprise]
  );
  return rows;
};

module.exports = { createStorie, listByEntreprise };
