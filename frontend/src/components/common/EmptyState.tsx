import AppIcon, { type AppIconName } from './AppIcon';

interface EmptyStateProps {
  icon: AppIconName;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center px-6 py-12 text-center text-slate-600">
      <AppIcon name={icon} className="mb-3 h-12 w-12 text-slate-300" />
      <p className="font-semibold text-slate-700">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-slate-600">{description}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand-dark px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-primary"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
