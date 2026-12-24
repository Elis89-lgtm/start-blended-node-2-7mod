const parseNumber = (value, defaultValue) => {
  if (typeof value !== 'string') {
    return defaultValue;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return defaultValue;
  }
  return parsed;
};
export const parseString = (value) => {
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
};

export const parsePaginationParams = (query) => {
  return {
    page: parseNumber(query.page, 1),
    perPage: parseNumber(query.perPage, 10),
  };
};

const parseSortOrder = (value) => {
  if (['asc', 'desc'].includes(value)) {
    return value;
  }
  return 'asc';
};

const parseSortBy = (value) => {
  if (['name', 'category', 'price', 'createdAt'].includes(value)) {
    return value;
  }
  return '_id';
};
export const parseSortParams = (obj) => {
  return {
    sortOrder: parseSortOrder(obj.sortOrder),
    sortBy: parseSortBy(obj.sortBy),
  };
};
export const parseProductCategory = (value) => {
  const allowed = ['books', 'electronics', 'clothing', 'other'];
  return allowed.includes(value) ? value : undefined;
};
const parsePrice = (value) => {
  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};
export const parseFiltersProducts = (obj) => {
  return {
    name: parseString(obj.name),
    category: parseProductCategory(obj.category),
    description: parseString(obj.description),
    minPrice: parsePrice(obj.minPrice),
    maxPrice: parsePrice(obj.maxPrice),
  };
};
