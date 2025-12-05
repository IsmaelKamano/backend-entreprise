// routes/inscriptionRoutes.js
const express = require('express');
const router = express.Router();
const inscriptionController = require('../controllers/inscriptionController');
const { validateInscriptionRegister } = require('../middleware/inscriptionValidation');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Use disk storage to keep real files on server
const baseUploadDir = path.join(__dirname, '..', 'uploads', 'images_entreprise');
fs.mkdirSync(baseUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, baseUploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `entreprise-${unique}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!file || !file.mimetype) return cb(null, true);
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Type de fichier non supporté'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024 } }); // 2MB

router.post(
  '/register',
  upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'profil', maxCount: 1 }]),
  validateInscriptionRegister,
  inscriptionController.register
);

module.exports = router;
