import { z } from 'zod';

const numericString = (schema: z.ZodTypeAny) =>
  z.preprocess((val) => {
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      return isNaN(parsed) ? undefined : parsed;
    }
    return val;
  }, schema);

const booleanString = z.preprocess((val) => {
  if (typeof val === 'string') {
    if (val.toLowerCase() === 'true') return true;
    if (val.toLowerCase() === 'false') return false;
  }
  return val;
}, z.boolean().optional());

export const createPropertySchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(3, 'Title must be at least 3 characters'),
    description: z.string({ required_error: 'Description is required' }).min(10, 'Description must be at least 10 characters'),
    price: numericString(z.number({ required_error: 'Price must be a number' }).positive('Price must be greater than 0')),
    location: z.string({ required_error: 'Location is required' }).min(2, 'Location is required'),
    address: z.string({ required_error: 'Address is required' }),
    bedrooms: numericString(z.number({ required_error: 'Bedrooms must be a number' }).int().nonnegative()),
    bathrooms: numericString(z.number({ required_error: 'Bathrooms must be a number' }).nonnegative()),
    area: numericString(z.number({ required_error: 'Area must be a number' }).positive('Area must be positive')),
    type: z.string({ required_error: 'Property type is required' }),
    status: z.enum(['FOR_SALE', 'FOR_RENT'], { required_error: 'Status must be FOR_SALE or FOR_RENT' }),
    featured: booleanString,
  }),
});

export const updatePropertySchema = z.object({
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().min(10).optional(),
    price: z.preprocess((val) => (val !== undefined ? Number(val) : undefined), z.number().positive().optional()),
    location: z.string().min(2).optional(),
    address: z.string().optional(),
    bedrooms: z.preprocess((val) => (val !== undefined ? Number(val) : undefined), z.number().int().nonnegative().optional()),
    bathrooms: z.preprocess((val) => (val !== undefined ? Number(val) : undefined), z.number().nonnegative().optional()),
    area: z.preprocess((val) => (val !== undefined ? Number(val) : undefined), z.number().positive().optional()),
    type: z.string().optional(),
    status: z.enum(['FOR_SALE', 'FOR_RENT']).optional(),
    featured: booleanString,
    images: z.preprocess((val) => {
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return [val]; }
      }
      return val;
    }, z.array(z.string())).optional(),
  }),
});
