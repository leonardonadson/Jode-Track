import Input from "./Input";
import toast from "react-hot-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { validarEmail, validarSenha } from "../utils/validarCadastroUsuario";
import { fazerLogin } from "../services/authService";
import { useActiveUser } from "../stores/activeUser";

interface Erros {
  email: string | null;
  senha: string | null;
}

const FormularioLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [errosValidacao, setErrosValidacao] = useState<Erros>({
    email: null,
    senha: null,
  });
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
    const chaves = Object.keys(validacoesFormulario);

    let objetoErros: Erros = {
      email: null,
      senha: null,
    };

    chaves.forEach((chave) => {
      const campoTipado = chave as keyof typeof validacoesFormulario;
      let resultadoValidacao;
      resultadoValidacao = (
        validacoesFormulario[campoTipado] as (valor: string) => string | null
      )(valoresCampos[campoTipado as keyof typeof valoresCampos]);

      objetoErros[campoTipado as keyof typeof valoresCampos] =
        resultadoValidacao;
    });

    setErrosValidacao(objetoErros);

    if (!Object.values(objetoErros).some((erro) => erro !== null)) {
      try {
        const response = await fazerLogin({
          email,
          senha,
        });
        console.log(response);
        activeUser.setUsuario(response?.data);
        navigate("/dashboard");
      } catch (error: any) {
        console.log("O cadastro de usuário deu errado");
        toast.error("Erro ao executar login");
      }
    }
  };

  const validarCampo = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof typeof validacoesFormulario;
    const valor = event.target.value;
    let resultadoValidacao = null;

    resultadoValidacao = validacoesFormulario[campo](valor);

    setErrosValidacao({
      ...errosValidacao,
      [campo]: resultadoValidacao,
    });
  };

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
          onChange={(event) => {
            setEmail(event.target.value);
          }}
          onBlur={validarCampo}
          erro={errosValidacao.email}
        />

        <Input
          type="password"
          label="Senha"
          name="senha"
          required={true}
          placeholder="********"
          value={senha}
          onChange={(event) => {
            setSenha(event.target.value);
          }}
          onBlur={validarCampo}
          erro={errosValidacao.senha}
        />

        <button>Entrar</button>
      </form>
    </div>
  );
};

export default FormularioLogin;
