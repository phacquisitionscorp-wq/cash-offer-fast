import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const JVPartners = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.message) {
      toast({ title: "Please fill in all fields.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { data: savedInquiry, error } = await supabase.from("jv_inquiries").insert([form]).select().single();
    setLoading(false);
    if (error) {
      toast({
        title: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } else {
      // Send email notification (non-blocking — won't affect form success)
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
        await fetch(`${supabaseUrl}/functions/v1/send-lead-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": supabaseKey,
            "Authorization": `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({ ...savedInquiry, form_type: "jv" }),
        });
      } catch (emailErr) {
        console.error("Email notification failed (non-blocking):", emailErr);
      }
      navigate("/thank-you");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-10 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-4">
          Joint Venture <span className="text-primary">Opportunities</span>
        </h1>

        <p className="text-muted-foreground mb-10 leading-relaxed">
          PH Acquisitions Corp works with other real estate investors and
          wholesalers through joint venture partnerships. If you have a deal or
          want to collaborate, we are open to working together.
        </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border gold-border bg-card p-6 sm:p-8"
          >
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-md border gold-border bg-secondary px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
            <input
              name="phone"
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={handleChange}
              required
              className="w-full rounded-md border gold-border bg-secondary px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full rounded-md border gold-border bg-secondary px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
            <textarea
              name="message"
              placeholder="Tell us about the deal or partnership opportunity..."
              value={form.message}
              onChange={handleChange}
              required
              rows={5}
              className="w-full rounded-md border gold-border bg-secondary px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:brightness-110 transition-all duration-300 disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Inquiry"}
            </button>
          </form>
      </div>
    </div>
  );
};

export default JVPartners;
