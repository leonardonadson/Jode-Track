interface InlineLoadingProps {
  label?: string;
  className?: string;
}

export const InlineLoading = ({
  label = "Atualizando...",
  className = "",
}: InlineLoadingProps) => (
  <span
    className={`inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-semibold text-slate-300 ${className}`}
    role="status"
  >
    <span
      className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
    {label}
  </span>
);

interface PageSkeletonProps {
  rows?: number;
  className?: string;
}

export const PageSkeleton = ({ rows = 3, className = "" }: PageSkeletonProps) => (
  <div className={`grid gap-3 ${className}`} role="status" aria-label="Carregando">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="h-16 animate-pulse rounded-md bg-slate-900/70" />
    ))}
  </div>
);
