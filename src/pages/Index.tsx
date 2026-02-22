import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import AboutSection from "@/components/AboutSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import TrustIndicators from "@/components/TrustIndicators";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <HowItWorks />
      <AboutSection />
      <WhyChooseUs />
      <TrustIndicators />
      <ContactSection />
      <Footer />
      <Chatbot />
    </div>
  );
};

export default Index;
