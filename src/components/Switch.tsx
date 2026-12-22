"use client";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Switch({ checked, onChange, label, disabled, className = "" }: SwitchProps) {
  return (
    <label
      className={`inline-flex items-center gap-2.5 select-none ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      } ${className}`}
    >
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span className="relative shrink-0 w-11 h-6 bg-stone-200 rounded-full transition-colors peer-checked:bg-[#111111] peer-focus-visible:ring-2 peer-focus-visible:ring-[#E8DED2] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-stone-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 peer-checked:after:border-white" />
      {label && <span className="text-xs text-stone-700">{label}</span>}
    </label>
  );
}
