REVOKE ALL ON public.orders FROM anon, authenticated;
GRANT INSERT ON public.orders TO anon;