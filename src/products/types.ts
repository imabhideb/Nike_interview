export interface Product { id: string; name: string; description: string; category: string; priceCents: number; currency: string; stockQuantity: number; createdAt: string; updatedAt: string; }
export interface CreateProduct { name: string; description?: string; category: string; priceCents: number; currency?: string; stockQuantity?: number; }
export interface UpdateProduct { name?: string; description?: string; category?: string; priceCents?: number; currency?: string; stockQuantity?: number; }
export interface ListFilters { category?: string; minPriceCents?: number; maxPriceCents?: number; limit: number; cursor?: string; }
