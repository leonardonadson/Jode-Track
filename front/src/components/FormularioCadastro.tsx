import Input from "./Input";
import { useState } from "react";
import { validarNome, validarSobrenome, validarEmail, validarSenha, validarComparacaoSenha } from "../utils/validarCadastroUsuario"

const FormularioCadastro = () => {
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacaoSenha, setConfirmacaoSenha] = useState("");
  const [errosValidacao, setErrosValidacao] = useState(
    {
      nome: null,
      sobrenome: null,
      email: null,
      senha: null, 
      confirmacaoSenha: null
    }
  );

  const valoresCampos = {
    nome,
    sobrenome,
    email,
    senha,
    confirmacaoSenha
  }

  const validacoesFormulario = {
    nome: validarNome,
    sobrenome: validarSobrenome,
    email: validarEmail,
    senha: validarSenha,
    confirmacaoSenha: validarComparacaoSenha
  }

  const enviarCadastro = (event) => {
    event.preventDefault()
    const chaves = Object.keys(validacoesFormulario)

    let objetoErros: typeof errosValidacao = {
      nome: null,
      sobrenome: null,
      email: null,
      senha: null,
      confirmacaoSenha: null
    }

    chaves.forEach((chave) => {
      let resultadoValidacao = null
      if (chave !== "confirmacaoSenha") {
        resultadoValidacao = validacoesFormulario[chave](valoresCampos[chave])
      } else {
        resultadoValidacao = validacoesFormulario.confirmacaoSenha(senha, confirmacaoSenha)
      }

      objetoErros[chave] = resultadoValidacao
    })

    setErrosValidacao(objetoErros)
    
    if(!Object.values(objetoErros).some((erro) => erro !== null)) {
      // chamada api
    }
  };

  const validacaoCampos = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof typeof validacoesFormulario
    const valor = event.target.value
    let resultadoValidacao = null

    if (campo !== "confirmacaoSenha") {
      resultadoValidacao = validacoesFormulario[campo](valor)
    } else {
      resultadoValidacao = validacoesFormulario.confirmacaoSenha(senha, valor)
    }
    
    setErrosValidacao({
      ...errosValidacao,
      [campo]: resultadoValidacao
    }) 
  };

  const validarFormulario = (campo: string) => {
    console.log(campo)
  }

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
            validacaoCampos(event);
          }}
          erro={errosValidacao.nome}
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
          onBlur={(event) => {
            validacaoCampos(event);
          }}
          erro={errosValidacao.sobrenome}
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
          onBlur={(event) => {
            validacaoCampos(event);
          }}
          erro={errosValidacao.email}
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
          onBlur={(event) => {
            validacaoCampos(event);
          }}
          erro={errosValidacao.senha}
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
          onBlur={(event) => {
            validacaoCampos(event);
          }}
          erro={errosValidacao.confirmacaoSenha}
        />

        <button>Cadastrar Conta</button>
      </form>
    </div>
  );
};

export default FormularioCadastro;
