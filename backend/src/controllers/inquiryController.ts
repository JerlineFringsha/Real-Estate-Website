import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AppError } from '../utils/appError';
import logger from '../utils/logger';

export const createInquiry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Unauthorized.', 401));
    }

    const { propertyId, message, phone } = req.body;

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return next(new AppError('Property not found.', 404));
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        propertyId,
        userId: req.user.id,
        message,
        phone,
      },
      include: {
        property: {
          select: {
            title: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Inquiry submitted for property "${property.title}" by user ${req.user.email}`);

    res.status(201).json({
      status: 'success',
      data: { inquiry },
    });
  } catch (error) {
    next(error);
  }
};

export const getInquiries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Unauthorized.', 401));
    }

    let inquiries;

    if (req.user.role === 'ADMIN') {
      // Admins see all inquiries
      inquiries = await prisma.inquiry.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } else if (req.user.role === 'AGENT') {
      // Agents see inquiries for their properties
      inquiries = await prisma.inquiry.findMany({
        where: {
          property: {
            agentId: req.user.id,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } else {
      // Standard users see inquiries they submitted
      inquiries = await prisma.inquiry.findMany({
        where: {
          userId: req.user.id,
        },
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    }

    res.status(200).json({
      status: 'success',
      results: inquiries.length,
      data: { inquiries },
    });
  } catch (error) {
    next(error);
  }
};
