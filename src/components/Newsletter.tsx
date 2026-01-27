import { useState } from "react";
import { ArrowRight } from "lucide-react";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="py-24 md:py-32 bg-foreground text-background">
      <div className="container mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <span className="text-caption opacity-60">Stay Connected</span>
          <h2 className="text-headline">
            Join the ÉLAN community
          </h2>
          <p className="text-body-lg opacity-70 max-w-lg mx-auto">
            Be the first to discover new collections, exclusive offers, and style inspiration
            delivered straight to your inbox.
          </p>

          {isSubmitted ? (
            <div className="py-6">
              <p className="text-lg">Thank you for subscribing!</p>
              <p className="text-sm opacity-70 mt-2">
                We'll be in touch with exclusive updates and offers.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 bg-transparent border border-background/30 text-background placeholder:text-background/50 focus:outline-none focus:border-background transition-colors"
                required
              />
              <button
                type="submit"
                className="group inline-flex items-center justify-center gap-3 bg-background text-foreground px-6 py-4 text-sm tracking-wide hover:bg-cream transition-colors"
              >
                Subscribe
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          )}

          <p className="text-xs opacity-50">
            By subscribing, you agree to our Privacy Policy and consent to receive updates.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
