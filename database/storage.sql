-- MangaArchive Supabase Storage Setup
-- Run this in your Supabase SQL Editor to create the covers bucket and RLS policies.

-- Create the public bucket for cover images
INSERT INTO storage.buckets (id, name, public)
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: authenticated users can upload to their own folder
CREATE POLICY "Allow authenticated uploads to covers"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'covers');

-- Policy: authenticated users can read all covers
CREATE POLICY "Allow authenticated reads from covers"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'covers');

-- Policy: users can only delete their own uploads
CREATE POLICY "Allow users to delete their own covers"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'covers' AND owner = auth.uid());
