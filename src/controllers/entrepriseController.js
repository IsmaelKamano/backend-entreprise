// controllers/entrepriseController.js
const { create, findValid, markUsed } = require('../models/verificationModel');
const { sendMail } = require('../utils/mailer');
const { findByEmail } = require('../models/inscriptionModel');
const { pool } = require('../config/database');
const bcrypt = require('bcrypt');

const ENTREPRISE_TABLE = process.env.ENTREPRISE_TABLE || 'entreprise';

exports.sendcode = async (req, res) => {
  try {
    const { mail } = req.body || {};
    if (!mail) return res.status(400).json({ message: 'Email requis' });

    const ent = await findByEmail(mail);
    if (!ent) return res.status(404).json({ message: 'Email introuvable' });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const date_expiration = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await create({ id_user: ent.id, code, date_expiration });

    await sendMail({
      to: mail,
      subject: 'Code de réinitialisation de mot de passe',
      text: `Votre code de réinitialisation est: ${code} (valide 10 minutes)`,
      html: `<p>Votre code de réinitialisation est: <b>${code}</b></p><p>Valide 10 minutes.</p>`,
    });

    res.json({ message: 'Code envoyé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de l\'envoi du code' });
  }
};

exports.verifycode = async (req, res) => {
  try {
    const { mail, code } = req.query || {};
    if (!mail || !code) return res.status(400).json({ message: 'Email et code requis' });

    const ent = await findByEmail(mail);
    if (!ent) return res.status(404).json({ message: 'Email introuvable' });

    const now = new Date();
    const row = await findValid({ id_user: ent.id, code, now });
    if (!row) return res.status(400).json({ message: 'Code invalide ou expiré' });

    res.json({ message: 'Code valide' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la vérification du code' });
  }
};

exports.updatepassword = async (req, res) => {
  try {
    const { mail, code, password } = req.body || {};
    if (!mail || !code || !password) {
      return res.status(400).json({ message: 'Email, code et nouveau mot de passe requis' });
    }

    const ent = await findByEmail(mail);
    if (!ent) return res.status(404).json({ message: 'Email introuvable' });

    const now = new Date();
    const row = await findValid({ id_user: ent.id, code, now });
    if (!row) return res.status(400).json({ message: 'Code invalide ou expiré' });

    const hash = await bcrypt.hash(password, 10);
    await pool.query(`UPDATE ${ENTREPRISE_TABLE} SET mot_passe = $1 WHERE id = $2`, [hash, ent.id]);
    await markUsed(row.id);

    res.json({ message: 'Mot de passe mis à jour' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour du mot de passe' });
  }
};

exports.getPartenariats = async (req, res) => {
  try {
    const { id } = req.params;
    // Mock data
    // const result = await pool.query('SELECT * FROM partenariats WHERE entreprise_id = $1', [id]);
    const data = [
      { startup_id: 1, nom: 'TechStart', date_partenariat: new Date() }
    ];

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Reuse candidature controller's handler for postulations
const candidatureController = require('./candidatureController');
exports.getPostulations = candidatureController.getPostulations;
