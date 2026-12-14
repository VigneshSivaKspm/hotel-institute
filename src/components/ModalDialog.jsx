import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle = '',
  size = 'lg',
  children,
  footer = null,
  preventBackdropClose = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (open) onClose?.();
    };

    const handleCancel = (e) => {
      if (preventBackdropClose) {
        e.preventDefault();
        return;
      }
      onClose?.();
    };

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (!preventBackdropClose && pressedOutsideRef.current && isOutside(e)) {
        onClose?.();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [open, onClose, preventBackdropClose]);

  const widthClass =
    size === 'sm'
      ? 'w-full max-w-md'
      : size === 'md'
      ? 'w-full max-w-xl'
      : size === 'xl'
      ? 'w-full max-w-4xl'
      : size === '2xl'
      ? 'w-full max-w-6xl'
      : 'w-full max-w-2xl';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`${widthClass} rounded-xl border border-slate-200 bg-white p-0 shadow-2xl text-slate-900 open:flex open:flex-col overflow-hidden`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 shrink-0">
        <div>
          <h1 id={titleId} className="text-base font-bold text-navy-900 leading-snug">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="erp-scroll px-5 py-4 flex-1">{children}</div>

      {footer && (
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3 shrink-0">
          {footer}
        </div>
      )}
    </dialog>
  );
}
