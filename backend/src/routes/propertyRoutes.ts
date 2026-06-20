import { Router } from 'express';
import {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
  getSimilarProperties,
} from '../controllers/propertyController';
import { protect, restrictTo } from '../middlewares/auth';
import { upload } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import { createPropertySchema, updatePropertySchema } from '../schemas/propertySchema';
import { Role } from '@prisma/client';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Real-estate listing management
 */

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Retrieve properties with filtering, search, and pagination
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search keyword in title or description
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: Filter by location (city/neighborhood)
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum price
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum price
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Property type (e.g. Apartment, House, Condo)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [FOR_SALE, FOR_RENT]
 *         description: Filter by sale/rent status
 *       - in: query
 *         name: bedrooms
 *         schema:
 *           type: integer
 *         description: Number of bedrooms
 *       - in: query
 *         name: bathrooms
 *         schema:
 *           type: number
 *         description: Number of bathrooms
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filter featured properties
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of listings per page
 *     responses:
 *       200:
 *         description: List of matching properties
 */
router.get('/', getProperties);

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create a new property listing (Agents / Admins)
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - price
 *               - location
 *               - address
 *               - bedrooms
 *               - bathrooms
 *               - area
 *               - type
 *               - status
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               address:
 *                 type: string
 *               bedrooms:
 *                 type: integer
 *               bathrooms:
 *                 type: number
 *               area:
 *                 type: number
 *               type:
 *                 type: string
 *                 example: Apartment
 *               status:
 *                 type: string
 *                 enum: [FOR_SALE, FOR_RENT]
 *               featured:
 *                 type: boolean
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Property created successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - only AGENT or ADMIN roles
 */
router.post(
  '/',
  protect,
  restrictTo(Role.AGENT, Role.ADMIN),
  upload.array('images', 10),
  validate(createPropertySchema),
  createProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get details of a single property listing
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detailed property object
 *       404:
 *         description: Property not found
 */
router.get('/:id', getProperty);

/**
 * @swagger
 * /api/properties/{id}:
 *   put:
 *     summary: Update an existing property listing (Agents / Admins owner)
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               address:
 *                 type: string
 *               bedrooms:
 *                 type: integer
 *               bathrooms:
 *                 type: number
 *               area:
 *                 type: number
 *               type:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [FOR_SALE, FOR_RENT]
 *               featured:
 *                 type: boolean
 *               existingImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of currently saved image URLs to retain
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: New images to append
 *     responses:
 *       200:
 *         description: Property updated successfully
 *       403:
 *         description: Forbidden - not your listing
 *       404:
 *         description: Property not found
 */
router.put(
  '/:id',
  protect,
  restrictTo(Role.AGENT, Role.ADMIN),
  upload.array('images', 10),
  validate(updatePropertySchema),
  updateProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete a property listing (Owner Agent / Admin)
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Property deleted successfully
 *       403:
 *         description: Forbidden - not your listing
 *       404:
 *         description: Property not found
 */
router.delete('/:id', protect, restrictTo(Role.AGENT, Role.ADMIN), deleteProperty);

/**
 * @swagger
 * /api/properties/{id}/similar:
 *   get:
 *     summary: Retrieve similar listings based on type, price, and status
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of similar properties
 */
router.get('/:id/similar', getSimilarProperties);

export default router;
