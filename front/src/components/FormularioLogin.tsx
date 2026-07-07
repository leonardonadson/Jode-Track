import Input from "./Input";
import toast from "react-hot-toast";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { validarEmail, validarSenha } from "../utils/validarCadastroUsuario";
import { extrairUsuarioLogin, fazerLogin, obterUsuarioLogado } from "../services/authService";
import { useActiveUser } from "../stores/activeUser";
import LoadingButton from "./LoadingButton";

interface Erros {
  email: string | null;
  senha: string | null;
}

const FormularioLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [errosValidacao, setErrosValidacao] = useState<Erros>({
    email: null,
    senha: null,
  });
  const [enviando, setEnviando] = useState(false);
  const activeUser = useActiveUser((state) => state);

  const validacoesFormulario = {
    email: validarEmail,
    senha: validarSenha,
  };

  const valoresCampos = {
    email,
    senha,
  };

  const executarLogin = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (enviando) {
      return;
    }

    const chaves = Object.keys(validacoesFormulario);

    const objetoErros: Erros = {
      email: null,
      senha: null,
    };

    chaves.forEach((chave) => {
      const campoTipado = chave as keyof typeof validacoesFormulario;
      const resultadoValidacao = (
        validacoesFormulario[campoTipado] as (valor: string) => string | null
      )(valoresCampos[campoTipado as keyof typeof valoresCampos]);

      objetoErros[campoTipado as keyof typeof valoresCampos] =
        resultadoValidacao;
    });

    setErrosValidacao(objetoErros);

    if (!Object.values(objetoErros).some((erro) => erro !== null)) {
      try {
        setEnviando(true);
        const response = await fazerLogin({
          email,
          senha,
        });
        
        const token = response.access_token || response.token;
        activeUser.setToken(token);

        const userInfo = await obterUsuarioLogado(token);
        activeUser.setUsuario(extrairUsuarioLogin(userInfo));
        
        navigate("/dashboard");
      } catch (error: unknown) {
        const mensagem = axios.isAxiosError(error)
          ? error.response?.data?.detail
          : null;

        toast.error(mensagem ?? "Erro ao fazer login");
      } finally {
        setEnviando(false);
      }
    }
  };

  const validarCampo = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof typeof validacoesFormulario;
    const valor = event.target.value;
    const resultadoValidacao = validacoesFormulario[campo](valor);

    setErrosValidacao({
      ...errosValidacao,
      [campo]: resultadoValidacao,
    });
  };

  return (
    <div className="w-full max-w-[480px] bg-transparent border-none shadow-none p-2 z-10 flex flex-col gap-5 text-left box-border animate-fade-in sm:bg-card-dark sm:border sm:border-border-dark sm:rounded-xl sm:px-8 sm:py-6 sm:backdrop-blur-md sm:shadow-2xl">
      <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent text-center tracking-tight">
        Login
      </h1>
      <form onSubmit={executarLogin} className="flex flex-col gap-4 w-full">
        <Input
          type="email"
          label="Email"
          name="email"
          required={true}
          placeholder="Email Cadastrado"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
          onBlur={validarCampo}
          erro={errosValidacao.email}
          disabled={enviando}
        />

        <div className="flex flex-col gap-1.5 w-full text-left">
          <label
            htmlFor="senha"
            className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
          >
            Senha
          </label>
          <div className="relative w-full">
            <input
              onBlur={validarCampo}
              name="senha"
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              required={true}
              placeholder="********"
              value={senha}
              onChange={(event) => {
                setSenha(event.target.value);
              }}
              disabled={enviando}
              className={`w-full bg-slate-900/60 border rounded-md pl-4 pr-10 py-2.5 text-base text-gray-100 placeholder-gray-500 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
                errosValidacao.senha
                  ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
                  : "border-white/10"
              }`}
            />
            <button
              type="button"
              onClick={() => setMostrarSenha((prev) => !prev)}
              tabIndex={-1}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 focus:outline-none transition-colors duration-200"
            >
              {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errosValidacao.senha ? (
            <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
              {errosValidacao.senha}
            </span>
          ) : null}
        </div>

        <LoadingButton
          type="submit"
          loading={enviando}
          loadingText="Entrando..."
          className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover active:translate-y-[0px] hover:translate-y-[-1px] transition-all duration-200 text-white font-semibold py-2.5 px-4 rounded-md shadow-md hover:shadow-primary/15 hover:shadow-lg disabled:transform-none"
        >
          Entrar
        </LoadingButton>
      </form>
      <div className="text-center text-sm text-gray-400 mt-2">
        Não tem uma conta?
        <Link
          to="/cadastro"
          className="text-primary-hover hover:text-white font-medium underline-offset-4 hover:underline transition-colors duration-150 ml-1"
        >
          Cadastre-se
        </Link>
      </div>
    </div>
  );
};

export default FormularioLogin;
