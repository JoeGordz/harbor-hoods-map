const LiveBadge = () => (
  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em]">
    <span className="relative flex h-2 w-2" aria-hidden="true">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
    </span>
    LIVE
  </span>
);
export default LiveBadge;
