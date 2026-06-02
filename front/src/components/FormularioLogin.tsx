import Input from "./Input"
import { useState } from "react"

const FormularioLogin = () => {
    const [email, setEmail] = useState("")
    const [senha, setSenha] = useState("")

    const executarLogin = () => {
        console.log("Login efetuado com sucesso")
    }

  return (
    <div>
        <h1>Login</h1>
        <form onSubmit={executarLogin}>
            <Input
                type="email"
                label="Email"
                name="email"
                required={true}
                placeholder="Email Cadastrado"
                value={email}
                onChange={(event) => {setEmail(event.target.value)}}
            />

            <Input
                type="password"
                label="Senha"
                name="senha"
                required={true}
                placeholder="********"
                value={senha}
                onChange={(event) => {setSenha(event.target.value)}}
            />

            <button>Entrar</button>
        </form>
    </div>
  )
}

export default FormularioLogin