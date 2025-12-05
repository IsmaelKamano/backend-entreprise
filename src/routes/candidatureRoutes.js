const express = require('express');
const router = express.Router();
const candidatureController = require('../controllers/candidatureController');

router.get('/postulations', candidatureController.getPostulations);

module.exports = router;
