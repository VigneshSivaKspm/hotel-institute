import { useId } from 'react';

export function FormField({
  label,
  hint = '',
  error = '',
  required = false,
  children,
  className = '',
  id: explicitId,
}) {
  const autoId = useId();
  const fieldId = explicitId || autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="text-xs font-semibold text-slate-700">
          {label}
          {required && (
            <span className="text-red-600 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <span id={hintId} className="text-[11px] text-slate-500">
          {hint}
        </span>
      )}
      {typeof children === 'function'
        ? children({
            id: fieldId,
            required,
            'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
            'aria-invalid': error ? 'true' : 'false',
          })
        : children}
      {error && (
        <p id={errorId} className="text-[11px] font-medium text-red-600 mt-0.5">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700 transition-colors';
