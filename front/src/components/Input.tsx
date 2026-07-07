interface PropsInput {
  type: string;
  label: string;
  name: string;
  required?: boolean;
  placeholder: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  erro?: string | null;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  rightElement?: React.ReactNode;
}

const Input = ({
  type,
  label,
  name,
  required,
  placeholder,
  value,
  onChange,
  onBlur,
  disabled,
  erro,
  autoComplete,
  inputMode,
  maxLength,
  rightElement,
}: PropsInput) => {
  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      <label
        htmlFor={name}
        className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          onBlur={onBlur}
          name={name}
          id={name}
          type={type}
          required={required}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          className={`w-full bg-slate-900/60 border rounded-md px-4 py-2.5 text-base text-gray-100 placeholder-gray-500 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
            erro
              ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
              : "border-white/10"
          } ${rightElement ? "pr-10" : ""}`}
        />
        {rightElement && (
          <div className="absolute right-3 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>
      {erro ? (
        <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
          {erro}
        </span>
      ) : null}
    </div>
  );
};

export default Input;
