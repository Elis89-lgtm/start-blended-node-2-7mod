import { Router } from 'express';
import {
  createProductController,
  deleteProductController,
  getAllProductsController,
  getProductByIdController,
  patchProductController,
  upsertProductController,
} from '../controllers/products.controller.js';
import { validateMongoDBId } from '../middlewares/validate-mongo-id.js';
import { validateBody } from '../middlewares/validate-body-middleware.js';
import { createProductSchema } from '../validation/createProduct.js';
import { updateProductSchema } from '../validation/updateProduct.js';
import { authenticate } from '../middlewares/authenticate-middleware.js';

const productsRouter = Router();
productsRouter.use(authenticate);
productsRouter.use('/:productId', validateMongoDBId('productId'));
productsRouter.get('/', getAllProductsController);
productsRouter.get('/:productId', getProductByIdController);
productsRouter.post(
  '/',
  validateBody(createProductSchema),
  createProductController,
);
productsRouter.patch(
  '/:productId',
  validateBody(updateProductSchema),
  patchProductController,
);
productsRouter.put(
  '/:productId',
  validateBody(createProductSchema),
  upsertProductController,
);
productsRouter.delete('/:productId', deleteProductController);
export default productsRouter;
