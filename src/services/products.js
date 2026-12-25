import createHttpError from 'http-errors';
import { Product } from '../db/models/product.js';
import { createPaginationData } from '../utils/createPaginationData.js';

export const getAllProducts = async ({
  page,
  perPage,
  sortOrder,
  sortBy,
  userId,
  filters = {},
}) => {
  console.log('FILTERS:', filters);
  const offset = (page - 1) * perPage;
  const productFiltersConditions = Product.find({ userId });
  const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  if (filters.name) {
    productFiltersConditions
      .where('name')
      .regex(new RegExp(escapeRegex(filters.name), 'i'));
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
export const getProductById = async (productId, userId) => {
  const product = await Product.findOne({ _id: productId, userId });
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  return product;
};
export const createProduct = async (payload) => {
  const newProduct = await Product.create(payload);
  return newProduct;
};
export const updateProduct = async (
  productId,
  payload,
  { userId, upsert = false } = {},
) => {
  const product = await Product.findOneAndUpdate(
    { _id: productId, userId },
    { $set: payload },
    {
      new: true,
      upsert,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  const isNew =
    upsert && product.createdAt?.getTime() === product.updatedAt?.getTime();

  return { product, isNew };
};
export const upsertProduct = async (productId, payload, userId) => {
  const product = await Product.findOne({ _id: productId, userId });
  if (product) {
    product.set(payload);
    return { isNew: false, product: await product.save() };
  }
  try {
    return {
      isNew: true,
      product: await Product.create({ ...payload, _id: productId, userId }),
    };
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(409, 'Product ID already exists');
    }
    throw error;
  }
};

export const deleteProductById = async (productId, userId) => {
  const product = await Product.findOneAndDelete({ _id: productId, userId });
  if (!product) {
    throw createHttpError(404, 'Product not found');
  }
  return product;
};
