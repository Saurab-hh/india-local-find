export interface Business {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  website?: string;
  rating: number;
  reviewCount: number;
  image: string;
  isVerified: boolean;
  isFeatured: boolean;
  openNow?: boolean;
  timings?: string;
  tags: string[];
  products?: Product[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  businessId: string;
  businessName: string;
  category: string;
  inStock: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  color: string;
}

export interface SearchFilters {
  query: string;
  category: string;
  city: string;
  rating: number | null;
  verified: boolean;
  sortBy: 'rating' | 'name' | 'reviews';
}
