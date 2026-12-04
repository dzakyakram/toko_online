/** QR ilustratif untuk simulasi — bukan kode pembayaran yang valid. */
export function QrDemo() {
  const size = 25;
  const modules: { x: number; y: number }[] = [];
  let seed = 20261124;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (inFinder(x, y)) continue;
      if (x >= 9 && x <= 15 && y >= 9 && y <= 15) continue;
      if (random() > 0.52) modules.push({ x, y });
    }
  }

  const finder = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox} y={oy} width={7} height={7} fill="#22201D" />
      <rect x={ox + 1} y={oy + 1} width={5} height={5} fill="#fff" />
      <rect x={ox + 2} y={oy + 2} width={3} height={3} fill="#22201D" />
    </g>
  );

  return (
    <div className="relative mx-auto w-full max-w-[260px] rounded-lg border border-ink/10 bg-white p-4">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Contoh kode QRIS untuk simulasi" className="w-full">
        <rect width={size} height={size} fill="#fff" />
        {modules.map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#22201D" />
        ))}
        {finder(0, 0)}
        {finder(size - 7, 0)}
        {finder(0, size - 7)}
        <rect x={8.5} y={8.5} width={8} height={8} fill="#fff" />
      </svg>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-white/95 px-2 py-1 text-xs font-bold tracking-[0.2em] text-terracotta">
        CONTOH
      </span>
    </div>
  );
}
