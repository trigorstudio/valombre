interface LoadingScreenProps {
  progress: number; // 0..1
  loadedCount: number;
  totalCount: number;
}

export function LoadingScreen({ progress, loadedCount, totalCount }: LoadingScreenProps) {
  const pct = Math.round(progress * 100);
  return (
    <div className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#0D0E12] text-[#F2EDE4]">
      <div className="flex items-center gap-3 mb-2">
        <svg viewBox="0 0 24 24" className="h-8 w-8 text-[#E8C15A]" fill="currentColor" aria-hidden="true">
          <path d="M12 2 4 6v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-4zm0 4.5L16.5 8v4.2c0 2.9-1.9 5-4.5 6.1-2.6-1.1-4.5-3.2-4.5-6.1V8L12 6.5z" />
        </svg>
        <span className="text-xs tracking-[0.3em] text-[#E8C15A]/80 uppercase">Jeu de rôle · Règles D20</span>
      </div>
      <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-wide mb-8">
        CHRONIQUES <span className="text-[#E8C15A]">DE VALOMBRE</span>
      </h1>

      <div className="w-[min(70vw,520px)]">
        <div className="h-3 w-full rounded-full bg-[#F2EDE4]/10 border border-[#F2EDE4]/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8A6B2E] via-[#E8C15A] to-[#F5D980] transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-[#F2EDE4]/60">
          <span>Chargement des illustrations…</span>
          <span className="tabular-nums">
            {loadedCount}/{totalCount} · {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
