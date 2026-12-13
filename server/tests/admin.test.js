// Тесты роли администратора: обычный пользователь получает 403,
// администратор видит список пользователей и меняет роли.
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');

const simpleUser = { name: 'Обычный', email: 'user@example.com', password: 'secret123' };
const adminUser = { name: 'Админ', email: 'admin@example.com', password: 'admin1234' };

async function register(user) {
  const res = await request(app).post('/api/auth/register').send(user);
  return { token: res.body.token, id: res.body.user.id };
}

beforeEach(async () => {
  await prisma.habitLog.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Роль администратора', () => {
  test('регистрация создаёт пользователя с ролью USER', async () => {
    const res = await request(app).post('/api/auth/register').send(simpleUser);
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });

  test('обычный пользователь не попадает в /api/admin/users', async () => {
    const { token } = await register(simpleUser);
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('без токена админ-раздел отвечает 401', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  test('администратор видит пользователей и меняет роль', async () => {
    const { id: userId } = await register(simpleUser);
    const admin = await register(adminUser);
    await prisma.user.update({ where: { id: admin.id }, data: { role: 'ADMIN' } });

    const list = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(list.status).toBe(200);
    expect(list.body.users).toHaveLength(2);
    expect(list.body.users.find((u) => u.id === userId).habitsCount).toBe(0);

    const patch = await request(app)
      .patch(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'ADMIN' });
    expect(patch.status).toBe(200);
    expect(patch.body.user.role).toBe('ADMIN');

    // Неверная роль — 400 от валидатора
    const bad = await request(app)
      .patch(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'BOSS' });
    expect(bad.status).toBe(400);
  });

  test('администратор удаляет пользователя, но не себя', async () => {
    const { id: userId } = await register(simpleUser);
    const admin = await register(adminUser);
    await prisma.user.update({ where: { id: admin.id }, data: { role: 'ADMIN' } });

    const del = await request(app)
      .delete(`/api/admin/users/${userId}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(del.status).toBe(200);

    const self = await request(app)
      .delete(`/api/admin/users/${admin.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(self.status).toBe(400);

    const missing = await request(app)
      .delete('/api/admin/users/unknown-id')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(missing.status).toBe(404);
  });
});
