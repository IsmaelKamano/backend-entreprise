// services/authService.js
const { db } = require('../config/database');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { sendMail } = require('../utils/mailer');

const register = async (data) => {
  const { id_user, nom, prenom, email, mot_de_passe, id_type_compte, id_liste_univ } = data;

  // Vérifier champs
  if (!id_user || !nom || !prenom || !email || !mot_de_passe || !id_type_compte || !id_liste_univ) {
    throw new Error('Tous les champs sont obligatoires');
  }

  // Vérifier doublon
  const [exist] = await db.execute(
    'SELECT id FROM users WHERE email = ? OR id_user = ?',
    [email, id_user]
  );
  if (exist.length > 0) throw new Error('Email ou ID déjà utilisé');

  // Hachage
  const hashed = await bcrypt.hash(mot_de_passe, 10);
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 3600000); // 1h

  // Insertion
  const [result] = await db.execute(
    `INSERT INTO users 
     (id_user, nom, prenom, email, mot_de_passe, id_type_compte, id_liste_univ, 
      verificationToken, verificationTokenExpiresAt, isVerified)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [id_user, nom, prenom, email, hashed, id_type_compte, id_liste_univ, token, expires]
  );

  // Envoi email
  const url = `${process.env.APP_URL}/api/auth/verify/${token}`;
  await sendMail({
    to: email,
    subject: 'Vérifie ton email',
    html: `<div style="font-family: Arial, sans-serif; color: #333; background-color: #f9f9fb; padding: 20px; border-radius: 10px;">
  <h2 style="color: #0b6ef6; text-align: center;">Bienvenue sur LYSPI ! 🎉</h2>
  <p>Bonjour,</p>
  <p>Merci de t’être inscrit sur <strong>LYSPI</strong> — la plateforme dédiée à la gestion intelligente et moderne.</p>
  <p>Pour finaliser ton inscription et activer ton compte, clique simplement sur le bouton ci-dessous :</p>

  <div style="text-align: center; margin: 25px 0;">
    <a href="${url}" style="background-color: #0b6ef6; color: #fff; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold;">
      ✅ Activer mon compte
    </a>
  </div>

  <p>⚠️ Ce lien est valable pendant <strong>1 heure</strong>. Après ce délai, tu devras refaire une demande d’activation.</p>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 25px 0;">
  <p style="font-size: 13px; color: #777;">
    Si tu n’es pas à l’origine de cette inscription, ignore simplement ce message.<br>
    Merci de faire confiance à <strong>LYSPI</strong>.
  </p>
</div>`
  });

  return { userId: result.insertId, email };
};

const verifyEmail = async (token) => {
  const [rows] = await db.execute(
    'SELECT id, email, verificationTokenExpiresAt FROM users WHERE verificationToken = ? AND isVerified = 0',
    [token]
  );

  const user = rows[0];
  if (!user) throw new Error('Lien invalide ou déjà utilisé');
  if (new Date(user.verificationTokenExpiresAt) < new Date()) throw new Error('Lien expiré');

  await db.execute(
    'UPDATE users SET isVerified = 1, verificationToken = NULL, verificationTokenExpiresAt = NULL WHERE id = ?',
    [user.id]
  );

  return { id: user.id, email: user.email };
};

module.exports = { register, verifyEmail };