import { faker } from '@faker-js/faker';

export const createFakeProduct = () => ({
  id: faker.string.uuid(),
  name: faker.commerce.productName(),
  minPrice: faker.commerce.price(100),
  maxPrice: faker.commerce.price(5000),
  description: faker.commerce.productDescription(),
  category: faker.commerce.productCategory(),
});
