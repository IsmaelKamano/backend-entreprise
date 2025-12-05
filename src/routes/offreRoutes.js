// routes/offreRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createOffre, countByType, countTotal } = require('../models/offreModel');
const { listAll: listTypeOffres } = require('../models/typeOffreModel');
const { createFormation } = require('../models/formationModel');
const { createEvenement } = require('../models/evenementModel');
const { createStorie } = require('../models/storieModel');

const router = express.Router();

// Ensure upload directory exists
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'offres');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer storage and filters (must be defined before route usage)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx', '.png', '.jpeg', '.jpg', '.mp4', '.mov', '.avi', '.mkv'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) return cb(null, true);
  cb(new Error('Type de fichier non autorisé'));
};

const upload = multer({ storage, fileFilter });

router.post('/publier/success-story', upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'video', maxCount: 1 }]), async (req, res) => {
  try {
    const now = new Date().toISOString();
    const {
      id_entreprise,
      name,
      specialty,
      description,
      date,
      lieu,
      impact,
      videoId,
    } = req.body || {};

    if (!id_entreprise || !name || !specialty || !description || !date || !lieu || !impact) {
      return res.status(400).json({ message: 'Champs requis manquants' });
    }

    let imagePath = null;
    let videoPath = null;
    if (req.files && req.files.avatar && req.files.avatar[0]) {
      const relativePath = path.join('uploads', 'offres', req.files.avatar[0].filename).replace(/\\/g, '/');
      imagePath = `/${relativePath}`;
    }
    if (req.files && req.files.video && req.files.video[0]) {
      const relativePath = path.join('uploads', 'offres', req.files.video[0].filename).replace(/\\/g, '/');
      videoPath = `/${relativePath}`;
    }

    const row = await createStorie({
      id_entreprise: Number(id_entreprise),
      name,
      specialty,
      description,
      date,
      lieu,
      impact,
      videoid: videoPath || videoId || null,
      image: imagePath,
    });
    console.log(`[STORIE][${now}] Publication OK`, { id: row.id, id_entreprise: row.id_entreprise, name: row.name });
    res.status(201).json({ message: 'Success story publiée', data: row });
  } catch (err) {
    console.error('[POST /publier/success-story] Error:', err);
    res.status(500).json({ message: 'Erreur lors de la publication de la success story' });
  }
});

router.post('/publier/formation', upload.single('fichier'), async (req, res) => {
  try {
    const now = new Date().toISOString();
    const {
      id_entreprise,
      titre,
      description,
      localisation,
      date_debut,
      date_fin,
      prerequis,
      email_contact,
    } = req.body || {};

    if (!id_entreprise || !titre || !description || !localisation || !date_debut || !date_fin || !prerequis || !email_contact) {
      return res.status(400).json({ message: 'Champs requis manquants' });
    }
    if (new Date(date_fin) < new Date(date_debut)) {
      return res.status(400).json({ message: 'La date de fin ne peut pas être antérieure à la date de début' });
    }
    if (!req.file) return res.status(400).json({ message: 'Fichier requis' });

    const relativePath = path.join('uploads', 'offres', req.file.filename).replace(/\\/g, '/');
    const row = await createFormation({
      id_entreprise: Number(id_entreprise),
      titre,
      description,
      localisation,
      date_debut,
      date_fin,
      prerequis,
      email_contact,
      fichier: `/${relativePath}`,
    });
    console.log(`[FORMATION][${now}] Publication OK`, { id: row.id, id_entreprise: row.id_entreprise, titre: row.titre });
    res.status(201).json({ message: 'Formation publiée', data: row });
  } catch (err) {
    console.error('[POST /publier/formation] Error:', err);
    res.status(500).json({ message: 'Erreur lors de la publication de la formation' });
  }
});

router.post('/publier/evenement', upload.single('fichier'), async (req, res) => {
  try {
    const now = new Date().toISOString();
    const {
      id_entreprise,
      titre,
      description,
      date_debut,
      date_fin,
      contact,
      lieu,
    } = req.body || {};

    if (!id_entreprise || !titre || !description || !date_debut || !date_fin || !contact || !lieu) {
      return res.status(400).json({ message: 'Champs requis manquants' });
    }
    if (new Date(date_fin) < new Date(date_debut)) {
      return res.status(400).json({ message: 'La date de fin ne peut pas être antérieure à la date de début' });
    }
    if (!req.file) return res.status(400).json({ message: 'Fichier requis' });

    const relativePath = path.join('uploads', 'offres', req.file.filename).replace(/\\/g, '/');
    const row = await createEvenement({
      id_entreprise: Number(id_entreprise),
      titre,
      description,
      date_debut,
      date_fin,
      contact,
      lieu,
      fichier: `/${relativePath}`,
    });
    console.log(`[EVENEMENT][${now}] Publication OK`, { id: row.id, id_entreprise: row.id_entreprise, titre: row.titre });
    res.status(201).json({ message: 'Événement publié', data: row });
  } catch (err) {
    console.error('[POST /publier/evenement] Error:', err);
    res.status(500).json({ message: "Erreur lors de la publication de l'événement" });
  }
});

router.get('/types-offres', async (req, res) => {
  try {
    const data = await listTypeOffres();
    const now = new Date().toISOString();
    console.log(`[OFFRE][${now}] Types d'offres -> count=${data.length}`);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la récupération des types d\'offres' });
  }
});

router.post('/publier/offres', upload.single('fichier'), async (req, res) => {
  try {
    const now = new Date().toISOString();
    const {
      poste,
      description,
      competences,
      date_debut,
      date_limite,
      tags,
      id_type_offre,
      id_entreprise,
    } = req.body || {};

    if (!poste || !description || !competences || !date_debut || !date_limite || !id_type_offre || !id_entreprise) {
      return res.status(400).json({ message: 'Champs requis manquants' });
    }

    if (new Date(date_limite) < new Date(date_debut)) {
      return res.status(400).json({ message: 'La date limite ne peut pas être antérieure à la date de début' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Fichier requis' });
    }

    const relativePath = path.join('uploads', 'offres', req.file.filename).replace(/\\/g, '/');

    const row = await createOffre({
      poste,
      id_entreprise: Number(id_entreprise),
      description,
      date_limite,
      tags: tags || null,
      fichier: `/${relativePath}`,
      id_type_offre: Number(id_type_offre),
      date_debut,
      competences,
    });
    console.log(`[OFFRE][${now}] Publication OK`, { id: row.id, id_entreprise: row.id_entreprise, id_type_offre: row.id_type_offre, poste: row.poste });
    res.status(201).json({ message: 'Offre publiée', data: row });
  } catch (err) {
    console.error('[POST /publier/offres] Error:', err);
    if (err && err.code === 'ENTREPRISE_NOT_FOUND') {
      return res.status(400).json({ message: 'Entreprise introuvable' });
    }
    res.status(500).json({ message: 'Erreur lors de la publication' });
  }
});

router.get('/offres/nbtype/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await countByType(id);
    const now = new Date().toISOString();
    console.log(`[OFFRE][${now}] Nb par type -> id_entreprise=${id} items=${data.length}`);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la récupération du nombre d\'offres par type' });
  }
});

router.get('/offres/count/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await countTotal(id);
    const now = new Date().toISOString();
    console.log(`[OFFRE][${now}] Total -> id_entreprise=${id} total=${data}`);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la récupération du nombre d\'offres' });
  }
});

module.exports = router;
