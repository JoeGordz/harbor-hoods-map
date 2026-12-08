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
    <section className="relative w-full overflow-hidden bg-background pt-16 md:flex md:h-svh md:items-center md:justify-center md:pt-0">
      <div className="relative mx-auto aspect-[3/4] w-full md:aspect-[16/9] md:w-[min(100vw,calc(100svh*16/9))]">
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
          className="absolute bottom-0 right-0 w-[78%] select-none md:left-[49.9%] md:right-auto md:w-[41%]"
        />

        {/* Headline + tag live in one box so they always scale and move together.
            The tag overlaps the bottom of the headline, as in the mockup. */}
        <div className="absolute left-[2%] top-[13%] aspect-[1264/769.5] w-[96%] md:left-[9.48%] md:top-[16.67%] md:w-[65.83%]">
          <h1 className="absolute left-[8.23%] top-0 w-[91.77%]">
            <span className="sr-only">For the kāinga, from the kāinga</span>
            <img src={headline} alt="" aria-hidden="true" className="block h-auto w-full" />
          </h1>
          <img
            src={tag}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-[9.1%] w-[83%] select-none"
          />
        </div>
      </div>
    </section>
  );
};
export default Hero;
