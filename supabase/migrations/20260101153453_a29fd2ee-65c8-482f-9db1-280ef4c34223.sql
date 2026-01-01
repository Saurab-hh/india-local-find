-- Create storage bucket for business and product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('business-images', 'business-images', true);

-- Allow anyone to view images
CREATE POLICY "Public can view business images"
ON storage.objects FOR SELECT
USING (bucket_id = 'business-images');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'business-images' AND auth.role() = 'authenticated');

-- Allow users to update their own images
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'business-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow users to delete their own images
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (bucket_id = 'business-images' AND auth.uid()::text = (storage.foldername(name))[1]);