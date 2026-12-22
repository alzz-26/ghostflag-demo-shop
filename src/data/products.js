import { notFound } from '../lib/errors.js';

export const products = [
  {
    id: 'mug-classic',
    name: 'Classic Mug',
    category: 'kitchen',
    tags: ['ceramic', 'coffee'],
    priceCents: 1250,
    weightGrams: 350,
    popularity: 82,
    stock: 40,
    discountable: true,
  },
  {
    id: 'mug-travel',
    name: 'Travel Mug',
    category: 'kitchen',
    tags: ['steel', 'coffee'],
    priceCents: 2400,
    weightGrams: 420,
    popularity: 64,
    stock: 25,
    discountable: true,
  },
  {
    id: 'grinder-hand',
    name: 'Hand Grinder',
    category: 'kitchen',
    tags: ['steel', 'coffee'],
    priceCents: 5600,
    weightGrams: 780,
    popularity: 71,
    stock: 8,
    discountable: true,
  },
  {
    id: 'desk-lamp',
    name: 'Desk Lamp',
    category: 'office',
    tags: ['steel', 'lighting'],
    priceCents: 4300,
    weightGrams: 1500,
    popularity: 58,
    stock: 12,
    discountable: true,
  },
  {
    id: 'notebook-dot',
    name: 'Dotted Notebook',
    category: 'office',
    tags: ['paper'],
    priceCents: 900,
    weightGrams: 250,
    popularity: 90,
    stock: 200,
    discountable: true,
  },
  {
    id: 'gift-card',
    name: 'Gift Card',
    category: 'gifts',
    tags: ['voucher'],
    priceCents: 5000,
    weightGrams: 0,
    popularity: 40,
    stock: 1000,
    discountable: false,
  },
];

const productsById = new Map(products.map((product) => [product.id, product]));

export function findProduct(productId) {
  const product = productsById.get(productId);
  if (!product) {
    throw notFound(`Unknown product: ${productId}`);
  }
  return product;
}
