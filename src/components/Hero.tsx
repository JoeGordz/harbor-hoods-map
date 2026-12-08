import mapTexture from "@/assets/home/map.webp";
import boy from "@/assets/home/boy.webp";
import headline from "@/assets/home/headline.svg";
import tag from "@/assets/home/tag.webp";

/**
 * Home hero, laid out on a 1920x1080 stage (percentages of the stage) from the
 * design mockup. Layer order, back to front: map texture, boy, headline, tag.
 * The headline is an outlined SVG so no web font is needed; the real words are
 * kept as visually-hidden text for screen readers and search engines.
 */
const Hero = () => {
  return (
    <section className="relative w-full overflow-hidden bg-background pt-16 md:pt-0">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[2200px] md:aspect-[16/9]">
        {/* Wellington map texture */}
        <img
          src={mapTexture}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[8%] w-full select-none opacity-60 [mask-image:linear-gradient(to_right,black_20%,transparent_70%)] md:top-[7.4%] md:w-[100%]"
        />

        {/* Boy on the bike */}
        <img
          src={boy}
          alt="A boy on a bike in front of a round apartment tower"
          className="absolute bottom-0 right-0 w-[78%] select-none md:left-[52%] md:right-auto md:w-[37%]"
        />

        {/* Headline */}
        <h1 className="absolute left-[4%] top-[14%] w-[92%] md:left-[14.9%] md:top-[16.7%] md:w-[60.4%]">
          <span className="sr-only">For the kāinga, from the kāinga</span>
          <img src={headline} alt="" aria-hidden="true" className="block h-auto w-full" />
        </h1>

        {/* Spray-paint HOODZ tag, over everything */}
        <img
          src={tag}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[-6%] top-[34%] w-[100%] select-none md:left-[13.4%] md:top-[32%] md:w-[45%]"
        />
      </div>
    </section>
  );
};
export default Hero;
