// The Nulo starburst: an off-centre hub with rays of uneven length.
const HUB = { x: 13, y: 18 };
const RAYS = [11, 7, 12, 8, 13, 6, 10, 8, 12, 7, 11, 9, 13, 6];

export function Starburst({ size = 22, className = "" }: { size?: number; className?: string }) {
  const lines = RAYS.map((len, i) => {
    const a = (i / RAYS.length) * Math.PI * 2 - Math.PI / 2;
    const r0 = 2.2;
    return {
      x1: HUB.x + Math.cos(a) * r0,
      y1: HUB.y + Math.sin(a) * r0,
      x2: HUB.x + Math.cos(a) * len,
      y2: HUB.y + Math.sin(a) * len,
    };
  });
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      {lines.map((l, i) => (
        <line key={i} x1={l.x1.toFixed(2)} y1={l.y1.toFixed(2)} x2={l.x2.toFixed(2)} y2={l.y2.toFixed(2)} />
      ))}
      <circle cx={HUB.x} cy={HUB.y} r={1.3} fill="currentColor" stroke="none" />
    </svg>
  );
}
