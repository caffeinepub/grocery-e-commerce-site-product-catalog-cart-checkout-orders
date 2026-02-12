import { Product } from '@/backend';

const PLACEHOLDER_IMAGE = '/assets/generated/product-placeholder.dim_512x512.png';

export function getProductImageUrl(product: Product): string {
  // For now, all products use the placeholder since we don't have actual product images
  // In a real app, you would map imageKey to actual image URLs
  return PLACEHOLDER_IMAGE;
}

