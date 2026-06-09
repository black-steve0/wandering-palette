
CREATE TABLE public.languages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  flag text,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.languages TO anon, authenticated;
GRANT ALL ON public.languages TO service_role;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all languages" ON public.languages FOR ALL TO public USING (true) WITH CHECK (true);

CREATE TABLE public.language_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  language_id uuid NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'word',
  content text NOT NULL,
  translation text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.language_entries TO anon, authenticated;
GRANT ALL ON public.language_entries TO service_role;
ALTER TABLE public.language_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all language_entries" ON public.language_entries FOR ALL TO public USING (true) WITH CHECK (true);
