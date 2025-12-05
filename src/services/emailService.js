// services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerificationEmail = async (email, token) => {
  const url = `${process.env.APP_URL}/api/auth/verify/${token}`;

  await transporter.sendMail({
    from: '"LYSPI" <no-reply@monapp.com>',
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
</div>
`
  });
};

module.exports = { sendVerificationEmail };