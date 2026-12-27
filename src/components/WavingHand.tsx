const HAND = [
  '...11.11...',
  '...12.12.11',
  '11.12.12.12',
  '12.12.12.12',
  '12.12222212',
  '12222222222',
  '.1222222222',
  '..122222223',
  '..122222233',
  '...1222233.',
  '....22233..',
];
const COLORS: Record<string, string> = { 1: '#ffd9ab', 2: '#f5be85', 3: '#d6955c' };

const WavingHand = ({ className }: { className?: string }) => (
  <svg viewBox="-1 -1 13 13" shapeRendering="crispEdges" overflow="visible" aria-hidden="true" className={className}>
    <g className="animate-wave">
      {[1.0, 0].map((outline) => HAND.flatMap((row, y) => [...row].map((key, x) => key !== '.' && (
        <rect
          key={`${outline}-${x}-${y}`}
          x={x - outline * 0.6}
          y={y - outline * 0.6}
          width={1 + outline * 1.2}
          height={1 + outline * 1.2}
          fill={outline ? '#0c1130' : COLORS[key]}
        />
      ))))}
    </g>
  </svg>
);

export default WavingHand;
