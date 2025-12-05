// models/inscriptionModel.js
const { pool } = require('../config/database');

// Table configurable (par défaut 'entreprise')
const TABLE = process.env.ENTREPRISE_TABLE || 'entreprise';

// Cache de métadonnées des colonnes
let columnsMeta = null;

const loadColumnsMeta = async () => {
  if (columnsMeta) return columnsMeta;
  const q = `
    SELECT column_name, data_type, udt_name
    FROM information_schema.columns
    WHERE table_name = $1
  `;
  try {
    const { rows } = await pool.query(q, [TABLE]);
    columnsMeta = rows.reduce((acc, r) => {
      acc[r.column_name] = { data_type: r.data_type, udt_name: r.udt_name };
      return acc;
    }, {});
  } catch (e) {
    columnsMeta = {};
  }
  return columnsMeta;
};

const findByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT id, email FROM ${TABLE} WHERE email = $1`,
    [email]
  );
  return rows[0] || null;
};

const create = async ({ nom, email, mot_passe, id_type_entreprise, id_type_domaine, id_adresse, profil_path = null, profil_buffer = null }) => {
  const meta = await loadColumnsMeta();

  // Decide where to store the image reference
  // Priority: logo_url (text) > profil_path (text) > profil (text-like) > profil (bytea with buffer)
  const hasLogoUrl = !!meta['logo_url'];
  const hasProfilPath = !!meta['profil_path'];
  const profilCol = meta['profil'];
  const profilIsBytea = profilCol && (profilCol.udt_name === 'bytea');
  const profilIsTextLike = profilCol && (profilCol.data_type === 'text' || profilCol.udt_name === 'varchar');

  // Build dynamic insert
  const fields = ['nom', 'email', 'mot_passe'];
  const values = [nom, email, mot_passe];

  // Ajouter id_type_entreprise si la colonne existe (éviter erreur si schéma différent)
  if (meta['id_type_entreprise'] && typeof id_type_entreprise !== 'undefined') {
    fields.push('id_type_entreprise');
    values.push(id_type_entreprise);
  }

  // Ajouter id_type_domaine si la colonne existe
  if (meta['id_type_domaine'] && typeof id_type_domaine !== 'undefined') {
    fields.push('id_type_domaine');
    values.push(id_type_domaine);
  }

  // Ajouter id_adresse si la colonne existe
  if (meta['id_adresse'] && typeof id_adresse !== 'undefined') {
    fields.push('id_adresse');
    values.push(id_adresse);
  }

  if (profil_path && (hasLogoUrl || hasProfilPath || profilIsTextLike)) {
    if (hasLogoUrl) {
      fields.push('logo_url');
    } else if (hasProfilPath) {
      fields.push('profil_path');
    } else if (profilIsTextLike) {
      fields.push('profil');
    }
    values.push(profil_path);
  } else if (profil_buffer && profilIsBytea) {
    fields.push('profil');
    values.push(profil_buffer);
  }

  const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
  const sql = `INSERT INTO ${TABLE} (${fields.join(', ')}) VALUES (${placeholders}) RETURNING id`;
  const { rows } = await pool.query(sql, values);
  return rows[0];
};

module.exports = { findByEmail, create };
