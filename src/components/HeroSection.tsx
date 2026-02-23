import LeadForm from "./LeadForm";
import heroHouse from "@/assets/hero-house.jpg";
import phLogo from "@/assets/ph-logo.png";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center py-20 px-4 overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroHouse}
          alt="Modern luxury house"
          className="w-full h-full object-cover opacity-30"
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background" />
        {/* Gold subtle glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Copy */}
          <div className="text-center lg:text-left animate-fade-in-up">
            <img src={phLogo} alt="PH Acquisitions Corp logo" className="w-28 h-28 mx-auto lg:mx-0 mb-4 object-contain" />
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6">
              Sell Your Property{" "}
              <span className="text-gold-gradient">Fast for Cash</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg mx-auto lg:mx-0">
              We buy residential and commercial properties and make fast cash offers.
              No repairs. No delays. No hassle.
            </p>
          </div>

          {/* Right: Form */}
          <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <div className="rounded-xl border gold-border bg-card p-6 sm:p-8 gold-glow">
              <h2 className="font-display text-2xl font-semibold text-center mb-6">
                Get Your <span className="text-primary">Cash Offer</span>
              </h2>
              <LeadForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
