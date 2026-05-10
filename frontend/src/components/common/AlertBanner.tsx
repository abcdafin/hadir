import { useEffect } from 'react';
import { X } from 'lucide-react';
import AppIcon, { type AppIconName } from './AppIcon';

type AlertVariant = 'success' | 'error' | 'info' | 'warning';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  message: string;
  onDismiss?: () => void;
  autoDismissMs?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const styles: Record<AlertVariant, { icon: AppIconName; container: string; iconWrap: string; text: string; button: string }> = {
  success: {
    icon: 'check_circle',
    container: 'border-emerald-200 bg-emerald-50',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    text: 'text-emerald-900',
    button: 'text-emerald-800 hover:bg-emerald-100',
  },
  error: {
    icon: 'error',
    container: 'border-rose-200 bg-rose-50',
    iconWrap: 'bg-rose-100 text-rose-700',
    text: 'text-rose-900',
    button: 'text-rose-800 hover:bg-rose-100',
  },
  info: {
    icon: 'info',
    container: 'border-blue-200 bg-blue-50',
    iconWrap: 'bg-blue-100 text-blue-700',
    text: 'text-blue-900',
    button: 'text-blue-800 hover:bg-blue-100',
  },
  warning: {
    icon: 'warning',
    container: 'border-amber-200 bg-amber-50',
    iconWrap: 'bg-amber-100 text-amber-700',
    text: 'text-amber-900',
    button: 'text-amber-800 hover:bg-amber-100',
  },
};

export default function AlertBanner({
  variant = 'info',
  title,
  message,
  onDismiss,
  autoDismissMs,
  action,
}: AlertBannerProps) {
  const tone = styles[variant];

  useEffect(() => {
    if (!onDismiss || !autoDismissMs) return;
    const timer = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timer);
  }, [onDismiss, autoDismissMs]);

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border p-4 shadow-soft ${tone.container}`}
    >
      <div className={`mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${tone.iconWrap}`}>
        <AppIcon name={tone.icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        {title && <p className={`text-sm font-semibold ${tone.text}`}>{title}</p>}
        <p className={`text-sm leading-6 ${tone.text}`}>{message}</p>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className={`mt-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${tone.button}`}
          >
            {action.label}
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan"
          className={`rounded-lg p-1 transition-colors ${tone.button}`}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
