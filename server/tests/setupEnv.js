// Переменные окружения для тестов. Выполняется до импорта приложения,
// поэтому dotenv в app.js не перезапишет эти значения.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-jest';
process.env.JWT_EXPIRES_IN = '1h';
process.env.DATABASE_URL = 'file:./test.db';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
