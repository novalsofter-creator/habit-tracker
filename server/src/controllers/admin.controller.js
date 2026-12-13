// Контроллеры администратора. Доступ закрыт requireAuth + requireAdmin.
const adminService = require('../services/admin.service');

async function overview(req, res) {
  const data = await adminService.overview();
  res.json(data);
}

async function users(req, res) {
  const list = await adminService.listUsers();
  res.json({ users: list });
}

async function changeRole(req, res) {
  const user = await adminService.changeRole(req.user.id, req.params.id, req.body.role);
  res.json({ user });
}

async function removeUser(req, res) {
  const result = await adminService.deleteUser(req.user.id, req.params.id);
  res.json({ message: 'Пользователь удалён', ...result });
}

module.exports = { overview, users, changeRole, removeUser };
