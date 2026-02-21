import { Phone, Mail } from "lucide-react";

const ContactSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-3xl text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-10">
          Get In <span className="text-primary">Touch</span>
        </h2>

        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
          <a
            href="tel:+15166538675"
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
          >
            <Phone className="w-5 h-5 text-primary" />
            +1 (516) 653-8675
          </a>

          <a
            href="mailto:PHacquisitionscorp@gmail.com"
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
          >
            <Mail className="w-5 h-5 text-primary" />
            PHacquisitionscorp@gmail.com
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
