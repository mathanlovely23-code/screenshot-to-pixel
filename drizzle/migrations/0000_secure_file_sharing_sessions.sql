CREATE TABLE public.share_sessions (
 id uuid PRIMARY KEY,
 owner_hash text NOT NULL,
 share_hash text NOT NULL,
 requester_hash text NOT NULL,
 files jsonb NOT NULL,
 state text NOT NULL DEFAULT 'uploading' CHECK (state IN ('uploading','ready','cancelled')),
 expires_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.share_sessions TO service_role;
REVOKE ALL ON public.share_sessions FROM anon, authenticated;
ALTER TABLE public.share_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX share_sessions_expiry_idx ON public.share_sessions(expires_at);
CREATE INDEX share_sessions_requester_idx ON public.share_sessions(requester_hash, created_at);
CREATE FUNCTION public.create_share_session(p_id uuid, p_owner_hash text, p_share_hash text, p_requester_hash text, p_files jsonb, p_expires_at timestamptz) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(918346);
 IF (SELECT count(*) FROM public.share_sessions WHERE created_at > now() - interval '1 hour') >= 100 OR (SELECT count(*) FROM public.share_sessions WHERE requester_hash = p_requester_hash AND created_at > now() - interval '1 hour') >= 10 THEN
  RAISE EXCEPTION 'Sharing limit reached. Please try again later.';
 END IF;
 INSERT INTO public.share_sessions(id,owner_hash,share_hash,requester_hash,files,expires_at) VALUES(p_id,p_owner_hash,p_share_hash,p_requester_hash,p_files,p_expires_at);
END; $$;
REVOKE ALL ON FUNCTION public.create_share_session(uuid,text,text,text,jsonb,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_share_session(uuid,text,text,text,jsonb,timestamptz) TO service_role;