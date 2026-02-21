import { MapPin, Eye, Zap, Wrench, Briefcase } from "lucide-react";

const reasons = [
  { icon: MapPin, title: "Local Market Knowledge" },
  { icon: Eye, title: "Transparent Offers" },
  { icon: Zap, title: "Fast Closing" },
  { icon: Wrench, title: "No Repairs Required" },
  { icon: Briefcase, title: "Professional Service" },
];

const WhyChooseUs = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-5xl">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-14">
          Why Choose <span className="text-primary">PH Acquisitions</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {reasons.map((r, i) => (
            <div key={i} className="text-center group">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                <r.icon className="w-6 h-6 text-primary" />
              </div>
              <p className="font-semibold text-sm">{r.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
