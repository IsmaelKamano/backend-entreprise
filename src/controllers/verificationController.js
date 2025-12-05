// controllers/verificationController.js
const { create, findValid, markUsed } = require('../models/verificationModel');
const { sendMail } = require('../utils/mailer');
const { findByEmail } = require('../models/inscriptionModel');

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.sendVerification = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: 'Email requis' });

    const ent = await findByEmail(email);
    if (!ent) return res.status(404).json({ message: 'Email introuvable' });

    const code = generateCode();
    const date_expiration = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await create({ id_user: ent.id, code, date_expiration });

    await sendMail({
      to: email,
      subject: 'Votre code de vérification',
      text: `Votre code est: ${code} (valide 10 minutes)` ,
      html: `<p>Votre code est: <b>${code}</b></p><p>Valide 10 minutes.</p>`,
    });

    res.json({ message: 'Code envoyé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de l\'envoi du code' });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body || {};
    if (!email || !code) return res.status(400).json({ message: 'Email et code requis' });

    const ent = await findByEmail(email);
    if (!ent) return res.status(404).json({ message: 'Email introuvable' });

    const now = new Date();
    const row = await findValid({ id_user: ent.id, code, now });
    if (!row) return res.status(400).json({ message: 'Code invalide ou expiré' });

    await markUsed(row.id);
    const { pool } = require('../config/database');
    const ENTREPRISE_TABLE = process.env.ENTREPRISE_TABLE || 'entreprise';
    await pool.query(`UPDATE ${ENTREPRISE_TABLE} SET is_verified = TRUE WHERE id = $1`, [ent.id]);

    res.json({ message: 'Email vérifié' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la vérification' });
  }
};
