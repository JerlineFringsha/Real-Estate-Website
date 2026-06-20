import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import logger from '../utils/logger';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: any = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'PrismaClientKnownRequestError') {
    // Handle Prisma specific errors
    const prismaErr = err as any;
    if (prismaErr.code === 'P2002') {
      statusCode = 400;
      message = `Duplicate field value: ${prismaErr.meta?.target}`;
    } else if (prismaErr.code === 'P2025') {
      statusCode = 404;
      message = prismaErr.meta?.cause || 'Record to update or delete not found';
    }
  }

  logger.error(`${err.name || 'Error'} (${statusCode}): ${err.message}\nStack: ${err.stack}`);

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
