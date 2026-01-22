export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--cream)]">
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--ink)] to-[var(--ink-light)] flex items-center justify-center animate-pulse">
          <span className="text-white font-bold text-xl">G</span>
        </div>
        <div className="mt-4 flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[var(--ink)] animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 rounded-full bg-[var(--ink)] animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 rounded-full bg-[var(--ink)] animate-bounce" />
        </div>
      </div>
    </div>
  );
}
