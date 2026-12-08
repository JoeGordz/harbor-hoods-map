import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadBoundaries } from "@/components/map/data";
import { isSuburbUnlocked, type CitySlug } from "@/components/map/config";

/**
 * MOCK vote store. Counts are sample numbers kept in this browser tab's
 * sessionStorage (so "one vote per session" really holds), and a timer adds
 * pretend votes so the board looks live. Swap the three functions marked
 * BACKEND for real calls (e.g. a database table) to make the totals shared.
 */
export type VoteRow = { slug: string; name: string; city: CitySlug | undefined; cityName: string | undefined; votes: number };
type Stored = { counts: Record<string, number>; voted: string | null };
const KEY = "hoodz.vote-mock.v1";

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const seedCount = (slug: string) => { const r = (hash(slug) % 1000) / 1000; return 6 + Math.floor(Math.pow(r, 2.4) * 520); };

const read = (): Stored | null => { try { const raw = sessionStorage.getItem(KEY); return raw ? JSON.parse(raw) as Stored : null; } catch { return null; } };
const write = (s: Stored) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: votes still work for this page view */ } };

export function useVoteBoard() {
  const [meta, setMeta] = useState<Omit<VoteRow, "votes">[] | null>(null);
  const [state, setState] = useState<Stored | null>(null);
  const stateRef = useRef<Stored | null>(null);
  stateRef.current = state;

  useEffect(() => {
    let active = true;
    loadBoundaries().then(({ suburbs }) => {
      if (!active) return;
      const list = suburbs.features
        .map(f => f.properties)
        .filter(p => p.type !== "Island" && !isSuburbUnlocked(p.slug))
        .map(p => ({ slug: p.slug, name: p.name, city: p.city, cityName: p.city_name }));
      setMeta(list);
      // BACKEND 1: load current totals + whether this visitor already voted
      const saved = read();
      const counts: Record<string, number> = {};
      for (const p of list) counts[p.slug] = saved?.counts[p.slug] ?? seedCount(p.slug);
      const next = { counts, voted: saved?.voted ?? null };
      write(next); setState(next);
    });
    return () => { active = false; };
  }, []);

  // Pretend other people are voting, so the board looks live.
  useEffect(() => {
    if (!meta) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const cur = stateRef.current;
      if (cur) {
        const weights = meta.map(m => (cur.counts[m.slug] ?? 0) + 25);
        let r = Math.random() * weights.reduce((a, b) => a + b, 0), i = 0;
        while (i < weights.length - 1 && (r -= weights[i]) > 0) i++;
        const slug = meta[i].slug;
        const next = { ...cur, counts: { ...cur.counts, [slug]: (cur.counts[slug] ?? 0) + 1 + (Math.random() < 0.25 ? 1 : 0) } };
        write(next); setState(next);
      }
      timer = setTimeout(tick, 1400 + Math.random() * 2600);
    };
    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [meta]);

  const vote = useCallback((slug: string) => {
    const cur = stateRef.current;
    if (!cur || cur.voted) return false; // one vote per session
    // BACKEND 2: send the vote; BACKEND 3: mark this visitor as having voted
    const next = { counts: { ...cur.counts, [slug]: (cur.counts[slug] ?? 0) + 1 }, voted: slug };
    write(next); setState(next);
    return true;
  }, []);

  const rows: VoteRow[] = useMemo(() => meta && state
    ? meta.map(m => ({ ...m, votes: state.counts[m.slug] ?? 0 })).sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name))
    : [], [meta, state]);

  return { rows, loading: !meta || !state, voted: state?.voted ?? null, total: rows.reduce((a, r) => a + r.votes, 0), vote };
}
