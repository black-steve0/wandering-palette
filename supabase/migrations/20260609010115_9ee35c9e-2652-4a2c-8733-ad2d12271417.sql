
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  mood TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO anon, authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all blog" ON public.blog_posts FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE public.todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.todos TO anon, authenticated;
GRANT ALL ON public.todos TO service_role;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all todos" ON public.todos FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  url TEXT,
  tag TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_items TO anon, authenticated;
GRANT ALL ON public.portfolio_items TO service_role;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all portfolio" ON public.portfolio_items FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE public.country_colors (
  country_code TEXT PRIMARY KEY,
  color TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.country_colors TO anon, authenticated;
GRANT ALL ON public.country_colors TO service_role;
ALTER TABLE public.country_colors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all country_colors" ON public.country_colors FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE public.map_meta (
  id INT PRIMARY KEY DEFAULT 1,
  title TEXT NOT NULL DEFAULT 'my world',
  CONSTRAINT only_one_row CHECK (id = 1)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.map_meta TO anon, authenticated;
GRANT ALL ON public.map_meta TO service_role;
ALTER TABLE public.map_meta ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public all map_meta" ON public.map_meta FOR ALL USING (true) WITH CHECK (true);
INSERT INTO public.map_meta (id, title) VALUES (1, 'my world') ON CONFLICT DO NOTHING;
