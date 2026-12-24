import createHttpError from 'http-errors';
import { Product } from '../db/models/product.js';
import { createPaginationData } from '../utils/createPaginationData.js';

export const getAllProducts = async ({
  page,
  perPage,
  sortOrder,
  sortBy,
  filters = {},
}) => {
  console.log('FILTERS:', filters);
  const offset = (page - 1) * perPage;
  const productFiltersConditions = Product.find();
  const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  if (filters.name) {
    productFiltersConditions.where('name').regex(new RegExp(filters.name, 'i'));
  }
  if (filters.category) {
    if (Array.isArray(filters.category)) {
      productFiltersConditions.where('category').in(filters.category);
    } else {
      productFiltersConditions.where('category').equals(filters.category);
    }
  }
  if (filters.description) {
    productFiltersConditions
      .where('description')
      .regex(new RegExp(escapeRegex(filters.description), 'i'));
  }
  if (filters.minPrice !== undefined) {
    productFiltersConditions.where('price').gte(filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    productFiltersConditions.where('price').lte(filters.maxPrice);
  }
  const [products, productsCount] = await Promise.all([
    Product.find()
      .merge(productFiltersConditions)
      .skip(offset)
      .limit(perPage)
      .sort({
        [sortBy]: sortOrder,
      }),
    Product.find().merge(productFiltersConditions).countDocuments().exec(),
  ]);

  const paginationData = createPaginationData(page, perPage, productsCount);

  return {
    data: products,
    ...paginationData,
  };
};
export const getProductById = async (productId) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  return product;
};
export const createProduct = async (payload) => {
  const newProduct = await Product.create(payload);
  return newProduct;
};
export const updateProduct = async (productId, payload) => {
  const product = await Product.findOneAndUpdate({ _id: productId }, payload, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  return product;
};
export const upsertProduct = async (productId, payload) => {
  const product = await Product.findById(productId);
  if (product) {
    product.set(payload);
    return { isNew: false, product: await product.save() };
  }
  return {
    isNew: true,
    product: await Product.create({ ...payload, _id: productId }),
  };
};

export const deleteProductById = async (productId) => {
  const product = await Product.findByIdAndDelete(productId);
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  return product;
};
