CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  items text NOT NULL,
  total text NOT NULL,
  payment text NOT NULL,
  notes text NOT NULL,
  delivery_type text,
  source text NOT NULL DEFAULT 'web'
);

GRANT INSERT ON public.orders TO anon;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anonymous customers can create order backups"
ON public.orders
FOR INSERT
TO anon
WITH CHECK (
  char_length(name) < 5000
  AND char_length(phone) < 5000
  AND char_length(address) < 5000
  AND char_length(items) < 5000
  AND char_length(total) < 5000
  AND char_length(payment) < 5000
  AND char_length(notes) < 5000
  AND (delivery_type IS NULL OR char_length(delivery_type) < 5000)
  AND char_length(source) < 5000
);