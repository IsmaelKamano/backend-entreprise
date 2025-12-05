// services/inscriptionService.js
const bcrypt = require('bcrypt');
const { findByEmail, create } = require('../models/inscriptionModel');
const { create: createAdresse } = require('../models/adresseModel');

const registerInscription = async ({ nom, email, mot_de_passe, id_type_entreprise, id_type_domaine, id_adresse, id_commune, quartier }) => {
  if (!nom || !email || !mot_de_passe || !id_type_entreprise || !id_type_domaine) {
    throw new Error('Tous les champs sont obligatoires');
  }

  const exists = await findByEmail(email);
  if (exists) throw new Error('Email déjà utilisé');

  const hashed = await bcrypt.hash(mot_de_passe, 10);

  // Determine id_adresse: provided > create from (id_commune, quartier) > env default
  let finalAdresseId;
  if (id_adresse !== undefined && id_adresse !== null && `${id_adresse}` !== '') {
    finalAdresseId = Number(id_adresse);
  } else if (id_commune && quartier) {
    const createdAdr = await createAdresse({ quartier, id_commune: Number(id_commune) });
    finalAdresseId = createdAdr.id;
  } else if (process.env.DEFAULT_ADRESSE_ID !== undefined) {
    finalAdresseId = Number(process.env.DEFAULT_ADRESSE_ID);
  }

  // Build payload
  const payload = {
    nom,
    email,
    mot_passe: hashed,
    id_type_entreprise: Number(id_type_entreprise),
    id_type_domaine: Number(id_type_domaine),
  };

  if (finalAdresseId !== undefined && !Number.isNaN(finalAdresseId)) {
    payload.id_adresse = finalAdresseId;
  }

  const created = await create(payload);
  return { id: created.id, email };
};

module.exports = { registerInscription };
