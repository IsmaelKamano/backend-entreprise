const express = require('express');
const router = express.Router();
const startupController = require('../controllers/startupController');

router.get('/startups', startupController.getStartups);

module.exports = router;
