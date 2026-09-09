-- SCRIPT PARA ASEGURAR TABLA DE NOTICIAS (CuevanaTV)
-- Ejecuta esto en el Editor SQL de Supabase

-- 1. Si existe 'app_news', renombrarla a 'news'
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'app_news') THEN
        ALTER TABLE public.app_news RENAME TO news;
    END IF;
END $$;

-- 2. Si NO existe 'news', crearla desde cero
CREATE TABLE IF NOT EXISTS public.news (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Asegurar RLS
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- 4. Política: Lectura pública para la App (noticias activas)
DROP POLICY IF EXISTS "Public access for active news" ON public.news;
CREATE POLICY "Public access for active news" ON public.news
    FOR SELECT USING (active = true);

-- 5. Política: Acceso total para administradores (Service Role)
-- Nota: El Service Role Key omite RLS por defecto, pero esto es por seguridad.
DROP POLICY IF EXISTS "Admin full access" ON public.news;
CREATE POLICY "Admin full access" ON public.news
    FOR ALL USING (true);
