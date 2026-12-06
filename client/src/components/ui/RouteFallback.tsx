export function RouteFallback({ full = false }: { full?: boolean }) {
  return (
    <div className={full ? 'grid min-h-screen place-items-center bg-bg' : 'py-16'}>
      <div className="container-shell">
        <div className="card animate-pulse p-8">
          <div className="h-3 w-24 rounded-full bg-surface-2" />
          <div className="mt-5 h-8 w-2/3 rounded-lg bg-surface-2" />
          <div className="mt-4 h-4 w-full rounded bg-surface-2" />
          <div className="mt-2 h-4 w-5/6 rounded bg-surface-2" />
        </div>
      </div>
    </div>
  );
}
