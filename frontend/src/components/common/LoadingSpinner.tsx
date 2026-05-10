export default function LoadingSpinner() {
  return (
    <div className="flex min-h-[200px] items-center justify-center" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      <span className="sr-only">Memuat data</span>
    </div>
  );
}
