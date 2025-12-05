// src/app.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');

const app = express();

// 🔧 Middleware globaux
app.use(express.json());
app.use(cors());

// Static for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 🧾 Logger pour les requêtes HTTP (utile en dev)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 🛣️ Variables de configuration
const API_BASE = process.env.API_BASE || '/api';

// 🧭 Import des routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const inscriptionRoutes = require('./routes/inscriptionRoutes');
const referenceRoutes = require('./routes/referenceRoutes');
const entrepriseRoutes = require('./routes/entrepriseRoutes');
const offreRoutes = require('./routes/offreRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const analyseRoutes = require('./routes/analyseRoutes');
const startupRoutes = require('./routes/startupRoutes');
const candidatureRoutes = require('./routes/candidatureRoutes');

// 🧩 Utilisation des routes
app.use(`${API_BASE}/auth`, authRoutes);
app.use(`${API_BASE}/users`, userRoutes);
app.use(`${API_BASE}/inscription`, inscriptionRoutes);
app.use(`${API_BASE}/reference`, referenceRoutes);
app.use(`${API_BASE}/entreprise`, entrepriseRoutes);
app.use(`${API_BASE}`, offreRoutes);
app.use(`${API_BASE}/notifications`, notificationRoutes);
app.use(`${API_BASE}/statistique`, analyseRoutes);
app.use(`${API_BASE}/list`, startupRoutes);
app.use(`${API_BASE}/candidature`, candidatureRoutes);

// 🛑 Middleware global de gestion des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur détectée :', err);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Erreur interne du serveur',
  });
});

module.exports = app;
