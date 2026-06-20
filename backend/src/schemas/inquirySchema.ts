import { z } from 'zod';

export const createInquirySchema = z.object({
  body: z.object({
    propertyId: z.string({ required_error: 'Property ID is required' }).uuid('Invalid Property ID format'),
    message: z
      .string({ required_error: 'Inquiry message is required' })
      .min(10, 'Message must be at least 10 characters long'),
    phone: z.string().optional(),
  }),
});
