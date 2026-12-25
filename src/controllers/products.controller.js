import {
  createProduct,
  deleteProductById,
  getAllProducts,
  getProductById,
  updateProduct,
  upsertProduct,
} from '../services/products.js';
import {
  parseFiltersProducts,
  parsePaginationParams,
  parseSortParams,
} from '../utils/parse.js';

export const getAllProductsController = async (req, res) => {
  const { page, perPage } = parsePaginationParams(req.query);
  const { sortBy, sortOrder } = parseSortParams(req.query);
  const filters = parseFiltersProducts(req.query);
  const products = await getAllProducts({
    userId: req.user._id,
    page,
    perPage,
    sortBy,
    sortOrder,
    filters,
  });
  res.json({
    status: 200,
    message: 'Successfully found products',
    data: products,
  });
};
export const getProductByIdController = async (req, res) => {
  const { productId } = req.params;
  const product = await getProductById(productId, req.user._id);
  res.json({
    status: 200,
    message: `Successfully found products with id ${productId}!`,
    data: product,
  });
};
export const createProductController = async (req, res) => {
  const payload = { ...req.body, userId: req.user._id };
  const newProduct = await createProduct(payload);

  return res.status(201).json({
    status: 201,
    message: 'Successfully created product!',
    data: newProduct,
  });
};
export const patchProductController = async (req, res) => {
  const { productId } = req.params;
  const { product } = await updateProduct(productId, req.body, {
    upsert: false,
    userId: req.user._id,
  });
  return res.json({
    message: `Successfully updated product with id ${productId}`,
    status: 200,
    data: product,
  });
};
export const upsertProductController = async (req, res) => {
  const { productId } = req.params;
  const { product, isNew } = await upsertProduct(
    productId,
    req.body,
    req.user._id,
  );
  const status = isNew ? 201 : 200;
  return res.status(status).json({
    message: isNew
      ? 'Successfully created product!'
      : `Successfully updated product with id ${productId}`,
    status,
    data: product,
  });
};
export const deleteProductController = async (req, res) => {
  const { productId } = req.params;
  await deleteProductById(productId, req.user._id);

  res.status(204).send();
};
