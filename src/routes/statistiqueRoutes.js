const express = require('express');
const router = express.Router();
const statistiqueController = require('../controllers/statistiqueController');
// const { protect } = require('../middleware/auth'); // Uncomment if protection is needed

router.get('/postulation-stats', statistiqueController.getPostulationStats);
router.get('/student-data', statistiqueController.getStudentData);
router.get('/type-offres', statistiqueController.getTypeOffres);
router.get('/offres', statistiqueController.getOffres);

module.exports = router;
