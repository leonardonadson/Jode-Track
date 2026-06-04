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
}: PropsInput) => {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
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
      />
      {erro ? <span>{erro}</span> : null}
    </div>
  );
};

export default Input;
