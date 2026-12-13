// Маршруты статистики. Все требуют авторизации. /api/stats/*
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { chartQuerySchema } = require('../validators/stats.validator');
const controller = require('../controllers/stats.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/overview', asyncHandler(controller.overview));
router.get('/chart', validate({ query: chartQuerySchema }), asyncHandler(controller.chart));
router.get('/weekdays', asyncHandler(controller.weekdays));
router.get('/heatmap', asyncHandler(controller.heatmap));
router.get('/achievements', asyncHandler(controller.achievements));
router.get('/export', asyncHandler(controller.exportCsv));

module.exports = router;
