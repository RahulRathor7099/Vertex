import { getPublishedState } from '../utils/publishSim';
import type { Product } from '../types';

export interface Category {
  slug: string;
  name: string;
}

// Fetch all products from DummyJSON (limit=0 returns all products in one request)
export async function fetchAllProducts(): Promise<Product[]> {
  const res = await fetch('https://dummyjson.com/products?limit=0');
  if (!res.ok) {
    throw new Error('Failed to fetch products');
  }
  const data = await res.json();
  
  // Map and inject the simulated published state
  return data.products.map((p: any) => ({
    ...p,
    published: getPublishedState(p.id)
  }));
}

// Fetch a single product by ID
export async function fetchProductById(id: number): Promise<Product> {
  const res = await fetch(`https://dummyjson.com/products/${id}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch product with id ${id}`);
  }
  const data = await res.json();
  
  return {
    ...data,
    published: getPublishedState(data.id)
  };
}

// Fetch product categories and normalize both string and object responses
export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch('https://dummyjson.com/products/categories');
  if (!res.ok) {
    throw new Error('Failed to fetch categories');
  }
  const data = await res.json();
  
  if (Array.isArray(data)) {
    return data.map((item: any) => {
      if (typeof item === 'string') {
        // Handle old string array format
        return {
          slug: item,
          name: item.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        };
      }
      // Handle new object format
      return {
        slug: item.slug || item.name,
        name: item.name || item.slug
      };
    });
  }
  return [];
}
