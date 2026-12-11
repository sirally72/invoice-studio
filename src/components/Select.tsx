import { forwardRef, type SelectHTMLAttributes } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helper?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helper, className, id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="mb-4">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-token-text mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={[
            'input-field',
            error && 'border-token-danger focus:ring-token-danger',
            className,
          ].filter(Boolean).join(' ')}
          aria-invalid={error ? 'true' : 'false'}
          {...props}
        />
        {error && (
          <p id={`${selectId}-error`} className="mt-1 text-xs text-token-danger">
            {error}
          </p>
        )}
        {helper && !error && (
          <p id={`${selectId}-helper`} className="mt-1 text-xs text-token-text-secondary">
            {helper}
          </p>
        )}
      </div>
    )
  },
)

Select.displayName = 'Select'
