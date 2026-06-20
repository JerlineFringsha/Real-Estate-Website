import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AppError } from '../utils/appError';
import logger from '../utils/logger';
import fs from 'fs';
import path from 'path';

export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Unauthorized.', 401));
    }

    const {
      title,
      description,
      price,
      location,
      address,
      bedrooms,
      bathrooms,
      area,
      type,
      status,
      featured,
    } = req.body;

    // Process uploaded files
    const images: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: any) => {
        // Store relative path so frontend can easily build full URL
        images.push(`/uploads/${file.filename}`);
      });
    }

    const property = await prisma.property.create({
      data: {
        title,
        description,
        price,
        location,
        address,
        bedrooms,
        bathrooms,
        area,
        type,
        status,
        featured: featured || false,
        images,
        agentId: req.user.id,
      },
    });

    logger.info(`Property created: ${property.title} by agent ${req.user.email}`);

    res.status(201).json({
      status: 'success',
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

export const getProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      location,
      minPrice,
      maxPrice,
      type,
      status,
      bedrooms,
      bathrooms,
      featured,
      page = '1',
      limit = '10',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (location) {
      where.location = { contains: location as string, mode: 'insensitive' };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (type) {
      where.type = type as string;
    }

    if (status) {
      where.status = status as string;
    }

    if (bedrooms) {
      where.bedrooms = parseInt(bedrooms as string, 10);
    }

    if (bathrooms) {
      where.bathrooms = parseFloat(bathrooms as string);
    }

    if (featured) {
      where.featured = featured === 'true';
    }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.property.count({ where }),
    ]);

    res.status(200).json({
      status: 'success',
      results: properties.length,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: { properties },
    });
  } catch (error) {
    next(error);
  }
};

export const getProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!property) {
      return next(new AppError('Property not found.', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!req.user) {
      return next(new AppError('Unauthorized.', 401));
    }

    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      return next(new AppError('Property not found.', 404));
    }

    // Check ownership (only listing agent or admin can edit)
    if (property.agentId !== req.user.id && req.user.role !== 'ADMIN') {
      return next(new AppError('You do not have permission to edit this listing.', 403));
    }

    const {
      title,
      description,
      price,
      location,
      address,
      bedrooms,
      bathrooms,
      area,
      type,
      status,
      featured,
      images: existingImages, // array of already existing images to retain
    } = req.body;

    // Build update data
    const updateData: any = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (price) updateData.price = price;
    if (location) updateData.location = location;
    if (address) updateData.address = address;
    if (bedrooms !== undefined) updateData.bedrooms = bedrooms;
    if (bathrooms !== undefined) updateData.bathrooms = bathrooms;
    if (area !== undefined) updateData.area = area;
    if (type) updateData.type = type;
    if (status) updateData.status = status;
    if (featured !== undefined) updateData.featured = featured;

    // Handle images
    let finalImages: string[] = [];
    if (existingImages) {
      finalImages = Array.isArray(existingImages)
        ? existingImages
        : [existingImages];
    } else {
      // If not passed, default to keeping current images
      finalImages = [...property.images];
    }

    // Add new uploads
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: any) => {
        finalImages.push(`/uploads/${file.filename}`);
      });
    }

    // Delete physically removed images from local disk
    const removedImages = property.images.filter((img) => !finalImages.includes(img));
    removedImages.forEach((img) => {
      const filePath = path.join(process.cwd(), 'public', img);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) logger.error(`Failed to delete file: ${filePath}`, err);
        });
      }
    });

    updateData.images = finalImages;

    const updatedProperty = await prisma.property.update({
      where: { id },
      data: updateData,
    });

    logger.info(`Property updated: ${updatedProperty.title} by agent ${req.user.email}`);

    res.status(200).json({
      status: 'success',
      data: { property: updatedProperty },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!req.user) {
      return next(new AppError('Unauthorized.', 401));
    }

    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      return next(new AppError('Property not found.', 404));
    }

    // Check ownership
    if (property.agentId !== req.user.id && req.user.role !== 'ADMIN') {
      return next(new AppError('You do not have permission to delete this listing.', 403));
    }

    // Delete physical files from disk
    property.images.forEach((img) => {
      const filePath = path.join(process.cwd(), 'public', img);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) logger.error(`Failed to delete file: ${filePath}`, err);
        });
      }
    });

    await prisma.property.delete({
      where: { id },
    });

    logger.info(`Property deleted: ${property.title} by agent ${req.user.email}`);

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const getSimilarProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const currentProperty = await prisma.property.findUnique({
      where: { id },
    });

    if (!currentProperty) {
      return next(new AppError('Property not found.', 404));
    }

    // Similar criteria:
    // 1. Same Type (Apartment, House, etc.)
    // 2. Same status (FOR_SALE vs FOR_RENT)
    // 3. Price +/- 25%
    // 4. Exclude current property
    const priceMin = currentProperty.price * 0.75;
    const priceMax = currentProperty.price * 1.25;

    const similarProperties = await prisma.property.findMany({
      where: {
        id: { not: id },
        type: currentProperty.type,
        status: currentProperty.status,
        price: {
          gte: priceMin,
          lte: priceMax,
        },
      },
      take: 4,
      orderBy: { createdAt: 'desc' },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // If we didn't find enough, backfill with same type (without price restriction)
    if (similarProperties.length < 2) {
      const additional = await prisma.property.findMany({
        where: {
          id: {
            notIn: [id, ...similarProperties.map((p) => p.id)],
          },
          type: currentProperty.type,
        },
        take: 4 - similarProperties.length,
        orderBy: { price: 'asc' },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
      similarProperties.push(...additional);
    }

    res.status(200).json({
      status: 'success',
      results: similarProperties.length,
      data: { properties: similarProperties },
    });
  } catch (error) {
    next(error);
  }
};
