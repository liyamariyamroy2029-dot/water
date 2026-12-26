const express = require('express');
const { getGoal, updateGoal } = require('../controllers/goalController');

const router = express.Router();

router.get('/', getGoal);
router.put('/', updateGoal);

module.exports = router;
