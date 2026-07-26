
-- Listing agents encountered through the deal scraper, deduped by phone number
CREATE TABLE public.agents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  brokerage TEXT,
  license_number TEXT,
  opted_out BOOLEAN NOT NULL DEFAULT false,
  opted_out_at TIMESTAMP WITH TIME ZONE,
  last_contacted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view agents"
ON public.agents FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can update agents"
ON public.agents FOR UPDATE TO authenticated USING (true);

-- On-market listings pulled from the deal scraper that look like fix-and-flip candidates
CREATE TABLE public.scraped_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'rentcast',
  external_id TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  price NUMERIC,
  bedrooms NUMERIC,
  bathrooms NUMERIC,
  square_footage NUMERIC,
  lot_size NUMERIC,
  year_built INTEGER,
  property_type TEXT,
  days_on_market INTEGER,
  listing_status TEXT,
  description TEXT,
  photo_url TEXT,
  listing_url TEXT,
  fixer_score INTEGER NOT NULL DEFAULT 0,
  fixer_signals TEXT[] NOT NULL DEFAULT '{}',
  agent_id UUID REFERENCES public.agents(id),
  status TEXT NOT NULL DEFAULT 'new',
  raw_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (source, external_id)
);

ALTER TABLE public.scraped_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view scraped_listings"
ON public.scraped_listings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can update scraped_listings"
ON public.scraped_listings FOR UPDATE TO authenticated USING (true);

CREATE INDEX idx_scraped_listings_fixer_score ON public.scraped_listings (fixer_score DESC);
CREATE INDEX idx_scraped_listings_agent_id ON public.scraped_listings (agent_id);

-- Outbound/inbound SMS log between the company and listing agents
CREATE TABLE public.sms_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL REFERENCES public.agents(id),
  listing_id UUID REFERENCES public.scraped_listings(id),
  direction TEXT NOT NULL CHECK (direction IN ('outbound', 'inbound')),
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  provider_sid TEXT,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.sms_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sms_messages"
ON public.sms_messages FOR SELECT TO authenticated USING (true);

CREATE INDEX idx_sms_messages_agent_id ON public.sms_messages (agent_id);
CREATE INDEX idx_sms_messages_listing_id ON public.sms_messages (listing_id);

-- Keep updated_at fresh on edit
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER agents_set_updated_at
BEFORE UPDATE ON public.agents
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER scraped_listings_set_updated_at
BEFORE UPDATE ON public.scraped_listings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
