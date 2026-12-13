// Маршруты привычек. Все требуют авторизации. /api/habits/*
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const {
  createHabitSchema,
  updateHabitSchema,
  toggleSchema,
  idParamSchema,
  listQuerySchema,
  logsQuerySchema,
} = require('../validators/habit.validator');
const controller = require('../controllers/habit.controller');

const router = express.Router();

router.use(requireAuth); // защищаем весь раздел одним middleware

router.get('/', validate({ query: listQuerySchema }), asyncHandler(controller.list));
router.post('/', validate({ body: createHabitSchema }), asyncHandler(controller.create));

router.get('/:id', validate({ params: idParamSchema }), asyncHandler(controller.getOne));
router.put(
  '/:id',
  validate({ params: idParamSchema, body: updateHabitSchema }),
  asyncHandler(controller.update),
);
router.delete('/:id', validate({ params: idParamSchema }), asyncHandler(controller.remove));

// Архивация — отдельный PATCH, чтобы не перезаписывать остальные поля
router.patch('/:id/archive', validate({ params: idParamSchema }), asyncHandler(controller.archive));

// Переключение отметки за конкретный день
router.post(
  '/:id/toggle',
  validate({ params: idParamSchema, body: toggleSchema }),
  asyncHandler(controller.toggle),
);

router.get(
  '/:id/logs',
  validate({ params: idParamSchema, query: logsQuerySchema }),
  asyncHandler(controller.logs),
);

module.exports = router;
