const express = require('express');
const router = express.Router();
const analyseController = require('../controllers/analyseController');
// const { protect } = require('../middleware/auth'); // Uncomment if protection is needed

router.get('/postulation-stats', analyseController.getPostulationStats);
router.get('/student-data', analyseController.getStudentData);
router.get('/type-offres', analyseController.getTypeOffres);
router.get('/offres', analyseController.getOffres);

module.exports = router;
