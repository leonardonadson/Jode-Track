interface PropsInput {
    type: string
    label: string
    name: string
    required?: boolean
    placeholder: string
    value: string
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
    disabled?: boolean
}

const Input = ({type, label, name, required, placeholder, value, onChange, disabled} : PropsInput) => {
  return (
    <div>
        <label htmlFor={name}>{label}</label>
        <input name={name} id={name} type={type} required={required} placeholder={placeholder} value={value} onChange={onChange} disabled={disabled}/>
    </div>
  )
}

export default Input