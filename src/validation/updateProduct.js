import Joi from 'joi';

export const updateProductSchema = Joi.object({
  name: Joi.string().min(3).max(25),
  price: Joi.number().positive(),
  description: Joi.string().optional(),
  category: Joi.string().valid('books', 'electronics', 'clothing', 'other'),
}).min(1);
