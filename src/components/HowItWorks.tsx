import { ClipboardList, DollarSign, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "Submit Property Information",
    description: "Fill out our simple form with your property details.",
  },
  {
    icon: DollarSign,
    title: "Receive Cash Offer",
    description: "We review your property and present a fair cash offer.",
  },
  {
    icon: CheckCircle,
    title: "Close and Get Paid",
    description: "Accept the offer, close on your timeline, and get paid.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-5xl">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-4">
          How It <span className="text-primary">Works</span>
        </h2>
        <p className="text-muted-foreground text-center mb-14 max-w-xl mx-auto">
          Three simple steps to selling your property for cash.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <div
              key={i}
              className="text-center p-8 rounded-xl border gold-border bg-card hover:gold-glow transition-all duration-500 group"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors">
                <step.icon className="w-7 h-7 text-primary" />
              </div>
              <div className="text-primary font-display text-sm mb-2">Step {i + 1}</div>
              <h3 className="font-display text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground text-sm">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
