// middleware/inscriptionValidation.js
const Joi = require('joi');

const registerSchema = Joi.object({
  nom: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().required(),
  mot_de_passe: Joi.string().min(6).max(100).required(),
  id_type_entreprise: Joi.number().integer().valid(1, 2, 3).required(),
  id_type_domaine: Joi.number().integer().valid(1, 2, 3).required(),
  id_adresse: Joi.number().integer().optional(),
  id_commune: Joi.number().integer().optional(),
  quartier: Joi.string().trim().optional(),
});

const validateInscriptionRegister = (req, res, next) => {
  const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      message: 'Validation échouée',
      details: error.details.map(d => d.message),
    });
  }
  // Custom rule: require either id_adresse OR (id_commune AND quartier)
  if (!value.id_adresse) {
    if (!value.id_commune || !value.quartier) {
      return res.status(400).json({
        message: 'Validation échouée',
        details: ['Fournir id_adresse OU (id_commune et quartier)'],
      });
    }
  }
  req.body = value;
  next();
};

module.exports = { validateInscriptionRegister };
