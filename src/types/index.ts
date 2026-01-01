import { Database } from '@/integrations/supabase/types';

export type DbCategory = Database['public']['Tables']['categories']['Row'];
export type DbBusiness = Database['public']['Tables']['businesses']['Row'];
export type DbProduct = Database['public']['Tables']['products']['Row'];
export type DbReview = Database['public']['Tables']['reviews']['Row'];

export interface BusinessWithCategory extends DbBusiness {
  categories?: DbCategory | null;
}

export interface ProductWithBusiness extends DbProduct {
  businesses?: {
    id: string;
    name: string;
    city: string;
  } | null;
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
