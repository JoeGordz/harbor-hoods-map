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
    <section className="relative w-full overflow-hidden bg-background pt-16 [container-type:inline-size] md:flex md:items-end md:justify-center md:pt-20">
      {/* Wellington map texture: full-bleed behind everything */}
      <img
        src={mapTexture}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[8%] w-full select-none opacity-60 [mask-image:linear-gradient(to_right,black_20%,transparent_70%)] md:left-[-18%] md:top-20"
      />

      {/* Stage: spans exactly the header's content width (left edge of the logo to
          right edge of the cart), ; on short screens everything scales down together, with the headline anchored to the left edge and the boy to the right edge, so the edges always line up. */}
      <div className="relative mx-auto aspect-[3/4] w-full md:aspect-auto md:h-[calc(1000*var(--u))] md:w-[calc(min(100cqw_-_4rem,1336px))] md:[--W:min(100cqw_-_4rem,1336px)] md:[--u:min(calc(calc(min(100cqw_-_4rem,1336px))/1442.5),calc(calc(100svh_-_5rem)/1000))]">
        {/* Boy on the bike: his right edge sits on the stage's right edge */}
        <img
          src={boy}
          alt="A boy on a bike in front of a round apartment tower"
          className="absolute bottom-0 right-0 w-[78%] select-none md:right-[calc(-18.35*var(--u))] md:w-[calc(840*var(--u))]"
        />

        {/* Headline + tag live in one box so they always scale and move together.
            The tag overlaps the bottom of the headline, as in the mockup.
            The headline's left edge sits on the stage's left edge. */}
        <div className="absolute left-[2%] top-[13%] aspect-[1264/769.5] w-[96%] md:left-[calc(-104*var(--u))] md:top-[calc(100*var(--u))] md:w-[calc(1264*var(--u))]">
          <h1 className="absolute left-[8.23%] top-0 w-[91.77%]">
            <span className="sr-only">For the kāinga, from the kāinga</span>
            <img src={headline} alt="" aria-hidden="true" className="block h-auto w-full" />
          </h1>
          <img
            src={tag}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-[9.1%] w-[83%] select-none md:w-[min(max(calc(1049*var(--u)),calc((var(--W)_-_617*var(--u))/0.8961)),calc(1700*var(--u)))]"
          />
        </div>
      </div>
    </section>
  );
};
export default Hero;
