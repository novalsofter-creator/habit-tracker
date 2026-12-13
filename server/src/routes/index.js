// Корневой роутер API.
const express = require('express');
const authRoutes = require('./auth.routes');
const habitRoutes = require('./habit.routes');
const statsRoutes = require('./stats.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/habits', habitRoutes);
router.use('/stats', statsRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
