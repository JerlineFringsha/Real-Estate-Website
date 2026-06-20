import express from 'express';
import cors from 'cors';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger';
import authRouter from './routes/authRoutes';
import propertyRouter from './routes/propertyRoutes';
import inquiryRouter from './routes/inquiryRoutes';
import { errorHandler } from './middlewares/errorHandler';
import { AppError } from './utils/appError';

const app = express();

// Middlewares
app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded property images
// e.g. /uploads/property-123.png -> maps to public/uploads/property-123.png
app.use('/uploads', express.static(path.join(process.cwd(), 'public/uploads')));

// Swagger Documentation API
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Healthcheck Route
app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running smoothly' });
});

// App API routes
app.use('/api/auth', authRouter);
app.use('/api/properties', propertyRouter);
app.use('/api/inquiries', inquiryRouter);

// Fallback for unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler Middleware
app.use(errorHandler);

export default app;
