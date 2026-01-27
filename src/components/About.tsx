const About = () => {
  return (
    <section id="about" className="py-24 md:py-32">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div className="space-y-8 max-w-xl">
            <span className="text-caption text-muted-foreground">Our Philosophy</span>
            <h2 className="text-headline">
              Crafted with intention,
              <br />
              designed to last
            </h2>
            <div className="space-y-6 text-body-lg text-muted-foreground">
              <p>
                At ÉLAN, we believe that true style transcends trends. Each piece in our collection
                is thoughtfully designed with a focus on quality materials, timeless silhouettes,
                and sustainable practices.
              </p>
              <p>
                Our commitment to ethical production means partnering with artisans who share our
                values, ensuring every garment tells a story of craftsmanship and care.
              </p>
            </div>
            <a
              href="#"
              className="inline-flex items-center gap-3 text-sm tracking-wide link-underline"
            >
              Learn more about our story
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-8 lg:pl-16">
            {[
              { number: "15+", label: "Years of Excellence" },
              { number: "50K+", label: "Happy Customers" },
              { number: "100%", label: "Sustainable Fabrics" },
              { number: "12", label: "Global Boutiques" },
            ].map((stat) => (
              <div key={stat.label} className="text-center lg:text-left">
                <div className="text-4xl md:text-5xl font-serif mb-2">{stat.number}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
