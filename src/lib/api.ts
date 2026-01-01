import { supabase } from '@/integrations/supabase/client';
import { BusinessWithCategory, ProductWithBusiness, DbCategory } from '@/types';

export const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 
  'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
  'Chandigarh', 'Kochi', 'Indore', 'Bhopal', 'Surat'
];

export async function fetchCategories(): Promise<DbCategory[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return data || [];
}

export async function fetchCategoriesWithCount(): Promise<{ id: string; name: string; icon: string; color: string; count: number }[]> {
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  
  if (catError) throw catError;
  
  const { data: businesses } = await supabase
    .from('businesses')
    .select('category_id');
  
  const countMap: Record<string, number> = {};
  businesses?.forEach(b => {
    if (b.category_id) {
      countMap[b.category_id] = (countMap[b.category_id] || 0) + 1;
    }
  });
  
  return (categories || []).map(cat => ({
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    count: countMap[cat.id] || 0
  }));
}

export async function fetchBusinesses(filters?: {
  query?: string;
  city?: string;
  categoryId?: string;
  minRating?: number;
  verified?: boolean;
  sortBy?: 'rating' | 'name' | 'reviews';
  featured?: boolean;
  limit?: number;
}): Promise<BusinessWithCategory[]> {
  let query = supabase
    .from('businesses')
    .select('*, categories(*)');
  
  if (filters?.query) {
    query = query.or(`name.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
  }
  
  if (filters?.city) {
    query = query.eq('city', filters.city);
  }
  
  if (filters?.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }
  
  if (filters?.minRating) {
    query = query.gte('rating', filters.minRating);
  }
  
  if (filters?.verified) {
    query = query.eq('is_verified', true);
  }
  
  if (filters?.featured) {
    query = query.eq('is_featured', true);
  }
  
  // Sorting
  switch (filters?.sortBy) {
    case 'name':
      query = query.order('name', { ascending: true });
      break;
    case 'reviews':
      query = query.order('review_count', { ascending: false });
      break;
    default:
      query = query.order('rating', { ascending: false });
  }
  
  if (filters?.limit) {
    query = query.limit(filters.limit);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

export async function fetchBusiness(id: string): Promise<BusinessWithCategory | null> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*, categories(*)')
    .eq('id', id)
    .maybeSingle();
  
  if (error) throw error;
  return data;
}

export async function fetchProducts(filters?: {
  query?: string;
  categoryName?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  businessId?: string;
  limit?: number;
}): Promise<ProductWithBusiness[]> {
  let query = supabase
    .from('products')
    .select('*, businesses(id, name, city)');
  
  if (filters?.query) {
    query = query.or(`name.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
  }
  
  if (filters?.categoryName) {
    query = query.eq('category', filters.categoryName);
  }
  
  if (filters?.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice);
  }
  
  if (filters?.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice);
  }
  
  if (filters?.inStock) {
    query = query.eq('in_stock', true);
  }
  
  if (filters?.businessId) {
    query = query.eq('business_id', filters.businessId);
  }
  
  query = query.order('created_at', { ascending: false });
  
  if (filters?.limit) {
    query = query.limit(filters.limit);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

export async function createBusiness(business: {
  user_id: string;
  name: string;
  category_id: string;
  subcategory?: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  website?: string;
  image?: string;
  timings?: string;
  tags?: string[];
}) {
  const { data, error } = await supabase
    .from('businesses')
    .insert(business)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateBusiness(id: string, updates: Partial<{
  name: string;
  category_id: string;
  subcategory: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website: string;
  image: string;
  timings: string;
  tags: string[];
}>) {
  const { data, error } = await supabase
    .from('businesses')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteBusiness(id: string) {
  const { error } = await supabase
    .from('businesses')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function createProduct(product: {
  business_id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category?: string;
  in_stock?: boolean;
}) {
  const { data, error } = await supabase
    .from('products')
    .insert(product)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateProduct(id: string, updates: Partial<{
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  in_stock: boolean;
}>) {
  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function fetchUserBusinesses(userId: string): Promise<BusinessWithCategory[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*, categories(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}
