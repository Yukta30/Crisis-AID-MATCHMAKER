// lib/db.ts
import { PrismaClient } from '@prisma/client';

// Re-use the client in dev to avoid exhausting connections on hot reloads
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ??
  new PrismaClient({
    // optional: helpful logs while developing
    log: ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
