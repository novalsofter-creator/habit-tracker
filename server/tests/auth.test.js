// Интеграционные тесты API аутентификации и привычек (Jest + Supertest).
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');

const user = {
  name: 'Тест Тестов',
  email: 'test@example.com',
  password: 'secret123',
};

beforeEach(async () => {
  await prisma.habitLog.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
  test('создаёт пользователя и возвращает JWT', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('не даёт зарегистрировать тот же email дважды', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  test('возвращает 400 на короткий пароль', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...user, password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/auth/login', () => {
  test('входит с верным паролем', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('отказывает при неверном пароле', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  test('закрыт без токена', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('возвращает текущего пользователя', async () => {
    const register = await request(app).post('/api/auth/register').send(user);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${register.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
  });
});

describe('Привычки и отметки', () => {
  let token;
  let habitId;

  beforeEach(async () => {
    const register = await request(app).post('/api/auth/register').send(user);
    token = register.body.token;
    const habit = await request(app)
      .post('/api/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Пить воду', emoji: '💧', frequency: 'DAILY' });
    habitId = habit.body.habit.id;
  });

  test('создаёт привычку', async () => {
    const res = await request(app)
      .get('/api/habits')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.habits).toHaveLength(1);
    expect(res.body.habits[0].completedToday).toBe(false);
  });

  test('toggle отмечает и снимает выполнение', async () => {
    const on = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(on.status).toBe(200);
    expect(on.body.completed).toBe(true);
    expect(on.body.currentStreak).toBe(1);

    // Список привычек должен видеть отметку и стрик
    const list = await request(app)
      .get('/api/habits')
      .set('Authorization', `Bearer ${token}`);
    expect(list.body.habits[0].completedToday).toBe(true);
    expect(list.body.habits[0].currentStreak).toBe(1);
    expect(list.body.habits[0].totalCompleted).toBe(1);

    const off = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(off.body.completed).toBe(false);
    expect(off.body.currentStreak).toBe(0);
  });

  test('статистика доступна после отметки', async () => {
    await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    const res = await request(app)
      .get('/api/stats/overview')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.totalCompletions).toBe(1);
    expect(res.body.today.completed).toBe(1);
  });

  test('нельзя отметить будущий день', async () => {
    const future = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const res = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: future });
    expect(res.status).toBe(400);
  });

  test('чужая привычка недоступна', async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ ...user, email: 'other@example.com' });
    const res = await request(app)
      .put(`/api/habits/${habitId}`)
      .set('Authorization', `Bearer ${other.body.token}`)
      .send({ title: 'Взлом' });
    expect(res.status).toBe(404);
  });
});
