
CREATE TABLE public.jv_inquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.jv_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit JV inquiry" ON public.jv_inquiries FOR INSERT WITH CHECK (true);
