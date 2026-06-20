import { Router } from 'express';
import { createInquiry, getInquiries } from '../controllers/inquiryController';
import { protect } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createInquirySchema } from '../schemas/inquirySchema';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Inquiries
 *   description: Property inquiry management
 */

/**
 * @swagger
 * /api/inquiries:
 *   post:
 *     summary: Submit a property inquiry (Authenticated Users)
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - propertyId
 *               - message
 *             properties:
 *               propertyId:
 *                 type: string
 *                 format: uuid
 *                 example: a8f45b63-12cd-4d1e-bf22-fca128a3854b
 *               message:
 *                 type: string
 *                 example: I would like to schedule a viewing for this apartment.
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *     responses:
 *       201:
 *         description: Inquiry submitted successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 */
router.post('/', protect, validate(createInquirySchema), createInquiry);

/**
 * @swagger
 * /api/inquiries:
 *   get:
 *     summary: Get inquiries (Admins see all, Agents see incoming for their listings, Users see their own submissions)
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of inquiries
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     inquiries:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           propertyId:
 *                             type: string
 *                           userId:
 *                             type: string
 *                           message:
 *                             type: string
 *                           phone:
 *                             type: string
 *                           createdAt:
 *                             type: string
 *                           property:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               title:
 *                                 type: string
 *                               price:
 *                                 type: number
 *                               images:
 *                                 type: array
 *                                 items:
 *                                   type: string
 *                           user:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 */
router.get('/', protect, getInquiries);

export default router;
