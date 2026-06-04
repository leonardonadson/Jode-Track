import Input from "./Input";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  validarNome,
  validarSobrenome,
  validarEmail,
  validarSenha,
  validarComparacaoSenha,
} from "../utils/validarCadastroUsuario";
import { cadastrarUsuario } from "../services/authService";

interface Erros {
  nome: string | null;
  sobrenome: string | null;
  email: string | null;
  senha: string | null;
  confirmacaoSenha: string | null;
}

const FormularioCadastro = () => {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacaoSenha, setConfirmacaoSenha] = useState("");
  const [errosValidacao, setErrosValidacao] = useState<Erros>({
    nome: null,
    sobrenome: null,
    email: null,
    senha: null,
    confirmacaoSenha: null,
  });

  const valoresCampos = {
    nome,
    sobrenome,
    email,
    senha,
    confirmacaoSenha,
  };

  const validacoesFormulario = {
    nome: validarNome,
    sobrenome: validarSobrenome,
    email: validarEmail,
    senha: validarSenha,
    confirmacaoSenha: validarComparacaoSenha,
  };

  const enviarCadastro = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chaves = Object.keys(validacoesFormulario);

    let objetoErros: Erros = {
      nome: null,
      sobrenome: null,
      email: null,
      senha: null,
      confirmacaoSenha: null,
    };

    chaves.forEach((chave) => {
      const campoTipado = chave as keyof typeof validacoesFormulario;
      let resultadoValidacao;
      if (campoTipado !== "confirmacaoSenha") {
        resultadoValidacao = (
          validacoesFormulario[campoTipado] as (valor: string) => string | null
        )(valoresCampos[campoTipado as keyof typeof valoresCampos]);
      } else {
        resultadoValidacao = validacoesFormulario.confirmacaoSenha(
          senha,
          confirmacaoSenha,
        );
      }

      objetoErros[campoTipado as keyof typeof valoresCampos] =
        resultadoValidacao;
    });

    setErrosValidacao(objetoErros);

    if (!Object.values(objetoErros).some((erro) => erro !== null)) {
      try {
        const response = await cadastrarUsuario({
          nome,
          sobrenome,
          email,
          senha,
        });
        console.log(response);
        toast.success("Cadastro bem sucedido");
        navigate("/login");
      } catch (error: any) {
        console.log("O cadastro de usuário deu errado");
        toast.error("Erro no cadastro");
      }
    }
  };

  const validacaoCampos = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof typeof validacoesFormulario;
    const valor = event.target.value;
    let resultadoValidacao = null;

    if (campo !== "confirmacaoSenha") {
      resultadoValidacao = validacoesFormulario[campo](valor);
    } else {
      resultadoValidacao = validacoesFormulario.confirmacaoSenha(senha, valor);
    }

    setErrosValidacao({
      ...errosValidacao,
      [campo]: resultadoValidacao,
    });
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
          onBlur={validacaoCampos}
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
          onBlur={validacaoCampos}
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
          onBlur={validacaoCampos}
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
          onBlur={validacaoCampos}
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
          onBlur={validacaoCampos}
          erro={errosValidacao.confirmacaoSenha}
        />

        <button>Cadastrar Conta</button>
      </form>
    </div>
  );
};

export default FormularioCadastro;
