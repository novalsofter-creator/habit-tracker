// Единственный экземпляр PrismaClient на процесс.
// В dev-режиме nodemon перезапускает процесс, поэтому кеш на globalThis не нужен,
// но такой приём защищает от утечки соединений при горячей перезагрузке.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;
