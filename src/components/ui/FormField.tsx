import React from 'react';

interface SelectOption {
  value: string | number;
  label: string;
}

interface FormFieldProps {
  label: string;
  name?: string;
  value: string | number;
  onChange?: (value: string) => void;
  type?: 'text' | 'date' | 'time' | 'email' | 'number' | 'select' | 'textarea';
  options?: SelectOption[];
  editable?: boolean;
  placeholder?: string;
  helperText?: string;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  options = [],
  editable = true,
  placeholder,
  helperText,
  className = '',
}) => {
  const baseControlClasses = `w-full rounded-lg px-3 py-2 text-sm transition-all focus:outline-none ${editable
        ? 'border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15'
        : 'border border-slate-200/80 bg-slate-50 text-slate-600 cursor-default'
    }`;

  return (
    <div className={`flex flex-col ${className}`}>
      <label
        htmlFor={name}
        className="mb-1.5 text-xs font-medium text-zinc-600"
      >
        {label}
      </label>

      {type === 'select' ? (
        <select
          id={name}
          name={name}
          disabled={!editable}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className={baseControlClasses}
        >
          {options.map((opt) => (
            <option key={String(opt.value)} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          readOnly={!editable}
          rows={3}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className={baseControlClasses}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          readOnly={!editable}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className={baseControlClasses}
        />
      )}

      {helperText && <span className="mt-1 text-[11px] text-zinc-400">{helperText}</span>}
    </div>
  );
};
