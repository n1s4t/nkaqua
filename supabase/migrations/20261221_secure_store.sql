BEGIN;

CREATE TABLE IF NOT EXISTS public.store_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.store_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_admins FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_store_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.store_admins WHERE user_id = (SELECT auth.uid())) $$;
REVOKE ALL ON FUNCTION public.is_store_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_store_admin() TO authenticated;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
-- Remove legacy permissive policies: adding restrictive-looking OR policies is insufficient.
DO $$ DECLARE p record; BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='products'
  LOOP EXECUTE format('DROP POLICY %I ON public.products', p.policyname); END LOOP;
END $$;
REVOKE ALL ON public.products FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
CREATE POLICY products_public_read ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY products_admin_insert ON public.products FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_store_admin()));
CREATE POLICY products_admin_update ON public.products FOR UPDATE TO authenticated USING ((SELECT public.is_store_admin())) WITH CHECK ((SELECT public.is_store_admin()));
CREATE POLICY products_admin_delete ON public.products FOR DELETE TO authenticated USING ((SELECT public.is_store_admin()));

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_valid_price;
ALTER TABLE public.products ADD CONSTRAINT products_valid_price CHECK (price >= 0 AND price < 1000000000);
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_valid_name;
ALTER TABLE public.products ADD CONSTRAINT products_valid_name CHECK (length(trim(name)) BETWEEN 1 AND 200) NOT VALID;
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_valid_slug;
ALTER TABLE public.products ADD CONSTRAINT products_valid_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 160) NOT VALID;

INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES ('products','products',true,2097152,ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT(id) DO UPDATE SET public=true,file_size_limit=2097152,allowed_mime_types=EXCLUDED.allowed_mime_types;
-- Supabase owns this table. Assert the existing platform RLS rather than changing ownership.
DO $$ BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='storage.objects'::regclass) THEN
    RAISE EXCEPTION 'Storage RLS must be enabled by the storage table owner';
  END IF;
END $$;
DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow public deletes" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
DROP POLICY IF EXISTS products_images_read ON storage.objects;
DROP POLICY IF EXISTS products_images_insert ON storage.objects;
DROP POLICY IF EXISTS products_images_delete ON storage.objects;
CREATE POLICY products_images_read ON storage.objects FOR SELECT TO anon,authenticated USING (bucket_id='products');
CREATE POLICY products_images_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id='products' AND (SELECT public.is_store_admin()) AND (storage.foldername(name))[1]=(SELECT auth.uid())::text);
CREATE POLICY products_images_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id='products' AND (SELECT public.is_store_admin()));

CREATE TABLE IF NOT EXISTS public.admin_upload_limits (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL,
  requests integer NOT NULL
);
ALTER TABLE public.admin_upload_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_upload_limits FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.consume_admin_upload_quota()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE count_now integer;
BEGIN
  IF NOT public.is_store_admin() THEN RETURN false; END IF;
  INSERT INTO public.admin_upload_limits AS limits(user_id,started_at,requests)
  VALUES(auth.uid(),clock_timestamp(),1)
  ON CONFLICT(user_id) DO UPDATE SET
    started_at = CASE WHEN limits.started_at < clock_timestamp()-interval '1 minute' THEN clock_timestamp() ELSE limits.started_at END,
    requests = CASE WHEN limits.started_at < clock_timestamp()-interval '1 minute' THEN 1 ELSE limits.requests+1 END
  WHERE limits.started_at < clock_timestamp()-interval '1 minute' OR limits.requests < 20
  RETURNING requests INTO count_now;
  RETURN count_now IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.consume_admin_upload_quota() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_admin_upload_quota() TO authenticated;

COMMIT;
