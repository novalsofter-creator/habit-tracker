// Маршруты администратора. /api/admin/*
// Сначала проверяем токен, затем роль — обычный пользователь получит 403.
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { validate } = require('../middleware/validate');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { roleSchema, userIdParamSchema } = require('../validators/admin.validator');
const controller = require('../controllers/admin.controller');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', asyncHandler(controller.overview));
router.get('/users', asyncHandler(controller.users));

router.patch(
  '/users/:id/role',
  validate({ params: userIdParamSchema, body: roleSchema }),
  asyncHandler(controller.changeRole),
);

router.delete(
  '/users/:id',
  validate({ params: userIdParamSchema }),
  asyncHandler(controller.removeUser),
);

module.exports = router;
