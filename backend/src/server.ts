import dotenv from 'dotenv';
// Load environment variables before importing app
dotenv.config();

import app from './app';
import logger from './utils/logger';
import prisma from './config/db';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, async () => {
  logger.info(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  logger.info(`Swagger API documentation available at http://localhost:${PORT}/api-docs`);
  
  // Test Prisma database connection
  try {
    await prisma.$connect();
    logger.info('Database connection established successfully.');
  } catch (error) {
    logger.error('Failed to connect to the database. Make sure PostgreSQL is running.', error);
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error(`UNHANDLED REJECTION! Shutting down...`);
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  logger.error(`UNCAUGHT EXCEPTION! Shutting down...`);
  logger.error(err.name, err.message);
  process.exit(1);
});
