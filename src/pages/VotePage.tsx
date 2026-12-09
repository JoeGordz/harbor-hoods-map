import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import LiveBadge from "@/components/vote/LiveBadge";
import { useVoteBoard } from "@/lib/votes";

const COLLAPSED = 10;

const VotePage = () => {
  const [params] = useSearchParams();
  const picked = params.get("suburb");
  const { rows, loading, voted, total, vote } = useVoteBoard();
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const max = rows[0]?.votes || 1;
  const pickedRow = rows.find(r => r.slug === picked);
  const votedRow = rows.find(r => r.slug === voted);
  const rank = useMemo(() => new Map(rows.map((r, i) => [r.slug, i + 1])), [rows]);
  const q = query.trim().toLowerCase();
  const visible = q ? rows.filter(r => r.name.toLowerCase().includes(q)) : showAll ? rows : rows.slice(0, COLLAPSED);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-16 md:pt-20">
        <section className="container mx-auto max-w-4xl px-6 py-12 md:py-20">
          <Button variant="link" asChild className="mb-8 px-0 text-muted-foreground"><Link to="/#map"><ArrowLeft />Back to map</Link></Button>
          <div className="mb-3 flex items-center justify-between gap-4">
            <span className="text-caption text-muted-foreground">Vote</span>
            <LiveBadge />
          </div>
          <h1 className="font-title uppercase leading-[0.95] tracking-[0.01em] text-6xl md:text-8xl">Which suburb is next?</h1>
          <p className="mt-4 max-w-xl text-body-lg text-muted-foreground">Pick the suburb you want us to feature next. One vote each, and the leaderboard updates as votes come in.</p>
          <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">{loading ? "Loading votes…" : `${total.toLocaleString()} votes so far`}</p>

          {/* Call-to-action for the suburb they clicked on the map */}
          {!loading && (voted && votedRow ? (
            <div className="mt-10 flex items-center gap-4 border border-foreground bg-secondary/50 p-5" role="status">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-5 w-5" /></span>
              <p className="text-sm"><span className="font-bold tracking-[0.14em]">THANKS FOR VOTING.</span> You picked <strong>{votedRow.name}</strong>, currently #{rank.get(votedRow.slug)} with {votedRow.votes.toLocaleString()} votes. You can vote once per session.</p>
            </div>
          ) : pickedRow ? (
            <div className="mt-10 flex flex-col gap-4 border border-foreground p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-caption text-muted-foreground">{pickedRow.cityName}</p>
                <p className="font-title text-4xl uppercase tracking-[0.01em]">{pickedRow.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">#{rank.get(pickedRow.slug)} · {pickedRow.votes.toLocaleString()} votes</p>
              </div>
              <Button size="lg" onClick={() => vote(pickedRow.slug)}>Vote for {pickedRow.name}</Button>
            </div>
          ) : null)}

          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xs font-bold tracking-[0.14em]">LEADERBOARD</h2>
            <input
              type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a suburb"
              className="w-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-foreground sm:w-64" aria-label="Find a suburb"
            />
          </div>

          <ol className="mt-4 divide-y divide-border border-y border-border">
            {visible.map(r => {
              const mine = voted === r.slug;
              const isPicked = !voted && picked === r.slug;
              return (
                <li key={r.slug} className={`flex items-center gap-3 py-4 md:gap-5 ${mine ? "bg-secondary/60" : isPicked ? "bg-secondary/30" : ""}`}>
                  <span className="w-7 shrink-0 pl-1 text-sm tabular-nums text-muted-foreground md:w-9 md:pl-2">{rank.get(r.slug)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm font-bold tracking-[0.14em]">{r.name.toUpperCase()}</span>
                      <span className="shrink-0 text-sm tabular-nums">{r.votes.toLocaleString()}</span>
                    </div>
                    <div className="mt-2 h-2 w-full bg-muted" role="img" aria-label={`${r.name}: ${r.votes} votes`}>
                      <div className="h-full bg-foreground transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${Math.max(2, (r.votes / max) * 100)}%` }} />
                    </div>
                    <span className="mt-1 block text-[11px] text-muted-foreground">{r.cityName}</span>
                  </div>
                  <div className="w-24 shrink-0 text-right md:w-28">
                    {mine ? <span className="inline-flex items-center gap-1 text-xs font-bold tracking-[0.14em]"><Check className="h-4 w-4" />YOUR VOTE</span>
                      : <Button size="sm" variant="outline" disabled={!!voted} title={voted ? "You've already voted this session" : undefined} onClick={() => vote(r.slug)}>Vote</Button>}
                  </div>
                </li>
              );
            })}
            {!loading && visible.length === 0 && <li className="py-8 text-center text-sm text-muted-foreground">No suburbs match “{query}”.</li>}
          </ol>

          {!q && rows.length > COLLAPSED && (
            <div className="mt-6 text-center">
              <Button variant="outline" onClick={() => setShowAll(v => !v)}>{showAll ? "Show top 10" : `Show all ${rows.length} suburbs`}</Button>
            </div>
          )}
          <p className="mt-10 text-[11px] text-muted-foreground">Preview build: vote counts are sample numbers and are not shared between visitors yet.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default VotePage;
