// routes/entrepriseRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/entrepriseController');
const { listByEntreprise: listOffres } = require('../models/offreModel');
const { listByEntreprise: listFormations } = require('../models/formationModel');
const { listByEntreprise: listEvenements } = require('../models/evenementModel');
const { listByEntreprise: listStories } = require('../models/storieModel');

console.log('[ROUTES][entreprise] Module chargé');

// Health check
router.get('/ping', (req, res) => res.json({ ok: true }));

// Mot de passe oublié
router.post('/sendcode', ctrl.sendcode);
router.get('/verifycode', ctrl.verifycode);
router.post('/updatepassword', ctrl.updatepassword);

// Postulations & Partenariats
router.get('/postulations', ctrl.getPostulations);
router.get('/:id/partenariats-complets', ctrl.getPartenariats);
// router.put('/embaucher', ctrl.embaucher); // Uncomment if needed
// router.put('/non_embaucher', ctrl.nonEmbaucher); // Uncomment if needed

// Publications (offres) de l'entreprise
router.get('/:id/publications', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID entreprise invalide' });

    const base = `${req.protocol}://${req.get('host')}`;
    const [offres, formations, evenements, stories] = await Promise.all([
      listOffres(id),
      listFormations(id),
      listEvenements(id),
      listStories(id),
    ]);

    const withUrl = (rows) => rows.map(r => ({
      ...r,
      fichier_url: r.fichier ? (r.fichier.startsWith('/') ? `${base}${r.fichier}` : `${base}/${r.fichier}`) : null,
    }));

    const mapStories = (rows) => rows.map(r => ({
      ...r,
      avatar_url: r.image ? (r.image.startsWith('/') ? `${base}${r.image}` : `${base}/${r.image}`) : null,
      video_url: r.videoid && typeof r.videoid === 'string' && r.videoid.startsWith('/')
        ? `${base}${r.videoid}`
        : (r.videoid && typeof r.videoid === 'string' && r.videoid.startsWith('uploads') ? `${base}/${r.videoid}` : null),
      videoId: r.videoid && !(typeof r.videoid === 'string' && (r.videoid.startsWith('/') || r.videoid.startsWith('uploads'))) ? r.videoid : null,
    }));

    const data = [
      ...withUrl(offres),
      ...withUrl(formations),
      ...withUrl(evenements),
      ...mapStories(stories)
    ].sort((a, b) => b.id - a.id);

    const now = new Date().toISOString();
    console.log(`[PUBLICATIONS][${now}] id_entreprise=${id} -> offres=${offres.length} formations=${formations.length} evenements=${evenements.length} stories=${stories.length} total=${data.length}`);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la récupération des publications' });
  }
});

module.exports = router;
