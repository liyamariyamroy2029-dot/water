const express = require('express');
const {
  getSummary,
  listLogs,
  createLog,
  updateLog,
  deleteLog,
} = require('../controllers/waterController');

const router = express.Router();

router.get('/summary', getSummary);
router.get('/logs', listLogs);
router.post('/logs', createLog);
router.patch('/logs/:id', updateLog);
router.delete('/logs/:id', deleteLog);

module.exports = router;
