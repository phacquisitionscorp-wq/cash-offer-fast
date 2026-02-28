import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ThankYou = () => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4">
    <div className="text-center space-y-6 animate-fade-in-up">
      <CheckCircle className="w-16 h-16 text-primary mx-auto" />
      <h1 className="font-display text-3xl sm:text-4xl font-bold">Thank You!</h1>
      <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
        We will contact you soon. A representative from PH Acquisitions Corp will reach out within 24 hours.
      </p>
      <Link to="/">
        <Button variant="outline" className="gold-border mt-4 gold-glow">
          Back to Home
        </Button>
      </Link>
    </div>
  </div>
);

export default ThankYou;
