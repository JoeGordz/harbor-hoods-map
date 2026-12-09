import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import LiveBadge from "@/components/vote/LiveBadge";
import { useVoteBoard } from "@/lib/votes";

/** Home page section (replaces New Arrivals): top of the live leaderboard + link to the vote page. */
const VoteTeaser = () => {
  const { rows, loading, total } = useVoteBoard();
  const top = rows.slice(0, 5);
  const max = top[0]?.votes || 1;
  return (
    <section id="vote" className="scroll-mt-20 bg-secondary/50 py-24 md:py-32">
      <div className="container mx-auto grid gap-12 px-6 md:grid-cols-2 md:items-center">
        <div className="space-y-6">
          <LiveBadge />
          <h2 className="font-title uppercase leading-[0.95] tracking-[0.01em] text-5xl md:text-7xl">Vote for the next suburb</h2>
          <p className="max-w-md text-body-lg text-muted-foreground">Can't see your suburb yet? Click it on the map, or vote here, and help decide which one we feature next.</p>
          <Link to="/vote" onClick={() => window.scrollTo(0, 0)} className="group inline-flex items-center gap-3 bg-foreground px-8 py-4 text-sm tracking-wide text-background transition-colors hover:bg-charcoal">
            Cast your vote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div>
          <p className="mb-4 text-xs text-muted-foreground" aria-live="polite">{loading ? "Loading…" : `Top 5 of ${total.toLocaleString()} votes`}</p>
          <ol className="space-y-5">
            {top.map((r, i) => (
              <li key={r.slug}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-bold tracking-[0.14em]"><span className="mr-3 font-normal tabular-nums text-muted-foreground">{i + 1}</span>{r.name.toUpperCase()}</span>
                  <span className="text-sm tabular-nums">{r.votes.toLocaleString()}</span>
                </div>
                <div className="mt-2 h-2 bg-muted"><div className="h-full bg-foreground transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${(r.votes / max) * 100}%` }} /></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
export default VoteTeaser;
