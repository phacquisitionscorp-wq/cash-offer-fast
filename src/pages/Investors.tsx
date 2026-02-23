import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";

const Investors = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    email: "",
    investment_areas: "",
    property_types: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from("investor_inquiries").insert([formData]);
    setIsSubmitting(false);
    if (error) {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } else {
      setIsSubmitted(true);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center space-y-6 animate-fade-in-up">
          <CheckCircle className="w-16 h-16 text-primary mx-auto" />
          <h2 className="font-display text-3xl font-bold">Thank You</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            We've received your inquiry and will be in touch shortly with investment opportunities.
          </p>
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
    <div className="min-h-screen bg-background py-20 px-4">
      <div className="container mx-auto max-w-2xl">
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
        </Link>

        <div className="text-center mb-12 animate-fade-in-up">
          <p className="text-primary font-semibold tracking-widest uppercase text-sm mb-4">Investor Opportunities</p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold mb-6">For Real Estate Investors</h1>
          <div className="text-muted-foreground space-y-4 max-w-xl mx-auto text-left">
            <p>PH Acquisitions Corp works with real estate investors looking for off-market opportunities.</p>
            <p>We connect investors with discounted residential and commercial properties across major East Coast markets.</p>
            <p>If you are a cash buyer or investor looking for deals, we would like to work with you.</p>
          </div>
        </div>

        <div className="rounded-xl border gold-border bg-card p-6 sm:p-8 gold-glow animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h2 className="font-display text-xl font-semibold text-center mb-6">
            Get In <span className="text-primary">Touch</span>
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" name="full_name" required value={formData.full_name} onChange={handleChange} placeholder="John Doe" maxLength={100} />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" name="phone" type="tel" required value={formData.phone} onChange={handleChange} placeholder="(555) 555-5555" maxLength={20} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="john@example.com" maxLength={255} />
            </div>
            <div>
              <Label htmlFor="investment_areas">Investment Areas (City or State)</Label>
              <Input id="investment_areas" name="investment_areas" required value={formData.investment_areas} onChange={handleChange} placeholder="New York, New Jersey, Florida..." maxLength={200} />
            </div>
            <div>
              <Label htmlFor="property_types">Type of Properties Interested In</Label>
              <Input id="property_types" name="property_types" required value={formData.property_types} onChange={handleChange} placeholder="Residential, Commercial, Multi-family..." maxLength={200} />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" required value={formData.message} onChange={handleChange} placeholder="Tell us about your investment goals..." rows={4} maxLength={1000} />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Inquiry"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Investors;
