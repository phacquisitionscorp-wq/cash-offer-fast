
CREATE POLICY "Authenticated users can view jv_inquiries"
ON public.jv_inquiries
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view investor_inquiries"
ON public.investor_inquiries
FOR SELECT
TO authenticated
USING (true);
