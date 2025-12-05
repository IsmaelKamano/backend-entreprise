// routes/referenceRoutes.js
const express = require('express');
const router = express.Router();
const { listAll: listCommunes } = require('../models/communeModel');

router.get('/communes', async (req, res) => {
  try {
    const communes = await listCommunes();
    res.json({ data: communes });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors du chargement des communes' });
  }
});

module.exports = router;
