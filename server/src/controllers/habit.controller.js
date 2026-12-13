// Контроллеры привычек.
const habitService = require('../services/habit.service');

async function list(req, res) {
  const includeArchived = req.query.includeArchived === 'true';
  const habits = await habitService.listHabits(req.user.id, { includeArchived });
  res.json({ habits });
}

async function getOne(req, res) {
  const habit = await habitService.getHabit(req.user.id, req.params.id);
  res.json({ habit });
}

async function create(req, res) {
  const habit = await habitService.createHabit(req.user.id, req.body);
  res.status(201).json({ habit });
}

async function update(req, res) {
  const habit = await habitService.updateHabit(req.user.id, req.params.id, req.body);
  res.json({ habit });
}

async function remove(req, res) {
  const result = await habitService.deleteHabit(req.user.id, req.params.id);
  res.json({ message: 'Привычка удалена', ...result });
}

async function archive(req, res) {
  const isArchived = req.body?.isArchived !== false;
  const habit = await habitService.archiveHabit(req.user.id, req.params.id, isArchived);
  res.json({ habit });
}

async function toggle(req, res) {
  const result = await habitService.toggleHabit(req.user.id, req.params.id, req.body);
  res.json(result);
}

async function logs(req, res) {
  const entries = await habitService.getHabitLogs(req.user.id, req.params.id, req.query);
  res.json({ logs: entries });
}

module.exports = { list, getOne, create, update, remove, archive, toggle, logs };
