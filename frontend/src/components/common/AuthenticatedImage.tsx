import { useEffect, useState } from 'react';
import api from '../../api/axios';

interface AuthenticatedImageProps {
  attendanceId: number;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  photoType?: 'check-in' | 'check-out';
}

export default function AuthenticatedImage({
  attendanceId,
  alt,
  className,
  fallbackClassName = className,
  photoType = 'check-in',
}: AuthenticatedImageProps) {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl = '';
    let cancelled = false;

    const loadImage = async () => {
      setFailed(false);
      setSrc('');
      try {
        const response = await api.get(`/attendance/${attendanceId}/photo?type=${photoType}`, {
          responseType: 'blob',
        });
        objectUrl = URL.createObjectURL(response.data as Blob);
        if (!cancelled) setSrc(objectUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    void loadImage();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attendanceId, photoType]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-xs font-semibold text-slate-500 ${fallbackClassName ?? ''}`}
      >
        Foto
      </div>
    );
  }

  if (!src) {
    return (
      <div className={`flex items-center justify-center overflow-hidden bg-slate-50 ${fallbackClassName ?? ''}`}>
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} />;
}
