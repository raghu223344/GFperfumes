export interface Perfume {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: 'Men' | 'Women' | 'Unisex';
  description: string;
  notes: {
    top: string[];
    middle: string[];
    base: string[];
  };
  image: string;
  isSale?: boolean;
  salePrice?: number;
}

export interface CartItem extends Perfume {
  quantity: number;
}

export type SortOption = 'price-asc' | 'price-desc' | 'name-asc';

export interface AIResponse {
  recommendation: string;
  products: string[];
}
