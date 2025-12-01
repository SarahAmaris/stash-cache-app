/*
  # Storage Policies for Fabric Images

  ## Overview
  Creates RLS policies for the fabric-images storage bucket
  
  ## Security
  - Users can upload images to their own folder (user_id)
  - All authenticated users can view fabric images (for sharing/browsing)
  - Users can only update/delete their own images
*/

-- Storage policies for fabric-images bucket
CREATE POLICY "Users can upload fabric images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'fabric-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view fabric images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'fabric-images');

CREATE POLICY "Users can update own fabric images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'fabric-images' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'fabric-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own fabric images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'fabric-images' AND auth.uid()::text = (storage.foldername(name))[1]);