const asyncHandler = require('express-async-handler');
const { pool } = require('../config/database');

// @desc    Get postulations for an entreprise
// @route   GET /api/candidature/postulations
// @access  Private
exports.getPostulations = asyncHandler(async (req, res) => {
    const { id_entreprise } = req.query;
    if (!id_entreprise) return res.status(400).json({ status: 'error', message: 'ID entreprise requis' });

    // Mock data - Replace with actual DB query
    // const result = await pool.query('SELECT * FROM postulations WHERE entreprise_id = $1', [id_entreprise]);
    const data = [
        {
            id_postulation: 1,
            titre_poste: 'Développeur Fullstack',
            nom: 'Diallo',
            prenom: 'Mamadou',
            departement: 'Informatique',
            email: 'mamadou@example.com',
            cv: 'uploads/cv_dummy.pdf',
            lettre_motivation: 'uploads/lettre_dummy.pdf',
            date_postule: new Date(),
            statut_embauche: 'En attente'
        }
    ];

    res.json({ status: 'success', data });
});
