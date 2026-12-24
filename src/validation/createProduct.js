import Joi from 'joi';

export const createProductSchema = Joi.object({
  name: Joi.string().min(3).max(25).required(),
  price: Joi.number().positive().required(),
  description: Joi.string().optional(),
  category: Joi.string()
    .valid('books', 'electronics', 'clothing', 'other')
    .default('other')
    .required(),
});
