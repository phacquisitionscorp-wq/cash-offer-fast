import { Building2, Users, ShieldCheck, ArrowUp } from "lucide-react";

const cards = [
  {
    icon: Building2,
    title: "Residential & Commercial",
    desc: "From single-family homes to multi-unit complexes and commercial buildings — we buy all property types.",
  },
  {
    icon: Users,
    title: "Local Market Experts",
    desc: "Our team lives and works in your community. We know the neighborhoods, values, and trends.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent & Honest",
    desc: "No hidden fees, no pressure. Just a fair offer and a simple closing process you can trust.",
  },
];

const stats = [
  { value: "200+", label: "Properties Bought" },
  { value: "24hr", label: "Avg. Offer Time" },
  { value: "98%", label: "Client Satisfaction" },
];

const AboutSection = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="py-20 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left column */}
          <div>
            <p className="text-primary font-semibold tracking-widest uppercase text-sm mb-4">
              About Us
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight mb-8">
              Your Trusted{" "}
              <span className="text-primary">Local Buyers</span>
            </h2>
            <div className="space-y-6 text-muted-foreground text-lg leading-relaxed">
              <p>
                We're a team of local real estate professionals who specialize in making fast, fair cash offers on residential and commercial properties. With deep roots in the community and years of experience, we understand the local market inside and out.
              </p>
              <p>
                Whether you're facing foreclosure, dealing with an inherited property, going through a divorce, or simply need to sell fast — we're here to help with a hassle-free, transparent process.
              </p>
            </div>

            {/* Stats */}
            <div className="flex gap-12 mt-10">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-bold text-primary">{stat.value}</p>
                  <p className="text-muted-foreground text-sm mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column - cards */}
          <div className="space-y-6">
            {cards.map((card) => (
              <div
                key={card.title}
                className="rounded-xl border gold-border bg-card p-6 flex gap-5 items-start"
              >
                <div className="rounded-lg bg-primary/15 p-3 shrink-0">
                  <card.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    {card.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}

            {/* Back to form button */}
            <div className="flex justify-end mt-4">
              <button
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:brightness-110 transition-all duration-300 text-sm uppercase tracking-wider"
              >
                <ArrowUp className="w-4 h-4" />
                Back to Form
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
