import { supabase } from '@/integrations/supabase/client';

export async function uploadImage(
  file: File,
  userId: string,
  folder: 'businesses' | 'products'
): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${folder}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from('business-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading image:', error);
    return null;
  }

  const { data: { publicUrl } } = supabase.storage
    .from('business-images')
    .getPublicUrl(fileName);

  return publicUrl;
}

export async function deleteImage(imageUrl: string): Promise<boolean> {
  try {
    const url = new URL(imageUrl);
    const path = url.pathname.split('/business-images/')[1];
    
    if (!path) return false;

    const { error } = await supabase.storage
      .from('business-images')
      .remove([path]);

    if (error) {
      console.error('Error deleting image:', error);
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
