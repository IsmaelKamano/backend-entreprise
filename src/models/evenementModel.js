// models/evenementModel.js
const { pool } = require('../config/database');

const createEvenement = async ({
  id_entreprise,
  titre,
  description,
  date_debut,
  date_fin,
  contact,
  lieu,
  fichier,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO evenement (
      id_entreprise,
      titre,
      description,
      date_debut,
      date_fin,
      contact,
      lieu,
      fichier
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING *`,
    [
      id_entreprise,
      titre,
      description,
      date_debut,
      date_fin,
      contact,
      lieu,
      fichier,
    ]
  );
  return rows[0];
};

const listByEntreprise = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT e.*, 'evenement' AS type
     FROM evenement e
     WHERE e.id_entreprise = $1
     ORDER BY e.id DESC`,
    [id_entreprise]
  );
  return rows;
};

module.exports = { createEvenement, listByEntreprise };
