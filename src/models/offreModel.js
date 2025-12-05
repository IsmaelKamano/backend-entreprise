// models/offreModel.js
const { pool } = require('../config/database');

const createOffre = async ({
  poste,
  id_entreprise,
  description,
  date_limite,
  tags,
  fichier,
  id_type_offre,
  date_debut,
  competences,
}) => {
  // Verify entreprise exists to avoid foreign key constraint error
  const { rows: entRows } = await pool.query('SELECT id FROM entreprise WHERE id = $1', [id_entreprise]);
  if (!entRows || entRows.length === 0) {
    const err = new Error('Entreprise introuvable');
    err.code = 'ENTREPRISE_NOT_FOUND';
    throw err;
  }

  // Debug logging to help trace FK issues
  try {
    // noop: keep for possible future use
  } catch (e) {
    // noop
  }

  let rows;
  try {
    console.log('[OFFRE_MODEL] Creating offre, id_entreprise=', id_entreprise, 'entrepriseFound=', entRows.length);
    const result = await pool.query(
    `INSERT INTO offre (
      poste,
      id_entreprise,
      description,
      date_limite,
      tags,
      fichier,
      id_type_offre,
      date_debut,
      competences
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *`,
    [
      poste,
      id_entreprise,
      description,
      date_limite,
      tags,
      fichier,
      id_type_offre,
      date_debut,
      competences,
    ]
    );
    rows = result.rows;
  } catch (err) {
    // translate DB FK error into a clearer code
    if (err && err.code === '23503') {
      const e = new Error('Entreprise introuvable (foreign key violation)');
      e.code = 'ENTREPRISE_NOT_FOUND';
      throw e;
    }
    throw err;
  }
  return rows[0];
};

const countByType = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT o.id_type_offre, t.type AS type_offre, COUNT(*)::int AS nombre_offres
     FROM offre o
     JOIN type_offre t ON t.id = o.id_type_offre
     WHERE o.id_entreprise = $1
     GROUP BY o.id_type_offre, t.type
     ORDER BY t.type`,
    [id_entreprise]
  );
  return rows;
};

const countTotal = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS total FROM offre WHERE id_entreprise = $1`,
    [id_entreprise]
  );
  return rows[0]?.total || 0;
};

const listByEntreprise = async (id_entreprise) => {
  const { rows } = await pool.query(
    `SELECT o.*, 'offre' AS type, e.email AS contact
     FROM offre o
     JOIN entreprise e ON e.id = o.id_entreprise
     WHERE o.id_entreprise = $1
     ORDER BY o.id DESC`,
    [id_entreprise]
  );
  return rows;
};

module.exports = { createOffre, countByType, countTotal, listByEntreprise };
