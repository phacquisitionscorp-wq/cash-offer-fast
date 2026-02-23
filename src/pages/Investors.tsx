import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import phLogo from "@/assets/ph-logo.png";

const Investors = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    investment_areas: "",
    property_types: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from("investor_inquiries").insert([form]);
    setLoading(false);
    if (error) {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } else {
      setSubmitted(true);
      toast({ title: "Submitted!", description: "We'll be in touch soon." });
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center space-y-6 max-w-md">
          <img src={phLogo} alt="PH Acquisitions Corp" className="w-20 h-20 mx-auto object-contain" />
          <h2 className="font-display text-3xl font-bold text-primary">Thank You!</h2>
          <p className="text-muted-foreground">We received your inquiry and will reach out shortly.</p>
          <Link to="/">
            <Button variant="outline" className="gold-border mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-16 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-10">
          <Link to="/">
            <img src={phLogo} alt="PH Acquisitions Corp" className="w-20 h-20 mx-auto object-contain mb-4" />
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            For <span className="text-gold-gradient">Real Estate Investors</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm leading-relaxed">
            PH Acquisitions Corp works with real estate investors looking for off-market opportunities.
            We connect investors with discounted residential and commercial properties across major East Coast markets.
            If you are a cash buyer or investor looking for deals, we would like to work with you.
          </p>
        </div>

        <div className="rounded-xl border gold-border bg-card p-6 sm:p-8 gold-glow">
          <h2 className="font-display text-xl font-semibold text-center mb-6">
            Investor <span className="text-primary">Inquiry</span>
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" name="full_name" required value={form.full_name} onChange={handleChange} className="bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" name="phone" type="tel" required value={form.phone} onChange={handleChange} className="bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} className="bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="investment_areas">Investment Areas (City or State)</Label>
              <Input id="investment_areas" name="investment_areas" required value={form.investment_areas} onChange={handleChange} className="bg-secondary border-border" placeholder="e.g. New York, New Jersey" />
            </div>
            <div>
              <Label htmlFor="property_types">Type of Properties Interested In</Label>
              <Input id="property_types" name="property_types" required value={form.property_types} onChange={handleChange} className="bg-secondary border-border" placeholder="e.g. Residential, Multi-family, Commercial" />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" required value={form.message} onChange={handleChange} className="bg-secondary border-border min-h-[100px]" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting..." : "Submit Inquiry"}
            </Button>
          </form>
        </div>

        <div className="text-center mt-8">
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-3 h-3 inline mr-1" /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Investors;
