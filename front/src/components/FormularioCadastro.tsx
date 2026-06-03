import Input from "./Input";
import { useState } from "react";

const FormularioCadastro = () => {
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacaoSenha, setConfirmacaoSenha] = useState("");
  const [errosValidacao, setErrosValidacao] = useState([]);

  const enviarCadastro = () => {
    console.log("formulário de cadastro enviado");
  };

  const validacaoCampos = () => {
    console.log("validação ocorreu");
  };

  return (
    <div>
      <h1>Cadastre-se</h1>
      <form onSubmit={enviarCadastro}>
        <Input
          label="Nome"
          type="text"
          name="nome"
          required={true}
          placeholder="Primeiro Nome"
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
          }}
          onBlur={(event) => {
            validacaoCampos(event.target.value);
          }}
        />

        <Input
          label="Sobrenome"
          type="text"
          name="sobrenome"
          required={true}
          placeholder="Último Nome"
          value={sobrenome}
          onChange={(event) => {
            setSobrenome(event.target.value);
          }}
        />

        <Input
          label="email"
          type="email"
          name="email"
          required={true}
          placeholder="Email Principal"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />

        <Input
          label="Senha"
          type="password"
          name="senha"
          required={true}
          placeholder="*******"
          value={senha}
          onChange={(event) => {
            setSenha(event.target.value);
          }}
        />

        <Input
          label="Confirmação Senha"
          type="password"
          name="confirmacaoSenha"
          required={true}
          placeholder="*******"
          value={confirmacaoSenha}
          onChange={(event) => {
            setConfirmacaoSenha(event.target.value);
          }}
        />

        <button>Cadastrar Conta</button>
      </form>
    </div>
  );
};

export default FormularioCadastro;
