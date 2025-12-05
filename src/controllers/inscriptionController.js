// controllers/inscriptionController.js
const { registerInscription } = require('../services/inscriptionService');

exports.register = async (req, res) => {
  try {
    const now = new Date().toISOString();
    const { nom, email, domaine } = req.body || {};
    console.log(`[INSCRIPTION][${now}] Reçu demande`, {
      nom,
      email,
      domaine,
      hasPassword: Boolean(req.body && req.body.mot_de_passe),
    });
    const uploaded = req.file || (req.files && (req.files.logo?.[0] || req.files.profil?.[0]));
    if (uploaded) {
      console.log(`[INSCRIPTION][${now}] Fichier logo uploadé`, {
        originalname: uploaded.originalname,
        filename: uploaded.filename,
        size: uploaded.size,
        mimetype: uploaded.mimetype,
      });
    }
    // Disk storage only: build public URL for client preview, do not save in DB
    const logoUrl = uploaded ? `/uploads/images_entreprise/${uploaded.filename}` : null;
    const profil = await registerInscription({ ...req.body });
    console.log(`[INSCRIPTION][${now}] Création OK`, { id: profil.id, email: profil.email });

    // Envoi du code de vérification par email (best-effort)
    try {
      const { create } = require('../models/verificationModel');
      const { sendMail } = require('../utils/mailer');
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const date_expiration = new Date(Date.now() + 10 * 60 * 1000);
      await create({ id_user: profil.id, code, date_expiration });
      await sendMail({
        to: profil.email,
        subject: 'Votre code de vérification',
        text: `Votre code est: ${code} (valide 10 minutes)`,
        html: `<p>Votre code est: <b>${code}</b></p><p>Valide 10 minutes.</p>`,
      });
    } catch (e) {
      console.error(`[INSCRIPTION][${now}] Envoi code verification échoué`, { message: e.message });
    }

    res.status(201).json({ message: 'Inscription créée', id: profil.id, email: profil.email, logo_url: logoUrl });
  } catch (err) {
    const now = new Date().toISOString();
    console.error(`[INSCRIPTION][${now}] Erreur`, { message: err.message, stack: err.stack });
    res.status(400).json({ message: err.message });
  }
};
