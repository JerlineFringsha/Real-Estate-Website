// src/types/index.d.ts
declare global {
  namespace Express {
    interface Request {
      user?: import('@prisma/client').User;
    }
  }
}

export {};