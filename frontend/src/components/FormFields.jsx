// FormFields.jsx — reusable form input components with consistent styling

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  required,
  disabled,
  placeholder,
  helperText,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helperText ? `${id}-helper` : undefined
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined

  return (
    <div className="form-field">
      <label htmlFor={id} className="label">
        {label} {required && <span className="required" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        type={type}
        className={`input ${error ? 'input--error' : ''}`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...props}
      />
      {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
      {helperText && !error && <p id={helperId} className="field-helper">{helperText}</p>}
    </div>
  )
}

export function Select({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required,
  disabled,
  placeholder,
  helperText,
  options = [],
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helperText ? `${id}-helper` : undefined
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined

  return (
    <div className="form-field">
      <label htmlFor={id} className="label">
        {label} {required && <span className="required" aria-hidden="true">*</span>}
      </label>
      <select
        id={id}
        className={`input ${error ? 'input--error' : ''}`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...props}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
      {helperText && !error && <p id={helperId} className="field-helper">{helperText}</p>}
    </div>
  )
}

export function Textarea({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required,
  disabled,
  placeholder,
  helperText,
  rows = 4,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helperText ? `${id}-helper` : undefined
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined

  return (
    <div className="form-field">
      <label htmlFor={id} className="label">
        {label} {required && <span className="required" aria-hidden="true">*</span>}
      </label>
      <textarea
        id={id}
        className={`input ${error ? 'input--error' : ''}`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...props}
      />
      {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
      {helperText && !error && <p id={helperId} className="field-helper">{helperText}</p>}
    </div>
  )
}

export function CheckboxGroup({
  label,
  options = [],
  value = [],
  onChange,
  required,
  error,
  helperText,
}) {
  const handleChange = (optionValue) => {
    const newValue = value.includes(optionValue)
      ? value.filter((v) => v !== optionValue)
      : [...value, optionValue]
    onChange(newValue)
  }

  return (
    <fieldset className="form-field checkbox-group">
      <legend className="label">
        {label} {required && <span className="required" aria-hidden="true">*</span>}
      </legend>
      <div className="checkbox-options">
        {options.map((opt) => (
          <label key={opt.value} className="checkbox-label">
            <input
              type="checkbox"
              value={opt.value}
              checked={value.includes(opt.value)}
              onChange={() => handleChange(opt.value)}
            />
            <span className="checkbox-custom" />
            <span className="checkbox-text">{opt.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      {helperText && !error && <p className="field-helper">{helperText}</p>}
    </fieldset>
  )
}