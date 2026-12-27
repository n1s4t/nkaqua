BEGIN;
-- Run once after confirming the sole existing administrator is the owner.
ALTER TABLE public.store_admins ADD COLUMN is_owner boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX store_single_owner ON public.store_admins (is_owner) WHERE is_owner;
DO $$
BEGIN
  IF (SELECT count(*) FROM public.store_admins) <> 1 OR NOT EXISTS (
    SELECT 1 FROM public.store_admins a JOIN auth.users u ON u.id = a.user_id
    WHERE u.email_confirmed_at IS NOT NULL AND u.deleted_at IS NULL
      AND (u.banned_until IS NULL OR u.banned_until <= now())
  ) THEN
    RAISE EXCEPTION 'Expected one verified active administrator. Review ownership before continuing.';
  END IF;
  UPDATE public.store_admins SET is_owner = true;
END $$;

-- Only the owner may list or modify the team. Never return a customer directory.
CREATE FUNCTION public.admin_team(command text, member_email text DEFAULT NULL, member_id uuid DEFAULT NULL)
RETURNS TABLE (id uuid, email text, owner boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE target uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.store_admins a WHERE a.user_id = auth.uid() AND a.is_owner) THEN
    RAISE insufficient_privilege;
  END IF;
  CASE command
    WHEN 'add' THEN
      SELECT u.id INTO STRICT target FROM auth.users u
      WHERE lower(u.email) = lower(btrim(member_email)) AND u.email_confirmed_at IS NOT NULL
        AND u.deleted_at IS NULL AND NOT u.is_anonymous
        AND (u.banned_until IS NULL OR u.banned_until <= now())
      FOR UPDATE;
      INSERT INTO public.store_admins(user_id) VALUES (target);
    WHEN 'remove' THEN
      DELETE FROM public.store_admins a WHERE a.user_id = member_id AND NOT a.is_owner;
      IF NOT FOUND THEN RAISE EXCEPTION 'Member cannot be removed'; END IF;
    WHEN 'list' THEN NULL;
    ELSE RAISE EXCEPTION 'Unknown team action';
  END CASE;
  RETURN QUERY SELECT a.user_id, u.email::text, a.is_owner
    FROM public.store_admins a JOIN auth.users u ON u.id = a.user_id
    ORDER BY a.is_owner DESC, a.created_at;
END $$;
REVOKE ALL ON FUNCTION public.admin_team(text,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_team(text,text,uuid) TO authenticated;
COMMIT;
