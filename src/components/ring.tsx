/** Two concentric arcs: videos (outer, gold) and problems (inner, blue). */
export function DualRing({
  outer,
  inner,
  size = 112,
}: {
  outer: number;
  inner: number;
  size?: number;
}) {
  const arcs = [
    { r: 44, frac: outer, color: "var(--star)" },
    { r: 33, frac: inner, color: "var(--signal)" },
  ];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90 shrink-0" aria-hidden>
      {arcs.map((a) => {
        const c = 2 * Math.PI * a.r;
        return (
          <g key={a.r}>
            <circle cx="50" cy="50" r={a.r} fill="none" stroke="var(--sky-3)" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r={a.r}
              fill="none"
              stroke={a.color}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(0, Math.min(1, a.frac)) * c} ${c}`}
              style={{ transition: "stroke-dasharray 600ms var(--ease-out-expo)" }}
            />
          </g>
        );
      })}
    </svg>
  );
}
