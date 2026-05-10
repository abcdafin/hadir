import type { ReactNode } from 'react';

interface ResponsiveDataViewProps<T> {
  items: T[];
  headers: ReactNode;
  renderTableRow: (item: T) => ReactNode;
  renderMobileCard: (item: T) => ReactNode;
  getKey: (item: T) => string | number;
  emptyState: ReactNode;
  className?: string;
}

export default function ResponsiveDataView<T>({
  items,
  headers,
  renderTableRow,
  renderMobileCard,
  getKey,
  emptyState,
  className = '',
}: ResponsiveDataViewProps<T>) {
  if (items.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <div className={className}>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>{headers}</thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {items.map((item) => renderTableRow(item))}
          </tbody>
        </table>
      </div>
      <div className="divide-y divide-slate-100 md:hidden">
        {items.map((item) => (
          <div key={getKey(item)} className="p-4">
            {renderMobileCard(item)}
          </div>
        ))}
      </div>
    </div>
  );
}
