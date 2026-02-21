import { Clock, Calendar, Layers, Users } from "lucide-react";

const indicators = [
  { icon: Clock, text: "Fast Response Times" },
  { icon: Calendar, text: "Flexible Closing Dates" },
  { icon: Layers, text: "Simple Process" },
  { icon: Users, text: "Direct Buyers" },
];

const TrustIndicators = () => {
  return (
    <section className="py-16 px-4 bg-card">
      <div className="container mx-auto max-w-4xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {indicators.map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-3">
              <item.icon className="w-8 h-8 text-primary" />
              <p className="font-semibold text-sm">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustIndicators;
