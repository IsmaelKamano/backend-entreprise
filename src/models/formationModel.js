// models/formationModel.js
const { pool } = require('../config/database');

const createFormation = async ({
  id_entreprise,
  titre,
  description,
  localisation,
  date_debut,
  date_fin,
  prerequis,
  email_contact,
  fichier,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO formation (
      id_entreprise,
      titre,
      description,
      localisation,
      date_debut,
      date_fin,
      prerequis,
      email_contact,
      fichier
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *`,
    [
      id_entreprise,
      titre,
      description,
      localisation,
      date_debut,
      date_fin,
      prerequis,
      email_contact,
      fichier,
    ]
  );
  return rows[0];
};

const listByEntreprise = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT f.*, 'formation' AS type
     FROM formation f
     WHERE f.id_entreprise = $1
     ORDER BY f.id DESC`,
    [id_entreprise]
  );
  return rows;
};

module.exports = { createFormation, listByEntreprise };
