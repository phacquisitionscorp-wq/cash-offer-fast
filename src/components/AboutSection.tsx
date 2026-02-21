const AboutSection = () => {
  return (
    <section className="py-20 px-4 bg-card">
      <div className="container mx-auto max-w-3xl text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">
          About <span className="text-primary">PH Acquisitions</span>
        </h2>
        <div className="space-y-5 text-muted-foreground text-lg leading-relaxed">
          <p>
            PH Acquisitions Corp specializes in purchasing residential and commercial properties.
          </p>
          <p>
            We provide fast, fair cash offers and simple closings without unnecessary delays or repairs.
          </p>
          <p>
            We work directly with property owners to make the selling process smooth and stress-free.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
