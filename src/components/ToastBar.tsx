import { X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export function ToastBar() {
  const { toasts, dismissToast } = useWorkspace();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const toneClass =
          t.tone === 'success'
            ? 'border-[#1F6E4A]/30 bg-[#FFFFFF] text-[#172C2E]'
            : t.tone === 'error'
              ? 'border-[#9E2F2B]/40 bg-[#FFFFFF] text-[#9E2F2B]'
              : t.tone === 'warning'
                ? 'border-[#9A6314]/35 bg-[#FFFFFF] text-[#172C2E]'
                : 'border-[#254E58]/25 bg-[#FFFFFF] text-[#172C2E]';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm ${toneClass}`}
          >
            <span className="leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#6E6658] hover:text-[#172C2E] shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
