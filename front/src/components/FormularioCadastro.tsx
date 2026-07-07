import Input from "./Input";
import axios from "axios";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import {
  validarNome,
  validarSobrenome,
  validarEmail,
  validarSenha,
  validarComparacaoSenha,
} from "../utils/validarCadastroUsuario";
import { cadastrarUsuario } from "../services/authService";
import LoadingButton from "./LoadingButton";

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
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacaoSenha, setMostrarConfirmacaoSenha] = useState(false);
  const [errosValidacao, setErrosValidacao] = useState<Erros>({
    nome: null,
    sobrenome: null,
    email: null,
    senha: null,
    confirmacaoSenha: null,
  });
  const [enviando, setEnviando] = useState(false);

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
    if (enviando) {
      return;
    }

    const chaves = Object.keys(validacoesFormulario);

    const objetoErros: Erros = {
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
        setEnviando(true);
        await cadastrarUsuario({
          nome,
          sobrenome,
          email,
          senha,
        });
        toast.success("Cadastro bem sucedido");
        navigate("/login");
      } catch (error) {
        const mensagemErro =
          axios.isAxiosError(error) && typeof error.response?.data?.detail === "string"
            ? error.response.data.detail
            : "Erro no cadastro";

        toast.error(mensagemErro);
      } finally {
        setEnviando(false);
      }
    }
  };

  const validacaoCampos = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof typeof validacoesFormulario;
    const valor = event.target.value;
    const resultadoValidacao =
      campo !== "confirmacaoSenha"
        ? validacoesFormulario[campo](valor)
        : validacoesFormulario.confirmacaoSenha(senha, valor);

    setErrosValidacao({
      ...errosValidacao,
      [campo]: resultadoValidacao,
    });
  };

  return (
    <div className="w-full max-w-[480px] bg-transparent border-none shadow-none p-2 z-10 flex flex-col gap-5 text-left box-border animate-fade-in sm:bg-card-dark sm:border sm:border-border-dark sm:rounded-xl sm:px-8 sm:py-6 sm:backdrop-blur-md sm:shadow-2xl">
      <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent text-center tracking-tight">
        Cadastre-se
      </h1>
      <form onSubmit={enviarCadastro} className="flex flex-col gap-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            disabled={enviando}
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
            disabled={enviando}
          />
        </div>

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
          disabled={enviando}
        />

        <Input
          label="Senha"
          type={mostrarSenha ? "text" : "password"}
          name="senha"
          required={true}
          placeholder="*******"
          value={senha}
          onChange={(event) => {
            setSenha(event.target.value);
          }}
          onBlur={validacaoCampos}
          erro={errosValidacao.senha}
          disabled={enviando}
          rightElement={
            <button
              type="button"
              disabled={enviando}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="text-gray-400 hover:text-gray-200 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mostrarSenha ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          }
        />

        <Input
          label="Confirmação Senha"
          type={mostrarConfirmacaoSenha ? "text" : "password"}
          name="confirmacaoSenha"
          required={true}
          placeholder="*******"
          value={confirmacaoSenha}
          onChange={(event) => {
            setConfirmacaoSenha(event.target.value);
          }}
          onBlur={validacaoCampos}
          erro={errosValidacao.confirmacaoSenha}
          disabled={enviando}
          rightElement={
            <button
              type="button"
              disabled={enviando}
              aria-label={
                mostrarConfirmacaoSenha
                  ? "Ocultar confirmação de senha"
                  : "Mostrar confirmação de senha"
              }
              onClick={() => setMostrarConfirmacaoSenha(!mostrarConfirmacaoSenha)}
              className="text-gray-400 hover:text-gray-200 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mostrarConfirmacaoSenha ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          }
        />

        <LoadingButton
          type="submit"
          loading={enviando}
          loadingText="Criando conta..."
          className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover active:translate-y-[0px] hover:translate-y-[-1px] transition-all duration-200 text-white font-semibold py-2.5 px-4 rounded-md shadow-md hover:shadow-primary/15 hover:shadow-lg disabled:transform-none"
        >
          Cadastrar Conta
        </LoadingButton>
      </form>
      <div className="text-center text-sm text-gray-400 mt-2">
        Já tem uma conta?
        <Link
          to="/login"
          className="text-primary-hover hover:text-white font-medium underline-offset-4 hover:underline transition-colors duration-150 ml-1"
        >
          Entre
        </Link>
      </div>
    </div>
  );
};

export default FormularioCadastro;
