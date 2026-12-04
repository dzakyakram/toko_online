const STEPS = ['Keranjang', 'Pengiriman & Bayar', 'Selesai'];

export function Stepper({
  active,
  simulation = false,
}: {
  active: 1 | 2 | 3;
  simulation?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-3 sm:gap-6" aria-label={`Langkah ${active} dari 3`}>
        {STEPS.map((label, index) => {
          const step = index + 1;
          const done = step < active;
          const current = step === active;
          return (
            <div key={label} className="flex flex-1 items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${
                    current
                      ? 'border-terracotta bg-terracotta text-white'
                      : done
                        ? 'border-ink bg-ink text-cream-50'
                        : 'border-ink/25 text-ink-muted'
                  }`}
                >
                  {done ? '✓' : step}
                </span>
                <span
                  aria-hidden
                  className={`hidden whitespace-nowrap text-xs sm:inline ${
                    current ? 'font-semibold text-ink' : 'text-ink-muted'
                  }`}
                >
                  {label}
                  {simulation && step === 2 && (
                    <span className="ml-1.5 rounded-full bg-terracotta/10 px-1.5 py-0.5 text-[11px] font-medium text-terracotta">
                      SIMULASI
                    </span>
                  )}
                </span>
              </div>
              {step < 3 && <span className={`h-px flex-1 ${done ? 'bg-ink' : 'bg-ink/15'}`} />}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink-muted sm:hidden">
        Langkah {active} dari 3 · <span className="font-semibold text-ink">{STEPS[active - 1]}</span>
      </p>
    </div>
  );
}
